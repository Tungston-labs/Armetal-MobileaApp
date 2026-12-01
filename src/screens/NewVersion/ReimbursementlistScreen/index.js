import React, { useEffect, useCallback, useState } from 'react';
import {
  View, Text, FlatList, StatusBar, ActivityIndicator, TouchableOpacity,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchReimbursements,
  fetchReimbursementById,
  clearSelected,
} from '@/src/redux/features/reimbursementSlice';
import { getCategoryLabel } from '@/src/constants/reimbursement';
import { getStatusColors } from './statusColors';
import ReimbursementDetailModal from './modal/ReimbursementDetailModal';
import styles from './style';
import ScreenHeader from '../../../components/ScreenHeader/ScreenHeader';
const ReimbursementCard = ({ item, onPress }) => {
  const c = getStatusColors(item.status);

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
      <View style={[styles.card, { backgroundColor: c.card }]}>
        <View style={styles.cardHeader}>
          <View style={[styles.statusBadge, { backgroundColor: c.badge, borderColor: c.border }]}>
            <Text style={[styles.statusText, { color: c.text }]}>{item.status}</Text>
          </View>
          <Text style={styles.amount}>{item.amount}</Text>
        </View>

        <Text style={styles.fieldLabel}>Expense Category</Text>
        <Text style={styles.fieldValue}>{getCategoryLabel(item.expense_category)}</Text>

        <Text style={styles.noteLabel}>Note</Text>
        <Text style={styles.noteText}>{item.note}</Text>
      </View>
    </TouchableOpacity>
  );
};

const ReimbursementScreen = () => {
  const dispatch = useDispatch();
  const { items, loading, pagination, error } = useSelector((s) => s.reimbursements);
  const [detailVisible, setDetailVisible] = useState(false);

  const load = useCallback(
    () => dispatch(fetchReimbursements({ page: 1, mine: true })),
    [dispatch]
  );

  useEffect(() => {
    load();
  }, [load]);

  const loadMore = () => {
    if (pagination.next && !loading) {
      dispatch(fetchReimbursements({ page: pagination.currentPage + 1, mine: true }));
    }
  };

  const openDetail = (id) => {
    setDetailVisible(true);
    dispatch(fetchReimbursementById(id));
  };

  const closeDetail = () => {
    setDetailVisible(false);
    dispatch(clearSelected());
  };

  return (
    <View style={styles.container}>
          <ScreenHeader title="Reimbursement" showBack={false} />
    
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <ReimbursementCard item={item} onPress={() => openDetail(item.id)} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        refreshing={loading && items.length > 0}
        onRefresh={load}
        ListEmptyComponent={
          <View style={styles.centerBox}>
            {loading ? (
              <ActivityIndicator color="#3453B5" />
            ) : (
              <Text style={styles.emptyText}>{error || 'No reimbursements yet.'}</Text>
            )}
          </View>
        }
      />

      <ReimbursementDetailModal visible={detailVisible} onClose={closeDetail} />
    </View>
  );
};

export default ReimbursementScreen;