import { useCallback, useEffect, useState } from 'react';
import Toast from 'react-native-toast-message';
import authAxios from '@/src/utils/authAxios';

export default function useLeaveDetail(leaveId, visible, onCancelled) {
  const [leave, setLeave] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);

  const fetchLeaveDetail = useCallback(async () => {
    if (!leaveId || !visible) return;
    setLoading(true);
    setError(null);
    try {
      const res = await authAxios.get(`/leave/emp/${leaveId}/`);
      setLeave(res.data || null);
    } catch (_err) {
      setLeave(null);
      setError('Could not load leave details.');
    } finally {
      setLoading(false);
    }
  }, [leaveId, visible]);

  useEffect(() => {
    if (visible && leaveId) {
      fetchLeaveDetail();
    } else if (!visible) {
      setLeave(null);
      setError(null);
      setConfirmVisible(false);
    }
  }, [fetchLeaveDetail, leaveId, visible]);

  const confirmCancelLeave = useCallback(async () => {
    if (!leaveId) return;
    setConfirmVisible(false);
    setCancelling(true);
    try {
      const response = await authAxios.delete(`/leave/${leaveId}/cancel/`);
      if (response.status === 204 || response.status === 200) {
        Toast.show({
          type: 'success',
          text1: 'Leave Cancelled',
          text2: 'Leave request cancelled successfully.',
        });
        onCancelled?.();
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
    } finally {
      setCancelling(false);
    }
  }, [leaveId, onCancelled]);

  return {
    leave,
    loading,
    error,
    cancelling,
    confirmVisible,
    setConfirmVisible,
    confirmCancelLeave,
  };
}
