import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import authAxios from '@/src/utils/authAxios';
import { maybeAskBatteryPermission } from '@/src/utils/Batteryoptimization';
import {
  getCurrentLocation,
  requestForegroundLocationPermission,
  startBackgroundTracking,
  stopBackgroundTracking,
} from '@/src/services/locationService';
import { isNetworkAvailable } from '@/src/hooks/useRefreshOnReconnect';

export default function usePunchAction({
  employee,
  fetchEmployeeProfile,
  fetchTodayAttendance,
  fetchMonthlySummary,
  selectedMonthRef,
  setPunchedIn,
}) {
  const [punching, setPunching] = useState(false);
  const [punchFeedback, setPunchFeedback] = useState(null);
  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const triggerFeedback = useCallback((action) => {
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    setPunchFeedback(action);
    feedbackTimerRef.current = setTimeout(() => {
      setPunchFeedback(null);
    }, 2000);
  }, []);

  const resolveActiveEmployee = useCallback(async () => {
    if (employee?.id) return employee;

    const online = await isNetworkAvailable();
    if (!online) {
      Toast.show({
        type: 'error',
        text1: 'Please check your network connection',
        text2: 'Reconnect and refresh before punching in.',
        visibilityTime: 5000,
      });
      return null;
    }

    try {
      const profile = await fetchEmployeeProfile();
      if (profile?.id) return profile;
    } catch (_err) {
      Toast.show({
        type: 'error',
        text1: 'Please check your network connection',
        text2: 'Employee details could not be loaded.',
        visibilityTime: 5000,
      });
      return null;
    }

    Toast.show({
      type: 'error',
      text1: 'Please check your network connection',
      text2: 'Employee details are not available yet.',
      visibilityTime: 5000,
    });
    return null;
  }, [employee, fetchEmployeeProfile]);

  const handlePunch = useCallback(async () => {
    setPunching(true);
    try {
      const activeEmployee = await resolveActiveEmployee();
      if (!activeEmployee) return;

      const granted = await requestForegroundLocationPermission();
      if (!granted) {
        Toast.show({
          type: 'error',
          text1: 'Permission required',
          text2: 'Location access is required',
        });
        return;
      }

      const location = await getCurrentLocation();
      const res = await authAxios.post('/attendance/swipe/', {
        latitude: Number(location.coords.latitude),
        longitude: Number(location.coords.longitude),
      });

      await Promise.allSettled([
        fetchTodayAttendance(),
        fetchMonthlySummary(
          selectedMonthRef.current.year,
          selectedMonthRef.current.month,
        ),
      ]);

      if (res.data?.action === 'punch_in' && res.data?.session_id) {
        await AsyncStorage.multiSet([
          ['employeeId', activeEmployee.id.toString()],
          ['sessionId', res.data.session_id.toString()],
          ['punchedIn', 'true'],
        ]);
        setPunchedIn(true);
        triggerFeedback('punch_in');

        const trackingStarted = await startBackgroundTracking({
          employeeId: activeEmployee.id,
          sessionId: res.data.session_id,
          intervalMinutes: 15,
        });

        if (trackingStarted) {
          maybeAskBatteryPermission();
        } else {
          Toast.show({
            type: 'info',
            text1: 'Tracking Warning',
            text2:
              'Punch-in succeeded, but background location tracking could not be fully started.',
            visibilityTime: 6000,
          });
        }
      }

      if (res.data?.action === 'punch_out') {
        await stopBackgroundTracking();
        setPunchedIn(false);
        triggerFeedback('punch_out');
      }
    } catch (_error) {
      Toast.show({
        type: 'error',
        text1: 'Punch Failed',
        text2: 'Please check your network connection and try again.',
        visibilityTime: 6000,
      });
    } finally {
      setPunching(false);
    }
  }, [
    fetchMonthlySummary,
    fetchTodayAttendance,
    resolveActiveEmployee,
    selectedMonthRef,
    setPunchedIn,
    triggerFeedback,
  ]);

  return { punching, punchFeedback, handlePunch };
}
