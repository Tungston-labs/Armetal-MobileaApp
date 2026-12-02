import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Easing,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import styles from './AddReminderModal.styles';

const pad = (n) => String(n).padStart(2, '0');

export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toDisplayDate = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
export const toDisplayTime = (d) => {
  let h = d.getHours();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${pad(h)}:${pad(d.getMinutes())} ${ampm}`;
};

const AddReminderModal = ({ visible, onClose, onSave, initialDate }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(initialDate || new Date());
  const [time, setTime] = useState(new Date());
  const [picker, setPicker] = useState(null); // 'date' | 'time' | null
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setTitle('');
      setDescription('');
      setDate(initialDate || new Date());
      setTime(new Date());
      setPicker(null);
      setError('');
      setSaving(false);

      anim.setValue(0);
      Animated.timing(anim, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const cardStyle = {
    opacity: anim,
    transform: [
      { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
      { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
    ],
  };

  const onPickerChange = (event, selected) => {
    if (Platform.OS === 'android') setPicker(null);
    if (event.type === 'dismissed' || !selected) return;
    if (picker === 'date') setDate(selected);
    if (picker === 'time') setTime(selected);
  };

  const handleSave = () => {
    if (saving) return; // blocks double taps
    if (!title.trim()) {
      setError('Please enter a title.');
      return;
    }
    setSaving(true);
    onSave({
      title: title.trim(),
      description: description.trim(),
      date: toISO(date),                                            // 2026-12-02
      time24: `${pad(time.getHours())}:${pad(time.getMinutes())}`,  // 09:45
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />

        <Animated.View style={[styles.card, cardStyle]}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.iconBadge}>
                <Ionicons name="alarm-outline" size={18} color="#F16611" />
              </View>
              <Text style={styles.heading}>New Reminder</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={22} color="#000" />
            </TouchableOpacity>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.scroll}
          >
            <Text style={styles.label}>Title</Text>
            <TextInput
              style={styles.input}
              placeholder="Team Meeting"
              placeholderTextColor="#999"
              value={title}
              onChangeText={(t) => {
                setTitle(t);
                if (error) setError('');
              }}
            />
            {!!error && <Text style={styles.error}>{error}</Text>}

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Add details..."
              placeholderTextColor="#999"
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.label}>Date</Text>
                <TouchableOpacity style={styles.field} onPress={() => setPicker('date')}>
                  <Ionicons name="calendar-outline" size={18} color="#F16611" />
                  <Text style={styles.fieldText}>{toDisplayDate(date)}</Text>
                </TouchableOpacity>
              </View>

              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.label}>Time</Text>
                <TouchableOpacity style={styles.field} onPress={() => setPicker('time')}>
                  <Ionicons name="alarm-outline" size={18} color="#F16611" />
                  <Text style={styles.fieldText}>{toDisplayTime(time)}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {picker && (
              <DateTimePicker
                value={picker === 'date' ? date : time}
                mode={picker}
                is24Hour={false}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onPickerChange}
              />
            )}
            {Platform.OS === 'ios' && picker && (
              <TouchableOpacity style={styles.doneBtn} onPress={() => setPicker(null)}>
                <Text style={styles.doneText}>Done</Text>
              </TouchableOpacity>
            )}
          </ScrollView>

          <View style={styles.actions}>
            <TouchableOpacity style={[styles.btn, styles.cancelBtn]} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, styles.saveBtn]} onPress={handleSave}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default AddReminderModal;