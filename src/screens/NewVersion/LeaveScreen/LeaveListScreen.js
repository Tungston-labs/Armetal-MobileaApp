import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ConfirmationModal from '@/src/components/ConfirmationModal';
import LeaveHeaderTabs from './components/LeaveHeaderTabs';
import LeaveCard from './components/LeaveCard';
import LeaveDetailModal from './components/LeaveDetailModal';
import useLeaveList from './hooks/useLeaveList';
import { getSectionHeading } from './utils/leaveHelpers';
import styles from './LeaveListScreen.styles';

const LeaveListScreen = ({ initialTab = 'All' }) => {
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const resolvedTab = route.params?.initialTab || initialTab;
  const [selectedLeaveId, setSelectedLeaveId] = useState(null);

  const {
    activeTab,
    setActiveTab,
    filteredLeaves,
    loading,
    refreshing,
    onRefresh,
    pendingLeaveCount,
    leaveTakenCount,
    cancelTarget,
    setCancelTarget,
    confirmCancelLeave,
  } = useLeaveList(resolvedTab);

  useEffect(() => {
    if (route.params?.initialTab) {
      setActiveTab(route.params.initialTab);
    }
  }, [route.params?.initialTab, setActiveTab]);

  return (
    <View style={styles.container}>
      <LeaveHeaderTabs
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        pendingLeaveCount={pendingLeaveCount}
        leaveTakenCount={leaveTakenCount}
      />

      <FlatList
        data={filteredLeaves}
        keyExtractor={(item, idx) => String(item.id ?? idx)}
        renderItem={({ item }) => {
          const isPending = String(item.status || '').toLowerCase() === 'pending';
          return (
            <LeaveCard
              item={item}
              onPress={() => setSelectedLeaveId(item.id)}
              showCancel={activeTab === 'Pending' && isPending}
              onCancelPress={(leaveItem) => setCancelTarget(leaveItem)}
            />
          );
        }}
        ListHeaderComponent={
          <Text style={styles.sectionTitle}>{getSectionHeading(activeTab)}</Text>
        }
        ListEmptyComponent={
          <View style={styles.centerBox}>
            {loading ? (
              <ActivityIndicator size="large" color="#3250B5" />
            ) : (
              <Text style={styles.emptyText}>No leave requests found.</Text>
            )}
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#3250B5']}
            tintColor="#3250B5"
          />
        }
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: 130 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      />

      <LeaveDetailModal
        visible={Boolean(selectedLeaveId)}
        leaveId={selectedLeaveId}
        onClose={() => setSelectedLeaveId(null)}
        onCancelled={onRefresh}
      />

      <ConfirmationModal
        visible={Boolean(cancelTarget)}
        title="Cancel Leave Request"
        message="Are you sure you want to cancel this leave request?"
        confirmText="Yes, Cancel"
        cancelText="Keep"
        iconName="close-circle-outline"
        iconColor="#D64545"
        onConfirm={confirmCancelLeave}
        onCancel={() => setCancelTarget(null)}
      />
    </View>
  );
};

export default LeaveListScreen;
