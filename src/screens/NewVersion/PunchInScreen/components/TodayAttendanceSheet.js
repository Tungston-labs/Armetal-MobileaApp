import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { formatHeaderDateTime } from '../utils/attendanceHelpers';
import PunchSwipeButton from './PunchSwipeButton';
import styles from './TodayAttendanceSheet.styles';

const MetricItem = ({ value, label }) => (
  <View style={styles.metricCol}>
    <Text style={styles.metricValue}>{value}</Text>
    <Text style={styles.metricLabel}>{label}</Text>
  </View>
);

const TodayAttendanceSheet = ({
  currentTime,
  checkInTime,
  totalHours,
  checkOutTime,
  punchedIn,
  punchFeedback,
  onPressDetails,
  onSwipeSuccess,
}) => (
  <View style={styles.sheet}>


    <TouchableOpacity activeOpacity={0.85} onPress={onPressDetails}>
      <Text style={styles.title}>Today Attendance</Text>
      <Text style={styles.dateTimeText}>
        {formatHeaderDateTime(currentTime)}
      </Text>

      <View style={styles.metricsRow}>
        <MetricItem value={checkInTime} label="Check In" />
        <MetricItem value={totalHours} label="Working Hours" />
        <MetricItem value={checkOutTime} label="Check Out" />
      </View>
    </TouchableOpacity>

    <View style={styles.swipeSection}>
      <PunchSwipeButton
        punchedIn={punchedIn}
        punchFeedback={punchFeedback}
        onSwipeSuccess={onSwipeSuccess}
      />
    </View>
  </View>
);

export default TodayAttendanceSheet;
