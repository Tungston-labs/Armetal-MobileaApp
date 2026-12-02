import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Platform,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import AddReminderModal, { toISO, toDisplayDate, toDisplayTime } from './AddReminderModal';
import HolidayTabs from '@/src/components/HolidayTabs/HolidayTabs';
import ScreenHeader from '@/src/components/ScreenHeader/ScreenHeader';
import screenStyles from '../styles';
import styles from './ScheduleReminder.styles';
import { fetchReminders, createReminder } from '@/src/redux/features/holidaySlice';
import { scheduleReminderNotification } from '@/src/utils/reminderNotifications';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const mapReminder = (r) => {
  const d = r.scheduled_datetime ? new Date(r.scheduled_datetime) : null;
  const valid = d && !isNaN(d);
  return {
    id: String(r.id),
    title: r.title || 'No Title',
    description: r.body || '',
    time: valid ? toDisplayTime(d) : '--:--',
    sortTime: valid ? d.getTime() : 0,
    expired: valid ? d < new Date() : !!r.is_expired,
  };
};

const ReminderCard = ({ item }) => (
  <View style={[styles.card, item.expired && styles.cardExpired]}>
    <View style={[styles.accent, item.expired && styles.accentExpired]} />

    <View style={styles.cardBody}>
      <View style={styles.cardTop}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <View style={[styles.badge, item.expired ? styles.badgeDone : styles.badgeUpcoming]}>
          <Text
            style={[styles.badgeText, item.expired ? styles.badgeTextDone : styles.badgeTextUpcoming]}
          >
            {item.expired ? 'Done' : 'Upcoming'}
          </Text>
        </View>
      </View>

      <View style={styles.timeChip}>
        <Ionicons name="alarm-outline" size={14} color="#F16611" />
        <Text style={styles.timeText}>{item.time}</Text>
      </View>

      {!!item.description && <Text style={styles.cardDesc}>{item.description}</Text>}
    </View>
  </View>
);

const WeekStrip = ({ selectedDate, onSelect }) => {
  const selectedISO = toISO(selectedDate);
  const todayISO = toISO(new Date());

  const days = useMemo(() => {
    const start = new Date(selectedDate);
    start.setDate(start.getDate() - start.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [selectedISO]); 

  return (
    <View style={styles.week}>
      {days.map((d) => {
        const iso = toISO(d);
        const active = iso === selectedISO;
        const isToday = iso === todayISO;
        return (
          <TouchableOpacity
            key={iso}
            style={[styles.dayPill, active && styles.dayPillActive]}
            activeOpacity={0.8}
            onPress={() => onSelect(d)}
          >
            <Text style={[styles.dayName, active && styles.dayNameActive]}>
              {WEEKDAYS[d.getDay()]}
            </Text>
            <Text style={[styles.dayNum, active && styles.dayNumActive]}>{d.getDate()}</Text>
            <View
              style={[
                styles.dot,
                isToday && (active ? styles.dotActive : styles.dotToday),
              ]}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const ScheduleReminder = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const { reminders: items, remindersLoading: loading, reminderError: error } = useSelector(
    (s) => s.holidays
  );

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const selectedISO = toISO(selectedDate);
  const isToday = selectedISO === toISO(new Date());

  useEffect(() => {
    dispatch(fetchReminders({ date: selectedISO }));
  }, [dispatch, selectedISO]);

  useEffect(() => {
    if (route.params?.openModal) {
      setModalVisible(true);
      navigation.setParams({ openModal: undefined });
    }
  }, [route.params?.openModal, navigation]);

const dayReminders = useMemo(
  () =>
    items.map(mapReminder).sort((a, b) => {
      if (a.expired !== b.expired) return a.expired ? 1 : -1; 
      return a.expired
        ? b.sortTime - a.sortTime   
        : a.sortTime - b.sortTime;  
    }),
  [items]
);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await dispatch(fetchReminders({ date: selectedISO }));
    setRefreshing(false);
  }, [dispatch, selectedISO]);

  const handleSave = async (data) => {
    try {
      const [y, m, d] = data.date.split('-').map(Number);
      const [hh, mm] = data.time24.split(':').map(Number);
      const when = new Date(y, m - 1, d, hh, mm, 0); // local time

      if (when <= new Date()) {
        Alert.alert('Invalid time', 'Date and time has passed.');
        return;
      }

      const saved = await dispatch(
        createReminder({
          title: data.title,
          body: data.description,
          scheduled_datetime: when.toISOString(), // real UTC instant
        })
      ).unwrap();

      await scheduleReminderNotification(
        when,
        saved?.title || data.title,
        saved?.body ?? data.description
      );

      if (data.date === selectedISO) {
        dispatch(fetchReminders({ date: selectedISO }));
      } else {
        setSelectedDate(new Date(y, m - 1, d));
      }
    } catch (msg) {
      Alert.alert('Could not save reminder', String(msg));
    }
  };

  const onDateChange = (event, selected) => {
    if (Platform.OS === 'android') setShowPicker(false);
    if (event.type === 'dismissed' || !selected) return;
    setSelectedDate(selected);
  };

  return (
    <View style={screenStyles.container}>
      <ScreenHeader title="Holidays" showBack={false} />

      <View style={screenStyles.fixedTop}>
        <HolidayTabs active="reminder" />
      </View>

      {/* Select a day */}
      <TouchableOpacity
        style={styles.dayCard}
        activeOpacity={0.85}
        onPress={() => setShowPicker(true)}
      >
        <View style={styles.dayIconBadge}>
          <Ionicons name="calendar" size={22} color="#F16611" />
        </View>
        <View style={{ flex: 1, marginLeft: 14 }}>
          <Text style={styles.dayLabel}>Select a day</Text>
          <Text style={styles.dayValue}>{toDisplayDate(selectedDate)}</Text>
        </View>
        {isToday ? (
          <View style={styles.todayChip}>
            <Text style={styles.todayChipText}>Today</Text>
          </View>
        ) : (
          <TouchableOpacity onPress={() => setSelectedDate(new Date())} hitSlop={8}>
            <Text style={styles.backToToday}>Go to today</Text>
          </TouchableOpacity>
        )}
        <Ionicons name="chevron-down" size={18} color="#777" style={{ marginLeft: 8 }} />
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          onChange={onDateChange}
        />
      )}
      {Platform.OS === 'ios' && showPicker && (
        <TouchableOpacity style={styles.doneBtn} onPress={() => setShowPicker(false)}>
          <Text style={styles.doneText}>Done</Text>
        </TouchableOpacity>
      )}

      {/* Week strip */}
      <WeekStrip selectedDate={selectedDate} onSelect={setSelectedDate} />

      {/* Section header */}
      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Reminders</Text>
        {!error && dayReminders.length > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{dayReminders.length}</Text>
          </View>
        )}
      </View>

      {/* Reminder list */}
      <FlatList
        data={error ? [] : dayReminders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ReminderCard item={item} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          loading && !refreshing ? (
            <ActivityIndicator style={{ marginTop: 40 }} size="large" color="#3250B5" />
          ) : (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name={error ? 'cloud-offline-outline' : 'notifications-off-outline'}
                  size={34}
                  color={error ? '#D32F2F' : '#3250B5'}
                />
              </View>
              <Text style={[styles.emptyTitle, !!error && styles.errorText]}>
                {error ? 'Something went wrong' : 'No reminders'}
              </Text>
              <Text style={styles.emptyText}>
                {error || 'Tap the + button to schedule a reminder for this day.'}
              </Text>
            </View>
          )
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <AddReminderModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
        initialDate={selectedDate}
      />
    </View>
  );
};

export default ScheduleReminder;