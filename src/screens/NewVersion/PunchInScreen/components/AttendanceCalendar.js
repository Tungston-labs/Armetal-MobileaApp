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

const CalendarTooltip = ({ item, totalRows, cardWidth, onDismiss }) => {
  const [tooltipWidth, setTooltipWidth] = useState(0);

  useEffect(() => {
    setTooltipWidth(0);
  }, [item?.iso]);

  if (!item) return null;

  const isBirthday = Boolean(item.isBirthday);
  const holidayTitle = item.holidayInfo?.title;
  const safeCardWidth = cardWidth || 320;
  const maxTooltipWidth = Math.max(160, safeCardWidth - 20);

  // Banner (44) + body top padding (10) + week header (~22) = 76px to row 0 top
  const rowTop = 76 + item.rowIndex * 35;
  const isLastRow = item.rowIndex >= totalRows - 1;
  const topOffset = isLastRow ? Math.max(48, rowTop - 48) : rowTop + 34;

  const cellWidth = (safeCardWidth - 20) / 7;
  const cellCenter = 10 + (item.colIndex + 0.5) * cellWidth;

  let positionStyle;
  if (tooltipWidth > 0) {
    const clampedWidth = Math.min(tooltipWidth, maxTooltipWidth);
    const maxLeft = Math.max(10, safeCardWidth - clampedWidth - 10);
    const desiredLeft = isBirthday
      ? cellCenter - clampedWidth * 0.5
      : 10 + item.colIndex * cellWidth;
    positionStyle = {
      left: Math.min(Math.max(10, desiredLeft), maxLeft),
      maxWidth: maxTooltipWidth,
    };
  } else {
    positionStyle =
      item.colIndex >= 4
        ? { right: 10, maxWidth: maxTooltipWidth }
        : { left: 10, maxWidth: maxTooltipWidth };
  }

  const handleLayout = (e) => {
    const measured = e.nativeEvent.layout.width;
    if (measured > 0 && Math.abs(measured - tooltipWidth) > 1) {
      setTooltipWidth(measured);
    }
  };

  if (isBirthday) {
    return (
      <View
        onLayout={handleLayout}
        style={[styles.tooltipWrap, { top: topOffset }, positionStyle]}
      >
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
            <Text
              style={styles.birthdayTooltipText}
              numberOfLines={2}
              maxFontSizeMultiplier={1.15}
            >
              {formatBirthdayLabel(item)}
            </Text>
            {holidayTitle ? (
              <Text
                style={styles.birthdayTooltipSub}
                numberOfLines={1}
                maxFontSizeMultiplier={1.15}
              >
                {holidayTitle}
              </Text>
            ) : null}
          </View>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View
      onLayout={handleLayout}
      style={[styles.tooltipWrap, { top: topOffset }, positionStyle]}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onDismiss}
        style={styles.holidayTooltipCard}
      >
        <Text
          style={styles.holidayTooltipText}
          numberOfLines={2}
          maxFontSizeMultiplier={1.15}
        >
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
        totalRows={weeks.length}
        cardWidth={cardWidth}
        onDismiss={() => setActiveItem(null)}
      />
    </View>
  );
};

export default AttendanceCalendar;
