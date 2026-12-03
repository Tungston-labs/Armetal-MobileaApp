import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { formatHours, padTwo } from '../utils/attendanceHelpers';
import styles from './AttendanceSummaryRow.styles';

const AttendanceSummaryRow = ({ monthlySummary, onPressSummary }) => {
  const stats = [
    {
      label: 'Working Days',
      value: padTwo(monthlySummary?.total_working_days ?? 0),
    },
    {
      label: 'Full Days',
      value: padTwo(monthlySummary?.present_days_count ?? 0),
    },
    {
      label: 'Half Days',
      value: padTwo(monthlySummary?.half_days_count ?? 0),
    },
    {
      label: 'Absent Days',
      value: padTwo(monthlySummary?.absent_days_count ?? 0),
    },
  ];

  const totalWorkHours = formatHours(monthlySummary?.total_working_hours);

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={onPressSummary}
          style={styles.titleWrap}
        >
          <Text style={styles.title}>Attendance Summary</Text>
          <Text style={styles.subTitle}>(This Month)</Text>
        </TouchableOpacity>

        <Text style={styles.hoursText} numberOfLines={1}>
          Total Work Hours : {totalWorkHours}
        </Text>
      </View>

      <View style={styles.cardsRow}>
        {stats.map((item) => (
          <TouchableOpacity
            key={item.label}
            activeOpacity={0.8}
            onPress={onPressSummary}
            style={styles.card}
          >
            <Text style={styles.cardLabel} numberOfLines={1}>
              {item.label}
            </Text>
            <Text style={styles.cardValue}>{item.value}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default AttendanceSummaryRow;
