import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, Image, ScrollView, StatusBar,
    ActivityIndicator, KeyboardAvoidingView, Platform, Modal, FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import Toast from 'react-native-toast-message';
import {
    createReimbursement,
    fetchReimbursements,
} from '@/src/redux/features/reimbursementSlice';
import styles from './styles';
import { EXPENSE_CATEGORIES, getCategoryLabel } from '@/src/constants/reimbursement';
import ScreenHeader from '@/src/components/ScreenHeader/ScreenHeader';
const pad = (n) => String(n).padStart(2, '0');
const toDisplay = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
const toApi = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const ReimbursementFormScreen = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const submitting = useSelector((s) => s.reimbursements.submitting);
    const [images, setImages] = useState([]);
    const [note, setNote] = useState('');
    const [date, setDate] = useState(null);
    const [showPicker, setShowPicker] = useState(false);
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('');
    const [showCategories, setShowCategories] = useState(false);

    const pickImages = async () => {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
            Toast.show({ type: 'error', text1: 'Permission needed', text2: 'Allow photo access.' });
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsMultipleSelection: true,
            quality: 0.7,
        });
        if (!result.canceled) setImages((prev) => [...prev, ...result.assets]);
    };

    const removeImage = (index) =>
        setImages((prev) => prev.filter((_, i) => i !== index));

    const onDateChange = (event, selected) => {
        setShowPicker(Platform.OS === 'ios'); // Android closes itself
        if (selected) setDate(selected);
    };

    const handleSubmit = async () => {
        if (!category || !date || !amount.trim()) {
            Toast.show({
                type: 'error',
                text1: 'Validation Error',
                text2: 'Please fill category, date and amount.',
            });
            return;
        }

        const result = await dispatch(
            createReimbursement({
                expense_category: category,
                note: note.trim(),
                date: toApi(date),
                amount: amount.trim(),
                images,
            })
        );

        if (createReimbursement.fulfilled.match(result)) {
            Toast.show({ type: 'success', text1: 'Success', text2: 'Reimbursement submitted.' });
            dispatch(fetchReimbursements({ page: 1, mine: true }));
            navigation.goBack();
        } else {
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: result.payload || 'Failed to submit.',
            });
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScreenHeader title="Reimbursement" />


            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Expense category */}
                <Text style={styles.label}>Expense Category</Text>
                <TouchableOpacity
                    style={styles.inputBox}
                    activeOpacity={0.8}
                    onPress={() => setShowCategories(true)}
                >
                    <Text style={[styles.inputText, !category && { color: '#B5B5B5' }]}>
                        {category ? getCategoryLabel(category) : 'Select Expense'}
                    </Text>
                    <Ionicons name="chevron-down" size={20} color="#000" />
                </TouchableOpacity>

                <Modal
                    visible={showCategories}
                    transparent
                    animationType="slide"
                    onRequestClose={() => setShowCategories(false)}
                >
                    <TouchableOpacity
                        style={styles.modalOverlay}
                        activeOpacity={1}
                        onPress={() => setShowCategories(false)}
                    >
                        <View style={styles.modalSheet}>
                            <Text style={styles.modalTitle}>Expense Category</Text>
                            <FlatList
                                data={EXPENSE_CATEGORIES}
                                keyExtractor={(item) => item.value}
                                renderItem={({ item }) => {
                                    const active = item.value === category;
                                    return (
                                        <TouchableOpacity
                                            style={styles.modalItem}
                                            onPress={() => {
                                                setCategory(item.value);
                                                setShowCategories(false);
                                            }}
                                        >
                                            <Text style={[styles.modalItemText, active && styles.modalItemActive]}>
                                                {item.label}
                                            </Text>
                                            {active && <Ionicons name="checkmark" size={18} color="#3453B5" />}
                                        </TouchableOpacity>
                                    );
                                }}
                            />
                        </View>
                    </TouchableOpacity>
                </Modal>

                {/* Upload */}
                <TouchableOpacity style={styles.uploadButton} activeOpacity={0.85} onPress={pickImages}>
                    <Ionicons name="add" size={22} color="#fff" />
                    <Text style={styles.uploadText}>Upload image</Text>
                </TouchableOpacity>

                {/* Thumbnails */}
                {images.length > 0 && (
                    <View style={styles.thumbStrip}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            {images.map((img, index) => (
                                <View key={`${img.uri}-${index}`} style={styles.thumbWrap}>
                                    <Image source={{ uri: img.uri }} style={styles.thumb} resizeMode="cover" />
                                    <TouchableOpacity
                                        style={styles.thumbRemove}
                                        onPress={() => removeImage(index)}
                                    >
                                        <Ionicons name="close-circle" size={20} color="#D64545" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </ScrollView>
                    </View>
                )}

                {/* Note */}
                <Text style={styles.label}>Add Note</Text>
                <View style={styles.noteBox}>
                    <TextInput
                        style={styles.noteInput}
                        placeholder="Enter note"
                        placeholderTextColor="#B5B5B5"
                        multiline
                        value={note}
                        onChangeText={setNote}
                    />
                </View>

                {/* Date + Amount */}
                <View style={styles.row}>
                    <View style={[styles.col, styles.colGap]}>
                        <Text style={styles.label}>Date</Text>
                        <TouchableOpacity
                            style={styles.inputBox}
                            activeOpacity={0.8}
                            onPress={() => setShowPicker(true)}
                        >
                            <Text
                                style={[styles.inputText, !date && { color: '#B5B5B5' }]}
                            >
                                {date ? toDisplay(date) : 'DD/MM/YYYY'}
                            </Text>
                            <Ionicons name="calendar-outline" size={20} color="#000" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.col}>
                        <Text style={styles.label}>Enter Amount</Text>
                        <View style={styles.inputBox}>
                            <TextInput
                                style={styles.inputText}
                                placeholder="0.00"
                                placeholderTextColor="#B5B5B5"
                                keyboardType="decimal-pad"
                                value={amount}
                                onChangeText={setAmount}
                            />
                        </View>
                    </View>
                </View>

                {showPicker && (
                    <DateTimePicker
                        value={date || new Date()}
                        mode="date"
                        maximumDate={new Date()}
                        onChange={onDateChange}
                    />
                )}

                {/* Submit */}
                <TouchableOpacity
                    style={[styles.submitButton, submitting && styles.submitDisabled]}
                    activeOpacity={0.85}
                    onPress={handleSubmit}
                    disabled={submitting}
                >
                    {submitting ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.submitText}>Submit</Text>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default ReimbursementFormScreen;