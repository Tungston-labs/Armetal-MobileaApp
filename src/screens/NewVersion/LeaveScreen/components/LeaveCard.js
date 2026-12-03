import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  formatLeaveDate,
  formatLeaveTime,
  formatLeaveType,
} from '../utils/leaveHelpers';
import { getLeaveStatusTheme } from '../utils/leaveStatusColors';
import styles from './LeaveCard.styles';

const formatDaySuffix = (type) => {
  if (type === 'forenoon') return ' (FN)';
  if (type === 'afternoon') return ' (AN)';
  return '';
};

const LeaveCard = ({ item, onPress, showCancel = false, onCancelPress }) => {
  const theme = getLeaveStatusTheme(item.status);

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.card }]}
    >
      <View style={styles.topRow}>
        <View style={styles.topLeft}>
          <Text style={styles.metaLabel}>Leave Type :</Text>
          <Text style={styles.leaveTypeValue}>
            {formatLeaveType(item.leave_type)}
          </Text>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: theme.badge, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.statusText, { color: theme.text }]}>
              {theme.label}
            </Text>
          </View>
        </View>

        {showCancel && (
          <TouchableOpacity
            onPress={() => onCancelPress?.(item)}
            style={styles.cancelIconBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close" size={16} color="#6B7280" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.dateItem}>
          <Text style={styles.metaLabel}>From :</Text>
          <Text style={styles.dateValue}>
            {formatLeaveDate(item.from_date)}
            {formatDaySuffix(item.from_date_type)}
          </Text>
        </View>

        <View style={styles.dateItem}>
          <Text style={styles.metaLabel}>To :</Text>
          <Text style={styles.dateValue}>
            {formatLeaveDate(item.to_date)}
            {formatDaySuffix(item.to_date_type)}
          </Text>
        </View>

        <View style={styles.dateItem}>
          <Text style={styles.metaLabel}>Time :</Text>
          <Text style={styles.dateValue}>
            {formatLeaveTime(item.created_at)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default LeaveCard;
