import React, { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import {
  buildCalendarWeeks,
  formatMonthYear,
} from '../utils/attendanceHelpers';
import CalendarDayCell from './CalendarDayCell';
import styles from './AttendanceCalendar.styles';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const CALENDAR_CURL_IMAGE = require('../../../../assets/images/calendar_curl.png');

const BinderRing = ({ style }) => (
  <View style={style} pointerEvents="none">
    <LinearGradient
      colors={['#F3F4F6', '#9CA3AF', '#E5E7EB', '#6B7280']}
      style={styles.ringPin}
    />
    <View style={styles.ringHole} />
  </View>
);

const formatBirthdayLabel = (item) => {
  const names = item.birthdayNames || [];
  if (names.length === 0) return 'Birthday';
  return `${names.join(', ')}'s Birthday`;
};

const CalendarTooltip = ({ item, cardWidth, onDismiss }) => {
  if (!item) return null;

  const isBirthday = Boolean(item.isBirthday);
  const holidayTitle = item.holidayInfo?.title;

  const rowTop = 76 + item.rowIndex * 35;
  const topOffset = rowTop + 34;

  const estimatedWidth = isBirthday ? 195 : 175;
  const cellWidth = cardWidth > 0 ? (cardWidth - 20) / 7 : 44;
  const cellLeft = 10 + item.colIndex * cellWidth;
  const cellCenter = cellLeft + cellWidth * 0.5;
  const maxLeft = Math.max(10, (cardWidth || 320) - estimatedWidth - 10);
  const rawLeft = isBirthday ? cellCenter - estimatedWidth * 0.42 : cellLeft;
  const leftOffset = Math.min(Math.max(10, rawLeft), maxLeft);

  if (isBirthday) {
    return (
      <View style={[styles.tooltipWrap, { top: topOffset, left: leftOffset }]}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={onDismiss}
          style={styles.birthdayTooltipCard}
        >
          <View style={styles.birthdayCakeIcon}>
            <MaterialCommunityIcons
              name="cake-variant"
              size={16}
              color="#FFFFFF"
            />
          </View>
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.birthdayTooltipText} numberOfLines={2}>
              {formatBirthdayLabel(item)}
            </Text>
            {holidayTitle ? (
              <Text style={styles.birthdayTooltipSub} numberOfLines={1}>
                {holidayTitle}
              </Text>
            ) : null}
          </View>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.tooltipWrap, { top: topOffset, left: leftOffset }]}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onDismiss}
        style={styles.holidayTooltipCard}
      >
        <Text style={styles.holidayTooltipText} numberOfLines={2}>
          {holidayTitle || 'Holiday'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const AttendanceCalendar = ({
  year,
  month,
  monthlySummary,
  holidayLookup,
  departmentMembers,
  employee,
  onPrevMonth,
  onNextMonth,
}) => {
  const [activeItem, setActiveItem] = useState(null);
  const [cardWidth, setCardWidth] = useState(0);

  useEffect(() => {
    setActiveItem(null);
  }, [year, month]);

  const monthLabel = formatMonthYear(year, month);
  const weeks = useMemo(
    () =>
      buildCalendarWeeks(year, month, monthlySummary, holidayLookup, {
        departmentBirthdays: monthlySummary?.department_birthdays,
        departmentMembers,
        employee,
      }),
    [year, month, monthlySummary, holidayLookup, departmentMembers, employee],
  );

  const handleSelectCell = (cell) => {
    if (!cell) {
      setActiveItem(null);
      return;
    }
    setActiveItem((prev) => (prev?.iso === cell.iso ? null : cell));
  };

  return (
    <View
      style={styles.wrapper}
      onLayout={(e) => setCardWidth(e.nativeEvent.layout.width)}
    >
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

        <Pressable onPress={() => setActiveItem(null)} style={styles.body}>
          <Image
            source={CALENDAR_CURL_IMAGE}
            style={styles.curlImage}
            resizeMode="contain"
            pointerEvents="none"
          />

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
                  colIndex={colIdx}
                  onSelectCell={handleSelectCell}
                  onHoverCell={setActiveItem}
                />
              ))}
            </View>
          ))}
        </Pressable>
      </View>

      <CalendarTooltip
        item={activeItem}
        cardWidth={cardWidth}
        onDismiss={() => setActiveItem(null)}
      />
    </View>
  );
};

export default AttendanceCalendar;
