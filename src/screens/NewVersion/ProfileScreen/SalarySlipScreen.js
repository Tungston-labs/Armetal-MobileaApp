import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useDispatch, useSelector } from 'react-redux';
import ScreenHeader from '../../../components/ScreenHeader/ScreenHeader';
import { fetchPayslips, clearPayslipError } from '../../../redux/features/profileSlice';
import handleGeneratePDF from './payslip_pdf';
import useRefreshOnReconnect from '@/src/hooks/useRefreshOnReconnect';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => CURRENT_YEAR - i);

// fully verified = both HR levels have verified it
// (uses fully_verified if the backend ever sends it, otherwise the two timestamps)
const isVerified = (p) =>
  p.fully_verified ?? (!!p.hr1_verified_at && !!p.hr2_verified_at);

// API -> UI shape
const mapPayslip = (p, selectedYear) => {
  const monthIndex = parseInt(p.month, 10);
  let monthName = MONTHS[monthIndex - 1];

  // fallback: the API may already return a month name
  if (!monthName && typeof p.month === 'string') {
    monthName = p.month.charAt(0).toUpperCase() + p.month.slice(1);
  }

  return {
    ...p, // keep every field, handleGeneratePDF needs them
    id: String(p.id ?? `${selectedYear}-${p.month}`),
    month: monthName || 'Unknown',
    monthNumber: monthIndex || null,
    monthIndex: monthIndex || 0,
    year: String(selectedYear),
  };
};

const SalarySlipScreen = () => {
  const dispatch = useDispatch();
  const { payslips: items, payslipsLoading: loading, payslipsError: error } = useSelector(
    (s) => s.profile
  );

  const [query, setQuery] = useState('');
  const [year, setYear] = useState(CURRENT_YEAR);
  const [yearOpen, setYearOpen] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    dispatch(fetchPayslips({ year }));
  }, [dispatch, year]);

  useRefreshOnReconnect(() => dispatch(fetchPayslips({ year })));

  // verified slips only, sorted by month
  const slips = useMemo(
    () =>
      items
        .filter(isVerified)
        .map((p) => mapPayslip(p, year))
        .sort((a, b) => a.monthIndex - b.monthIndex),
    [items, year]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? slips.filter((s) => s.month.toLowerCase().includes(q)) : slips;
  }, [slips, query]);

  const handleDownload = async (item) => {
    if (downloadingId) return;
    try {
      setDownloadingId(item.id);
      await handleGeneratePDF(item);
    } catch (e) {
      Toast.show({ type: 'error', text1: 'Could not generate the payslip' });
    } finally {
      setDownloadingId(null);
    }
  };

  const retry = () => {
    dispatch(clearPayslipError());
    dispatch(fetchPayslips({ year }));
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Ionicons name="document-text-outline" size={22} color="#777" />
      <View style={styles.cardText}>
        <Text style={styles.month}>{item.month}</Text>
        <Text style={styles.year}>{item.year}</Text>
      </View>
      <TouchableOpacity
        onPress={() => handleDownload(item)}
        disabled={!!downloadingId}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        {downloadingId === item.id ? (
          <ActivityIndicator size="small" color="#777" />
        ) : (
          <Ionicons name="download-outline" size={22} color="#777" />
        )}
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScreenHeader title="Salary slip" />

      {/* Search + Year */}
      <View style={styles.topRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={22} color="#000" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search Month"
            placeholderTextColor="#777"
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
          />
          {!!query && (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color="#aaa" />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity style={styles.yearBtn} activeOpacity={0.8} onPress={() => setYearOpen(true)}>
          <Text style={styles.yearText}>{year}</Text>
          <Ionicons name="caret-down" size={14} color="#000" style={{ marginLeft: 8 }} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={error ? [] : filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={{ marginTop: 40 }} size="large" color="#3250B5" />
          ) : (
            <View style={{ alignItems: 'center' }}>
              <Text style={[styles.empty, !!error && styles.errorText]}>
                {error || `No verified payslips available for ${year}.`}
              </Text>
              {!!error && (
                <TouchableOpacity style={styles.retryBtn} onPress={retry}>
                  <Text style={styles.retryText}>Retry</Text>
                </TouchableOpacity>
              )}
            </View>
          )
        }
      />

      {/* Year dropdown */}
      <Modal visible={yearOpen} transparent animationType="fade" onRequestClose={() => setYearOpen(false)}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={() => setYearOpen(false)}>
          <View style={styles.dropdown}>
            {YEARS.map((y) => (
              <TouchableOpacity
                key={y}
                style={styles.option}
                onPress={() => {
                  setYear(y);
                  setYearOpen(false);
                }}
              >
                <Text style={[styles.optionText, y === year && styles.optionActive]}>{y}</Text>
                {y === year && <Ionicons name="checkmark" size={18} color="#3250B5" />}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 16,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F3F4',
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 48,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    color: '#000',
    paddingVertical: 0,
  },
  yearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F3F4',
    borderRadius: 10,
    height: 48,
    paddingHorizontal: 16,
    marginLeft: 10,
  },
  yearText: { fontFamily: 'Poppins_400Regular', fontSize: 14, color: '#000' },

  listContent: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 140, flexGrow: 1 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F3F4',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 14,
  },
  cardText: { flex: 1, marginLeft: 14 },
  month: { fontFamily: 'Poppins_500Medium', fontSize: 14, color: '#000' },
  year: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: '#000', marginTop: 1 },
  empty: {
    textAlign: 'center',
    marginTop: 40,
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    color: '#888',
  },
  errorText: { color: '#D32F2F' },
  retryBtn: {
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#3250B5',
  },
  retryText: { fontFamily: 'Poppins_500Medium', fontSize: 13, color: '#fff' },

  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'flex-end',
    paddingTop: 170,
    paddingRight: 16,
  },
  dropdown: {
    minWidth: 120,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 6,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  optionText: { fontFamily: 'Poppins_400Regular', fontSize: 14, color: '#000' },
  optionActive: { fontFamily: 'Poppins_500Medium', color: '#3250B5' },
});

export default SalarySlipScreen;