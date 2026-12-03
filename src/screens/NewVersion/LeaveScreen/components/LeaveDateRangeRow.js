import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { formatDisplayDate, HALF_DAY_OPTIONS } from '../utils/leaveHelpers';
import styles from '../LeaveRequestFormScreen.styles';

const getSessionShort = (val) =>
  HALF_DAY_OPTIONS.find((opt) => opt.value === val)?.short || 'Full';

const DateColumn = ({
  label,
  date,
  sessionType,
  onOpenDate,
  onOpenSession,
  colStyle,
}) => (
  <View style={colStyle}>
    <View style={styles.labelRow}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity style={styles.sessionChip} onPress={onOpenSession}>
        <Text style={styles.sessionChipText}>
          {getSessionShort(sessionType)}
        </Text>
        <Ionicons name="chevron-down" size={11} color="#3250B5" />
      </TouchableOpacity>
    </View>
    <TouchableOpacity
      style={styles.inputBox}
      activeOpacity={0.8}
      onPress={onOpenDate}
    >
      <Text style={styles.inputValue}>{formatDisplayDate(date)}</Text>
      <Ionicons name="calendar-outline" size={18} color="#111827" />
    </TouchableOpacity>
  </View>
);

const LeaveDateRangeRow = ({
  fromDate,
  toDate,
  fromType,
  toType,
  showFromPicker,
  showToPicker,
  onOpenFromPicker,
  onOpenToPicker,
  onFromChange,
  onToChange,
  onOpenSessionModal,
}) => (
  <>
    <View style={styles.dateRow}>
      <DateColumn
        label="From"
        date={fromDate}
        sessionType={fromType}
        onOpenDate={onOpenFromPicker}
        onOpenSession={() => onOpenSessionModal('from')}
        colStyle={styles.dateColLeft}
      />
      <DateColumn
        label="To"
        date={toDate}
        sessionType={toType}
        onOpenDate={onOpenToPicker}
        onOpenSession={() => onOpenSessionModal('to')}
        colStyle={styles.dateColRight}
      />
    </View>

    {showFromPicker && (
      <DateTimePicker
        value={fromDate}
        mode="date"
        minimumDate={new Date()}
        onChange={onFromChange}
      />
    )}

    {showToPicker && (
      <DateTimePicker
        value={toDate}
        mode="date"
        minimumDate={fromDate}
        onChange={onToChange}
      />
    )}
  </>
);

export default LeaveDateRangeRow;
