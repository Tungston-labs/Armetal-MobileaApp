import React from 'react';
import { Text, View } from 'react-native';
import { formatHours, padTwo } from '../utils/attendanceHelpers';
import styles from './AttendanceSummaryRow.styles';

const AttendanceSummaryRow = ({ monthlySummary }) => {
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
        <View style={styles.titleWrap}>
          <Text style={styles.title} maxFontSizeMultiplier={1.15}>
            Attendance Summary
          </Text>
          <Text style={styles.subTitle} maxFontSizeMultiplier={1.15}>
            (This Month)
          </Text>
        </View>

        <Text
          style={styles.hoursText}
          numberOfLines={1}
          maxFontSizeMultiplier={1.15}
        >
          Total Work Hours : {totalWorkHours}
        </Text>
      </View>

      <View style={styles.cardsRow}>
        {stats.map((item) => (
          <View key={item.label} style={styles.card}>
            <Text
              style={styles.cardLabel}
              numberOfLines={1}
              maxFontSizeMultiplier={1.15}
            >
              {item.label}
            </Text>
            <Text style={styles.cardValue} maxFontSizeMultiplier={1.15}>
              {item.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default AttendanceSummaryRow;
