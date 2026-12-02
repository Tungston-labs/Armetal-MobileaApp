import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, LinearGradient as SvgGrad, Path, Stop } from 'react-native-svg';
import {
  buildCalendarWeeks,
  formatMonthYear,
} from '../utils/attendanceHelpers';
import CalendarDayCell from './CalendarDayCell';
import styles from './AttendanceCalendar.styles';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const BinderRing = ({ style }) => (
  <View style={style} pointerEvents="none">
    <LinearGradient
      colors={['#F3F4F6', '#9CA3AF', '#E5E7EB', '#6B7280']}
      style={styles.ringPin}
    />
    <View style={styles.ringHole} />
  </View>
);

const PageCurlAccent = () => (
  <View style={styles.pageCurl} pointerEvents="none">
    <Svg width={44} height={44} viewBox="0 0 44 44">
      <Defs>
        <SvgGrad id="curlGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#F3F4F6" />
          <Stop offset="55%" stopColor="#E5E7EB" />
          <Stop offset="100%" stopColor="#F9FAFB" />
        </SvgGrad>
      </Defs>
      <Path d="M44 0 C34 22 22 34 0 44 L44 44 Z" fill="url(#curlGrad)" />
    </Svg>
  </View>
);

const HolidayTooltip = ({ item, monthLabel, onDismiss }) => {
  if (!item) return null;

  const title = item.holidayInfo?.title || (item.isBirthday ? 'Birthday' : 'Holiday');
  const typeText = item.holidayInfo?.type;
  const sub = typeText
    ? `${item.label} ${monthLabel} • ${typeText}`
    : `${item.label} ${monthLabel}`;

  // Place above tapped row unless it is the first row, then place just below it
  const topOffset = item.rowIndex === 0 ? 68 : item.rowIndex * 35 - 10;

  return (
    <View style={[styles.tooltipWrap, { top: topOffset }]}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onDismiss}
        style={styles.tooltipCard}
      >
        <View style={styles.tooltipContent}>
          <Text style={styles.tooltipTitle} numberOfLines={2}>
            {title}
          </Text>
          <Text style={styles.tooltipSub} numberOfLines={1}>
            {sub}
          </Text>
        </View>
        <Ionicons name="close-circle" size={18} color="#94A3B8" />
      </TouchableOpacity>
    </View>
  );
};

const AttendanceCalendar = ({
  year,
  month,
  monthlySummary,
  holidayLookup,
  employeeDob,
  onPrevMonth,
  onNextMonth,
}) => {
  const [activeHoliday, setActiveHoliday] = useState(null);

  useEffect(() => {
    setActiveHoliday(null);
  }, [year, month]);

  const monthLabel = formatMonthYear(year, month);
  const weeks = useMemo(
    () =>
      buildCalendarWeeks(
        year,
        month,
        monthlySummary,
        holidayLookup,
        employeeDob,
      ),
    [year, month, monthlySummary, holidayLookup, employeeDob],
  );

  const handleSelectCell = (cell) => {
    if (!cell) {
      setActiveHoliday(null);
      return;
    }
    setActiveHoliday((prev) => (prev?.iso === cell.iso ? null : cell));
  };

  return (
    <View style={styles.wrapper}>
      <BinderRing style={styles.ringLeft} />
      <BinderRing style={styles.ringRight} />

      <View style={styles.card}>
        <LinearGradient
          colors={['#29439E', '#3858C8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.banner}
        >
          <TouchableOpacity
            onPress={onPrevMonth}
            style={styles.navBtn}
            hitSlop={{ top: 10, bottom: 10, left: 12, right: 12 }}
          >
            <Ionicons name="chevron-back" size={18} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.monthTitle}>{monthLabel}</Text>

          <TouchableOpacity
            onPress={onNextMonth}
            style={styles.navBtn}
            hitSlop={{ top: 10, bottom: 10, left: 12, right: 12 }}
          >
            <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </LinearGradient>

        <Pressable
          onPress={() => setActiveHoliday(null)}
          style={styles.body}
        >
          <View style={styles.weekHeaderRow}>
            {WEEK_DAYS.map((dayName) => (
              <View key={dayName} style={styles.weekHeaderCell}>
                <Text style={styles.weekHeaderText}>{dayName}</Text>
              </View>
            ))}
          </View>

          {weeks.map((week, rowIdx) => (
            <View key={`week-${rowIdx}`} style={styles.weekRow}>
              {week.map((cell, colIdx) => (
                <CalendarDayCell
                  key={cell ? cell.iso : `empty-${rowIdx}-${colIdx}`}
                  cell={cell}
                  rowIndex={rowIdx}
                  onSelectCell={handleSelectCell}
                  onHoverCell={setActiveHoliday}
                />
              ))}
            </View>
          ))}

          <HolidayTooltip
            item={activeHoliday}
            monthLabel={monthLabel}
            onDismiss={() => setActiveHoliday(null)}
          />

          <PageCurlAccent />
        </Pressable>
      </View>
    </View>
  );
};

export default AttendanceCalendar;
