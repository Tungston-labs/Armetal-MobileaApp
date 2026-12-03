import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import ScreenHeader from '../../../components/ScreenHeader/ScreenHeader';
import HolidayTabs from '../../../components/HolidayTabs/HolidayTabs';
import YearTabs from '../../../components/ScreenHeader/YearTabs';
import { fetchHolidays, clearHolidayError } from '../../../redux/features/holidaySlice';
import styles from './styles';

const IS_EMPLOYEE = true;

const pad = (n) => String(n).padStart(2, '0');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const parse = (iso) => {
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
};
const formatFull = (iso) => {
  const d = parse(iso);
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};
const formatShort = (iso) => {
  const d = parse(iso);
  return `${MONTHS[d.getMonth()]} ${pad(d.getDate())}`;
};

const mapHoliday = (h) => ({
  id: String(h.id),
  name: h.description,
  date: h.date,
  day: h.day,
  typeKey: h.holiday_type,
  type: h.holiday_type_display || 'Public Holiday',
});

const StatCard = ({ label, value }) => (
  <View style={styles.statCard}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

const HolidayScreen = () => {
  const dispatch = useDispatch();
  const [refreshing, setRefreshing] = useState(false);
  const [year, setYear] = useState(new Date().getFullYear());

  const years = useMemo(() => {
    const y = new Date().getFullYear();
    return [y-2,y - 1, y, y + 1, y + 2, y + 3, y + 4,];
  }, []);

  const { items, employeeItems, loading, error, pagination } = useSelector(
    (s) => s.holidays
  );

  const source = IS_EMPLOYEE ? employeeItems : items;

  const holidays = useMemo(
    () =>
      source
        .map(mapHoliday)
        .filter((h) => parse(h.date).getFullYear() === year)
        .sort((a, b) => parse(a.date) - parse(b.date)),
    [source, year]
  );

  const load = useCallback(
    (page = 1) => dispatch(fetchHolidays({ page, employee: IS_EMPLOYEE })),
    [dispatch]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load(1);
    setRefreshing(false);
  };

  const onEndReached = () => {
    if (!loading && pagination.next) load(pagination.currentPage + 1);
  };

  const stats = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const next = holidays.find((h) => parse(h.date) >= today);

    return {
      total: holidays.length,
      company: holidays.filter((h) => h.typeKey === 'company').length,
      upcoming: next ? formatShort(next.date) : '-',
      thisMonth: holidays.filter((h) => {
        const d = parse(h.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }).length,
    };
  }, [holidays]);

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <View style={{ flex: 1 }}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemDate}>{formatFull(item.date)}</Text>
      </View>
      <Text style={styles.itemType}>{item.type}</Text>
    </View>
  );

  const renderEmpty = () => {
    if (loading && !refreshing) {
      return <ActivityIndicator style={styles.loader} size="large" color="#3250B5" />;
    }
    if (error) {
      return (
        <View style={styles.centerBox}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => {
              dispatch(clearHolidayError());
              load(1);
            }}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return (
      <View style={styles.centerBox}>
        <Text style={styles.emptyText}>No holidays found.</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Holidays" showBack={false} flushBottom>
        <YearTabs years={years} selected={year} onSelect={setYear} />
      </ScreenHeader>

      {/* Fixed: tabs + stat cards */}
      <View style={styles.fixedTop}>
        <HolidayTabs active="holiday" />
        <View style={styles.statsRow}>
          <StatCard label="Holidays" value={pad(stats.total)} />
          <StatCard label="Company" value={pad(stats.company)} />
          <StatCard label="Upcoming" value={stats.upcoming} />
          <StatCard label="This Month" value={pad(stats.thisMonth)} />
        </View>
      </View>

      <FlatList
        data={holidays}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={
          <Text style={styles.listTitle}>Our Company Holiday List</Text>
        }
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={
          loading && holidays.length > 0 ? (
            <ActivityIndicator style={styles.loader} color="#3250B5" />
          ) : null
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.4}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

export default HolidayScreen;