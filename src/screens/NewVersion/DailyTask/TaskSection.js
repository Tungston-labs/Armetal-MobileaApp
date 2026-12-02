import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Swipeable } from 'react-native-gesture-handler';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import AddTaskModal from './modal/AddTaskModal';
import ScreenHeader from '../../../components/ScreenHeader/ScreenHeader';
import { fetchTasks, createTask, updateTask } from '@/src/redux/features/taskSlice';
import styles from './TaskSection.styles';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// 02/Dec/2026
const formatDate = (d) =>
  `${String(d.getDate()).padStart(2, '0')}/${MONTHS[d.getMonth()]}/${d.getFullYear()}`;

const isSameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

// YYYY-MM-DD in local time, handy for the API call
export const toISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const isFutureDay = (d) => startOfDay(d) > startOfDay(new Date());

// backend -> UI shape
const mapTask = (t) => ({
  id: String(t.id),
  title: t.task,
  project: t.project,
  hours: t.time_taken,
  description: t.description || '',
});

const TaskCard = ({ item, onEdit }) => {
  const swipeRef = useRef(null);

  const close = () => swipeRef.current?.close();

  // revealed when the card is swiped left
  const renderRightActions = () => (
    <View style={styles.actionsWrap}>
      <TouchableOpacity
        style={[styles.actionBtn, styles.editBtn]}
        activeOpacity={0.85}
        onPress={() => {
          close();
          onEdit(item);
        }}
      >
        <Ionicons name="create-outline" size={20} color="#fff" />
        <Text style={styles.actionText}>Edit</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Swipeable
      ref={swipeRef}
      renderRightActions={renderRightActions}
      overshootRight={false}
      friction={2}
      containerStyle={styles.swipeContainer}
    >
      <View style={styles.taskCard}>
        <View style={styles.taskAccent} />
        <View style={styles.taskBody}>
          <View style={styles.taskTop}>
            <Text style={styles.taskTitle} numberOfLines={1}>
              {item.title}
            </Text>
            {item.hours != null && (
              <View style={styles.hoursChip}>
                <Ionicons name="time-outline" size={12} color="#F16611" />
                <Text style={styles.hoursText}>{item.hours} hrs</Text>
              </View>
            )}
          </View>
          {!!item.project && <Text style={styles.taskProject}>{item.project}</Text>}
          {!!item.description && <Text style={styles.taskDesc}>{item.description}</Text>}
        </View>
      </View>
    </Swipeable>
  );
};

const WeekStrip = ({ date, onSelect }) => {
  const todayISO = toISO(new Date());
  const selectedISO = toISO(date);

  const days = useMemo(() => {
    const start = addDays(date, -date.getDay());
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [selectedISO]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={styles.weekWrap}>
      <View style={styles.week}>
        {days.map((d) => {
          const iso = toISO(d);
          const active = iso === selectedISO;
          const future = isFutureDay(d);
          return (
            <TouchableOpacity
              key={iso}
              disabled={future}
              style={[
                styles.dayPill,
                active && styles.dayPillActive,
                future && styles.dayPillDisabled,
              ]}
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
                  iso === todayISO && (active ? styles.dotActive : styles.dotToday),
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const TaskSection = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((s) => s.tasks);
  const tasks = useMemo(() => items.map(mapTask), [items]);
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState(null); // task being edited, null = adding
  const isToday = isSameDay(date, new Date());

  // open the modal when the tab bar's plus is pressed
  useEffect(() => {
    if (route.params?.openModal) {
      navigation.setParams({ openModal: undefined });

      if (isFutureDay(date)) {
        Toast.show({ type: 'info', text1: "Can't add tasks for future dates" });
        return;
      }

      setEditingTask(null);
      setModalVisible(true);
    }
  }, [route.params?.openModal, navigation, date]);

  // the server filters by day, so refetch whenever the day changes
  useEffect(() => {
    dispatch(fetchTasks({ date: toISO(date) }));
  }, [dispatch, date]);

  const refresh = () => dispatch(fetchTasks({ date: toISO(date) }));

  const handleSave = async (data) => {
    // safety net: no new tasks on a future day (editing is still allowed)
    if (!editingTask && isFutureDay(date)) return;

    try {
      if (editingTask) {
        await dispatch(updateTask({ id: editingTask.id, ...data, date: toISO(date) })).unwrap();
      } else {
        await dispatch(createTask({ ...data, date: toISO(date) })).unwrap();
      }
      Toast.show({ type: 'success', text1: editingTask ? 'Task updated' : 'Task added' });
      refresh();
    } catch (msg) {
      Toast.show({ type: 'error', text1: 'Could not save task', text2: String(msg) });
    }
  };

  const handleEdit = (item) => {
    setEditingTask(item);
    setModalVisible(true);
  };

  const onPickerChange = (event, selected) => {
    if (Platform.OS === 'android') setShowPicker(false);
    if (event.type === 'dismissed' || !selected) return;
    setDate(selected);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Daily task update" showBack={false} />

      <View style={styles.content}>
        {/* Date card: tap to pick any day */}
        <TouchableOpacity
          style={styles.dateCard}
          activeOpacity={0.85}
          onPress={() => setShowPicker(true)}
        >
          <View style={styles.dateIconBadge}>
            <Ionicons name="calendar" size={22} color="#F16611" />
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.dateLabel}>{isToday ? 'Today' : 'Selected day'}</Text>
            <Text style={styles.dateText}>{formatDate(date)}</Text>
          </View>
          {isToday ? (
            <View style={styles.todayChip}>
              <Text style={styles.todayChipText}>Today</Text>
            </View>
          ) : (
            <TouchableOpacity onPress={() => setDate(new Date())} hitSlop={8}>
              <Text style={styles.goToday}>Go to today</Text>
            </TouchableOpacity>
          )}
          <Ionicons name="chevron-down" size={18} color="#777" style={{ marginLeft: 8 }} />
        </TouchableOpacity>

        {showPicker && (
          <DateTimePicker
            value={date}
            mode="date"
            maximumDate={new Date()}
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            onChange={onPickerChange}
          />
        )}
        {Platform.OS === 'ios' && showPicker && (
          <TouchableOpacity style={styles.doneBtn} onPress={() => setShowPicker(false)}>
            <Text style={styles.doneText}>Done</Text>
          </TouchableOpacity>
        )}

        {/* Week strip: future days are disabled */}
        <WeekStrip date={date} onSelect={setDate} />

        <View style={styles.dividerRow}>
          <View style={styles.line} />
          <Text style={styles.dividerText}>Task</Text>
          {tasks.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{tasks.length}</Text>
            </View>
          )}
          <View style={styles.line} />
        </View>

        <FlatList
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <TaskCard item={item} onEdit={handleEdit} />}
          data={error ? [] : tasks}
          ListEmptyComponent={
            loading ? (
              <ActivityIndicator style={{ marginTop: 40 }} size="large" color="#3250B5" />
            ) : (
              <View style={styles.empty}>
                <View style={styles.emptyIcon}>
                  <Ionicons
                    name={error ? 'cloud-offline-outline' : 'clipboard-outline'}
                    size={32}
                    color={error ? '#D32F2F' : '#3250B5'}
                  />
                </View>
                <Text style={[styles.emptyTitle, !!error && styles.errorText]}>
                  {error ? 'Something went wrong' : 'No tasks found'}
                </Text>
                <Text style={styles.emptyText}>
                  {error || 'Nothing is scheduled for this date.'}
                </Text>
              </View>
            )
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      </View>

      <AddTaskModal
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setEditingTask(null);
        }}
        initialTask={editingTask}
        dateLabel={formatDate(date)}
        onSave={handleSave}
      />
    </View>
  );
};

export default TaskSection;