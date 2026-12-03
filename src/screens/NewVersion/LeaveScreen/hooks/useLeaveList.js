import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import authAxios from '@/src/utils/authAxios';
import useRefreshOnReconnect from '@/src/hooks/useRefreshOnReconnect';

export default function useLeaveList(initialTab = 'All') {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [leaves, setLeaves] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);

  const loadLeaveData = useCallback(async ({ showLoader = false } = {}) => {
    if (showLoader) setLoading(true);
    try {
      const [leavesRes, summaryRes] = await Promise.allSettled([
        authAxios.get('/leave/'),
        authAxios.get('/leave/summary/'),
      ]);

      if (leavesRes.status === 'fulfilled') {
        const data = leavesRes.value.data;
        const list =
          data?.results?.leaves ||
          (Array.isArray(data?.results) ? data.results : null) ||
          (Array.isArray(data) ? data : []);
        setLeaves(list);
      }

      if (summaryRes.status === 'fulfilled') {
        setSummary(summaryRes.value.data || null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadLeaveData({ showLoader: leaves.length === 0 });
    }, [leaves.length, loadLeaveData]),
  );

  useRefreshOnReconnect(() => loadLeaveData({ showLoader: false }));

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadLeaveData({ showLoader: false });
    setRefreshing(false);
  }, [loadLeaveData]);

  const filteredLeaves = useMemo(() => {
    if (activeTab === 'All') return leaves;
    const target = activeTab.toLowerCase();
    return leaves.filter((item) => item.status?.toLowerCase() === target);
  }, [activeTab, leaves]);

  const pendingLeaveCount = summary?.total_leave ?? 0;
  const leaveTakenCount = useMemo(() => {
    if (summary?.approved_count !== undefined) return summary.approved_count;
    return leaves.filter((item) => item.status?.toLowerCase() === 'approved')
      .length;
  }, [leaves, summary]);

  const confirmCancelLeave = useCallback(async () => {
    if (!cancelTarget?.id) return;
    const targetId = cancelTarget.id;
    setCancelTarget(null);

    try {
      const response = await authAxios.delete(`/leave/${targetId}/cancel/`);
      if (response.status === 204 || response.status === 200) {
        Toast.show({
          type: 'success',
          text1: 'Leave Cancelled',
          text2: 'Leave request cancelled successfully.',
        });
        await loadLeaveData({ showLoader: false });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Could not cancel the leave request.',
        });
      }
    } catch (_error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'An error occurred while cancelling the request.',
      });
    }
  }, [cancelTarget, loadLeaveData]);

  return {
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
  };
}
