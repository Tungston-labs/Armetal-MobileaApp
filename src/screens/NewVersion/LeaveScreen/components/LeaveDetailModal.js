import React from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ConfirmationModal from '@/src/components/ConfirmationModal';
import styles from '@/src/screens/NewVersion/ReimbursementlistScreen/modal/detailModalStyles';
import useLeaveDetail from '../hooks/useLeaveDetail';
import {
  formatLeaveDate,
  formatLeaveTime,
  formatLeaveType,
  formatSessionLabel,
} from '../utils/leaveHelpers';
import { getLeaveStatusTheme } from '../utils/leaveStatusColors';

const DetailRow = ({ label, value, last = false }) => (
  <View style={[styles.row, !last && styles.rowDivider]}>
    <Text style={styles.rowLabel}>{label}</Text>
    <Text style={styles.rowValue}>{value || '-'}</Text>
  </View>
);

const LeaveDetailModal = ({ visible, leaveId, onClose, onCancelled }) => {
  const insets = useSafeAreaInsets();
  const {
    leave,
    loading,
    error,
    cancelling,
    confirmVisible,
    setConfirmVisible,
    confirmCancelLeave,
  } = useLeaveDetail(leaveId, visible, () => {
    onCancelled?.();
    onClose();
  });

  const theme = getLeaveStatusTheme(leave?.status);
  const isPending = String(leave?.status || '').toLowerCase() === 'pending';

  const durationText =
    leave?.leave_days !== undefined && leave?.leave_days !== null
      ? `${leave.leave_days} ${Number(leave.leave_days) === 1 ? 'Day' : 'Days'}`
      : null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.title}>Leave Details</Text>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={18} color="#333" />
            </TouchableOpacity>
          </View>

          {loading || !leave ? (
            <View style={styles.center}>
              {error && !loading ? (
                <Text style={styles.errorText}>{error}</Text>
              ) : (
                <ActivityIndicator color="#3453B5" />
              )}
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
              <View style={[styles.summary, { backgroundColor: theme.card }]}>
                <View>
                  <Text style={styles.summaryLabel}>Leave Type : </Text>
                  <Text style={[styles.summaryAmount, { fontSize: 17 }]}>
                    {formatLeaveType(leave.leave_type)}
                  </Text>
                </View>

                <View
                  style={[
                    styles.badge,
                    { backgroundColor: theme.badge, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.badgeText, { color: theme.text }]}>
                    {theme.label}
                  </Text>
                </View>
              </View>

              <View style={styles.card}>
                <DetailRow
                  label="From"
                  value={`${formatLeaveDate(leave.from_date)} • ${formatSessionLabel(
                    leave.from_date_type,
                  )}`}
                />
                <DetailRow
                  label="To"
                  value={`${formatLeaveDate(leave.to_date)} • ${formatSessionLabel(
                    leave.to_date_type,
                  )}`}
                />
                {durationText ? (
                  <DetailRow label="Duration" value={durationText} />
                ) : null}
                <DetailRow
                  label="Applied on"
                  value={`${formatLeaveDate(leave.created_at)} • ${formatLeaveTime(
                    leave.created_at,
                  )}`}
                  last={!leave.to_email && !leave.cc_email}
                />
                {leave.to_email ? (
                  <DetailRow
                    label="Sent to"
                    value={leave.to_email}
                    last={!leave.cc_email}
                  />
                ) : null}
                {leave.cc_email ? (
                  <DetailRow label="CC" value={leave.cc_email} last />
                ) : null}
              </View>

              <Text style={styles.sectionTitle}>Reason</Text>
              <View style={styles.noteBox}>
                <Text style={styles.noteText}>
                  {leave.reason || 'No reason provided.'}
                </Text>
              </View>

              {isPending && (
                <TouchableOpacity
                  style={[styles.cancelBtn, cancelling && styles.cancelDisabled]}
                  activeOpacity={0.85}
                  onPress={() => setConfirmVisible(true)}
                  disabled={cancelling}
                >
                  {cancelling ? (
                    <ActivityIndicator color="#D64545" />
                  ) : (
                    <Text style={styles.cancelText}>Cancel Leave</Text>
                  )}
                </TouchableOpacity>
              )}
            </ScrollView>
          )}
        </View>
      </View>

      <ConfirmationModal
        visible={confirmVisible}
        title="Cancel Leave Request"
        message="Are you sure you want to cancel this leave request?"
        confirmText="Yes, Cancel"
        cancelText="Keep"
        iconName="close-circle-outline"
        iconColor="#D64545"
        onConfirm={confirmCancelLeave}
        onCancel={() => setConfirmVisible(false)}
      />
    </Modal>
  );
};

export default LeaveDetailModal;
