import React, { useState } from 'react';
import {
  View, Text, Modal, Pressable, ScrollView, Image, ActivityIndicator,
  TouchableOpacity, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { deleteReimbursement } from '@/src/redux/features/reimbursementSlice';
import { getCategoryLabel } from '@/src/constants/reimbursement';
import { getStatusColors } from '../statusColors';
import styles from './detailModalStyles';

const formatDate = (value) => {
  if (!value) return '-';
  const d = new Date(value);
  if (isNaN(d)) return String(value).slice(0, 10);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const Row = ({ label, value, last }) => (
  <View style={[styles.row, !last && styles.rowDivider]}>
    <Text style={styles.rowLabel}>{label}</Text>
    <Text style={styles.rowValue}>{value || '-'}</Text>
  </View>
);

const ReimbursementDetailModal = ({ visible, onClose }) => {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const { selected, detailLoading, error, submitting } = useSelector((s) => s.reimbursements);
  const [preview, setPreview] = useState(null);
  const c = getStatusColors(selected?.status);

  const isOnHold = (selected?.status || '').trim().toLowerCase() === 'on hold';

  const handleClose = () => {
    setPreview(null);
    onClose();
  };

  const handleCancel = () => {
    Alert.alert('Cancel reimbursement', 'Do you want to cancel this request?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, cancel',
        style: 'destructive',
        onPress: async () => {
          const result = await dispatch(deleteReimbursement(selected.id));
          if (deleteReimbursement.fulfilled.match(result)) {
            Toast.show({ type: 'success', text1: 'Cancelled', text2: 'Reimbursement cancelled.' });
            handleClose();
          } else {
            Toast.show({ type: 'error', text1: 'Error', text2: result.payload || 'Failed to cancel.' });
          }
        },
      },
    ]);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={preview ? () => setPreview(null) : handleClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={handleClose} />

        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.title}>Reimbursement Details</Text>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={handleClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={18} color="#333" />
            </TouchableOpacity>
          </View>

          {detailLoading || !selected ? (
            <View style={styles.center}>
              {error && !detailLoading ? (
                <Text style={styles.errorText}>{error}</Text>
              ) : (
                <ActivityIndicator color="#3453B5" />
              )}
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
              {/* Summary */}
              <View style={[styles.summary, { backgroundColor: c.card }]}>
                <View>
                  <Text style={styles.summaryLabel}>Amount : </Text>
                  <Text style={styles.summaryAmount}>{selected.amount}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: c.badge, borderColor: c.border }]}>
                  <Text style={[styles.badgeText, { color: c.text }]}>{selected.status}</Text>
                </View>
              </View>

              {/* Details */}
              <View style={styles.card}>
                <Row label="Category" value={getCategoryLabel(selected.expense_category)} />
                <Row label="Expense date" value={formatDate(selected.expense_date || selected.date)} />
                <Row label="Submitted on" value={formatDate(selected.submitted_date)} last />
              </View>

              {/* Note */}
              <Text style={styles.sectionTitle}>Note</Text>
              <View style={styles.noteBox}>
                <Text style={styles.noteText}>{selected.note || 'No note added.'}</Text>
              </View>

              {/* Bills */}
              {selected.images?.length > 0 && (
                <>
                  <Text style={styles.sectionTitle}>Bills ({selected.images.length})</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {selected.images.map((img) => (
                      <TouchableOpacity
                        key={img.id}
                        activeOpacity={0.85}
                        onPress={() => setPreview(img.image)}
                      >
                        <Image source={{ uri: img.image }} style={styles.thumb} resizeMode="cover" />
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </>
              )}

              {/* Cancel: only while On Hold */}
              {isOnHold && (
                <TouchableOpacity
                  style={[styles.cancelBtn, submitting && styles.cancelDisabled]}
                  activeOpacity={0.85}
                  onPress={handleCancel}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator color="#D64545" />
                  ) : (
                    <Text style={styles.cancelText}>Cancel Reimbursement</Text>
                  )}
                </TouchableOpacity>
              )}
            </ScrollView>
          )}
        </View>

        {/* Full-screen bill preview */}
        {preview && (
          <View style={styles.previewWrap}>
            <Pressable style={styles.previewBackdrop} onPress={() => setPreview(null)} />
            <Image source={{ uri: preview }} style={styles.previewImage} resizeMode="contain" />
            <TouchableOpacity
              style={[styles.previewClose, { top: insets.top + 12 }]}
              onPress={() => setPreview(null)}
            >
              <Ionicons name="close" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Modal>
  );
};

export default ReimbursementDetailModal;