import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import ScreenHeader from '../../../components/ScreenHeader/ScreenHeader';
import { fetchAttendanceByDate } from '../../../redux/features/attendanceHistorySlice';

const BLUE = '#3250B5';
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FULL_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const pad = (n) => String(n).padStart(2, '0');
// uses local time; toISOString() would shift the day in India
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// accepts "2026-12-03 12:34:38", ISO datetimes and "09:30:00"
const parseTime = (v) => {
  if (!v) return null;
  const s = String(v).replace(' ', 'T').replace(/(\.\d{3})\d+/, '$1');
  const d = new Date(s.includes('T') ? s : `1970-01-01T${s}`);
  return isNaN(d) ? null : d;
};

const formatTime = (v) => {
  const d = parseTime(v);
  if (!d) return '--:--';
  const h = d.getHours();
  return `${pad(h % 12 || 12)}:${pad(d.getMinutes())} ${h < 12 ? 'AM' : 'PM'}`;
};

const formatMinutes = (m) => `${Math.floor(m / 60)}h ${pad(m % 60)}m`;

const sessionSeconds = (s) => {
  const a = parseTime(s.time_in);
  const b = parseTime(s.time_out);
  return a && b && b >= a ? Math.floor((b - a) / 1000) : null;
};

const formatDuration = (sec) => (sec < 60 ? `${sec}s` : formatMinutes(Math.floor(sec / 60)));

// "Kakkanad, Kalamassery, Kanayannur, Ernakulam, Kerala, 682052, India" -> "Kakkanad, Ernakulam, Kerala"
const shortLocation = (v) => {
  if (!v) return '';
  const parts = String(v)
    .split(',')
    .map((p) => p.trim())
    .filter((p) => p && !/^\d{4,}$/.test(p) && p.toLowerCase() !== 'india'); // drop pincode + country
  if (parts.length <= 3) return parts.join(', ');
  return [parts[0], ...parts.slice(-2)].join(', '); // area, district, state
};

// "Today" / "Yesterday" / weekday name
const dayLabel = (d) => {
  const t = new Date();
  const diff = Math.round(
    (new Date(t.getFullYear(), t.getMonth(), t.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000
  );
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return FULL_DAYS[d.getDay()];
};

// punched in and out at the same place -> show the location once
const sameSpot = (s) =>
  !!s.punch_in_location &&
  !!s.punch_out_location &&
  shortLocation(s.punch_in_location) === shortLocation(s.punch_out_location);

const Calendar = ({ selected, onSelect }) => {
  const [month, setMonth] = useState(new Date(selected.getFullYear(), selected.getMonth(), 1));
  const today = new Date();
  const year = month.getFullYear();
  const m = month.getMonth();
  const blanks = month.getDay();
  const days = new Date(year, m + 1, 0).getDate();
  const cells = [...Array(blanks).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const isCurrentMonth = year === today.getFullYear() && m === today.getMonth();

  return (
    <View style={styles.calendar}>
      <View style={styles.monthRow}>
        <TouchableOpacity onPress={() => setMonth(new Date(year, m - 1, 1))} hitSlop={10}>
          <Ionicons name="chevron-back" size={22} color="#000" />
        </TouchableOpacity>
        <Text style={styles.monthText}>{`${MONTHS[m]} ${year}`}</Text>
        <TouchableOpacity
          onPress={() => setMonth(new Date(year, m + 1, 1))}
          disabled={isCurrentMonth}
          hitSlop={10}
        >
          <Ionicons name="chevron-forward" size={22} color={isCurrentMonth ? '#CCC' : '#000'} />
        </TouchableOpacity>
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map((w) => (
          <View key={w} style={styles.cell}>
            <Text style={styles.weekday}>{w}</Text>
          </View>
        ))}
        {cells.map((day, i) => {
          if (!day) return <View key={`b${i}`} style={styles.cell} />;
          const date = new Date(year, m, day);
          const active = toKey(date) === toKey(selected);
          const isToday = toKey(date) === toKey(today);
          const future = date > today;
          return (
            <View key={day} style={styles.cell}>
              <TouchableOpacity
                style={[styles.day, isToday && styles.today, active && styles.dayActive]}
                onPress={() => onSelect(date)}
                disabled={future}
              >
                <Text style={[styles.dayText, future && styles.dayFuture, active && styles.dayTextActive]}>
                  {day}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const Punch = ({ icon, color, label, value }) => (
  <View style={styles.punch}>
    <Ionicons name={icon} size={20} color={color} />
    <View style={styles.punchText}>
      <Text style={styles.punchLabel}>{label}</Text>
      <Text style={styles.punchTime}>{value}</Text>
    </View>
  </View>
);

const Location = ({ label, value, color }) =>
  value ? (
    <View style={styles.location}>
      <Ionicons name="location-outline" size={14} color={color} />
      <Text style={styles.locationText} numberOfLines={2}>
        <Text style={[styles.locationLabel, { color }]}>{`${label}: `}</Text>
        {shortLocation(value)}
      </Text>
    </View>
  ) : null;

const AttendanceHistoryScreen = ({ route }) => {
  const dispatch = useDispatch();
  const { data, loading, error } = useSelector((s) => s.attendanceHistory);
  const [selected, setSelected] = useState(() =>
    route?.params?.date ? new Date(route.params.date) : new Date()
  );
  const [showCalendar, setShowCalendar] = useState(false); // minimized by default
  const key = toKey(selected);
  const isToday = key === toKey(new Date());

  const load = useCallback(() => dispatch(fetchAttendanceByDate(key)), [dispatch, key]);

  useEffect(() => {
    load();
  }, [load]);

  const shiftDay = (n) => {
    setSelected((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
    setShowCalendar(false);
  };

  const pickDate = (d) => {
    setSelected(d);
    setShowCalendar(false); // minimize again after choosing a date
  };

  // never show another day's records under the selected date
  const record = data && (!data.date || data.date === key) ? data : null;
  const sessions = record?.sessions || [];
  const total =
    record?.total_hours_formatted ||
    formatMinutes(Math.floor(sessions.reduce((sum, s) => sum + (sessionSeconds(s) || 0), 0) / 60));

  return (
    <View style={styles.container}>
      <ScreenHeader title="Attendance" />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={false} onRefresh={load} colors={[BLUE]} />}
      >
        <View style={styles.dateBar}>
          <TouchableOpacity onPress={() => shiftDay(-1)} hitSlop={12}>
            <Ionicons name="chevron-back" size={22} color="#000" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.dateCenter} onPress={() => setShowCalendar((v) => !v)} activeOpacity={0.7}>
            <View style={styles.dateTitleRow}>
              <Ionicons name="calendar-outline" size={16} color={BLUE} />
              <Text style={styles.dateTitle}>{dayLabel(selected)}</Text>
              <Ionicons name={showCalendar ? 'chevron-up' : 'chevron-down'} size={14} color="#555" />
            </View>
            <Text style={styles.dateSub}>
              {`${selected.getDate()} ${MONTHS[selected.getMonth()]} ${selected.getFullYear()}`}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => shiftDay(1)} disabled={isToday} hitSlop={12}>
            <Ionicons name="chevron-forward" size={22} color={isToday ? '#CCC' : '#000'} />
          </TouchableOpacity>
        </View>

        {showCalendar && <Calendar selected={selected} onSelect={pickDate} />}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total worked</Text>
          <Text style={styles.totalValue}>{total}</Text>
        </View>

        {loading ? (
          <ActivityIndicator style={styles.state} size="large" color={BLUE} />
        ) : error ? (
          <View style={styles.state}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={load}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : !sessions.length ? (
          <View style={styles.state}>
            <Ionicons name="time-outline" size={36} color="#C9C9CF" />
            <Text style={styles.emptyText}>No punches on this day.</Text>
          </View>
        ) : (
          sessions.map((s, i) => {
            const secs = sessionSeconds(s);
            return (
              <View key={s.id ?? i} style={styles.card}>
                <View style={styles.cardHead}>
                  <Text style={styles.cardTitle}>{`Session ${i + 1}`}</Text>
                  <Text style={[styles.duration, !s.time_out && styles.open]}>
                    {!s.time_out ? 'Not punched out' : secs === null ? '-' : formatDuration(secs)}
                  </Text>
                </View>
                <View style={styles.punchRow}>
                  <Punch icon="log-in-outline" color="#2E7D32" label="Punch In" value={formatTime(s.time_in)} />
                  <Punch icon="log-out-outline" color="#D32F2F" label="Punch Out" value={formatTime(s.time_out)} />
                </View>
                {sameSpot(s) ? (
                  <Location label="Location" color="#777" value={s.punch_in_location} />
                ) : (
                  <>
                    <Location label="In" color="#2E7D32" value={s.punch_in_location} />
                    <Location label="Out" color="#D32F2F" value={s.punch_out_location} />
                  </>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 120 },

  calendar: { backgroundColor: '#F3F3F4', borderRadius: 14, padding: 10, marginBottom: 10 },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 6 },
  monthText: { fontFamily: 'Poppins_500Medium', fontSize: 14, color: '#000' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.28%', alignItems: 'center', paddingVertical: 3 },
  weekday: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: '#888' },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  today: { borderWidth: 1, borderColor: BLUE },
  dayActive: { backgroundColor: BLUE },
  dayText: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: '#000' },
  dayTextActive: { color: '#fff' },
  dayFuture: { color: '#BBB' },

  dateBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F3F3F4',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 10,
  },
  dateCenter: { alignItems: 'center' },
  dateTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dateTitle: { fontFamily: 'Poppins_500Medium', fontSize: 15, color: '#000' },
  dateSub: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: '#888' },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
    marginBottom: 12,
  },
  totalLabel: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: '#666' },
  totalValue: { fontFamily: 'Poppins_600SemiBold', fontSize: 18, color: BLUE },

  state: { marginTop: 30, alignItems: 'center', textAlign: 'center' },
  emptyText: { marginTop: 8, fontFamily: 'Poppins_400Regular', fontSize: 13, color: '#888' },
  errorText: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: '#D32F2F' },
  retryBtn: { marginTop: 12, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 8, backgroundColor: BLUE },
  retryText: { fontFamily: 'Poppins_500Medium', fontSize: 13, color: '#fff' },

  card: { backgroundColor: '#F3F3F4', borderRadius: 12, padding: 14, marginBottom: 10 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  cardTitle: { fontFamily: 'Poppins_500Medium', fontSize: 13, color: '#000' },
  duration: { fontFamily: 'Poppins_500Medium', fontSize: 12, color: '#555' },
  open: { color: '#B26A00' },
  punchRow: { flexDirection: 'row', gap: 10 },
  punch: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 10, padding: 10 },
  punchText: { marginLeft: 8 },
  punchLabel: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: '#888' },
  punchTime: { fontFamily: 'Poppins_500Medium', fontSize: 13, color: '#000' },
  location: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 8, gap: 4 },
  locationLabel: { fontFamily: 'Poppins_500Medium' },
  locationText: { flex: 1, fontFamily: 'Poppins_400Regular', fontSize: 11, color: '#777' },
});

export default AttendanceHistoryScreen;