import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import styles from './AttendanceCalendar.styles';

const PresentCheckOverlay = () => (
  <View style={styles.overlayMark} pointerEvents="none">
    <Svg width={22} height={18} viewBox="0 0 24 20">
      <Path
        d="M3 11.5L9.2 16.5L21 4"
        stroke="#16A34A"
        strokeOpacity={0.6}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  </View>
);

const AbsentCrossOverlay = () => (
  <View style={styles.overlayMark} pointerEvents="none">
    <Svg width={18} height={16} viewBox="0 0 20 18">
      <Path
        d="M4 3L16 15M16 3L4 15"
        stroke="#DC2626"
        strokeOpacity={0.62}
        strokeWidth={1.45}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  </View>
);

const CalendarDayCell = ({
  cell,
  rowIndex,
  colIndex,
  onSelectCell,
  onHoverCell,
}) => {
  if (!cell) return <View style={styles.dayCell} />;

  const { label, status, isToday, isBirthday } = cell;
  const isHoliday = status === 'holiday';
  const isHalf = status === 'half';
  const isInteractive = isHoliday || isBirthday;

  const textStyles = [
    styles.dayText,
    isHoliday && styles.holidayDayText,
    isHalf && styles.halfDayText,
    isToday && !isHoliday && styles.todayText,
  ];

  const badgeStyles = [
    styles.dayBadge,
    isHoliday && styles.holidayBadge,
    isHoliday && isToday && styles.holidayTodayRing,
    isHalf && styles.halfBadge,
  ];

  const innerContent = (
    <View style={badgeStyles}>
      {status === 'present' && <PresentCheckOverlay />}
      {status === 'absent' && <AbsentCrossOverlay />}
      <Text style={textStyles}>{label}</Text>
      {isHalf && (
        <View style={styles.halfBarWrap} pointerEvents="none">
          <View style={styles.halfBarGreen} />
          <View style={styles.halfBarRed} />
        </View>
      )}
    </View>
  );

  const cellBody = isBirthday ? (
    <View style={styles.birthdayRing}>
      {innerContent}
      <View style={styles.cakeBadge}>
        <MaterialCommunityIcons
          name="cake-variant"
          size={11}
          color="#DC2626"
        />
      </View>
    </View>
  ) : (
    innerContent
  );

  return (
    <Pressable
      style={styles.dayCell}
      onPress={() =>
        onSelectCell?.(isInteractive ? { ...cell, rowIndex, colIndex } : null)
      }
      onHoverIn={
        isInteractive
          ? () => onHoverCell?.({ ...cell, rowIndex, colIndex })
          : undefined
      }
      onHoverOut={isInteractive ? () => onHoverCell?.(null) : undefined}
      hitSlop={4}
    >
      {cellBody}
    </Pressable>
  );
};

export default CalendarDayCell;
