import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import authAxios from '@/src/utils/authAxios';
import useRefreshOnReconnect from '@/src/hooks/useRefreshOnReconnect';
import { isValidEmail, toApiDate } from '../utils/leaveHelpers';

export default function useLeaveRequestForm() {
  const navigation = useNavigation();

  const [fromDate, setFromDate] = useState(() => new Date());
  const [toDate, setToDate] = useState(() => new Date());
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  const [selectedLeaveType, setSelectedLeaveType] = useState('');
  const [fromType, setFromType] = useState('full');
  const [toType, setToType] = useState('full');
  const [toEmail, setToEmail] = useState('');
  const [ccEmail, setCcEmail] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [pendingLeaveCount, setPendingLeaveCount] = useState(0);
  const [lopDays, setLopDays] = useState(0);
  const [lopAmount, setLopAmount] = useState(0);

  const fetchInitialData = useCallback(async () => {
    const [summaryRes, headRes] = await Promise.allSettled([
      authAxios.get('/leave/summary/'),
      authAxios.get('/my-department-head/'),
    ]);

    if (summaryRes.status === 'fulfilled' && summaryRes.value.status === 200) {
      const summary = summaryRes.value.data || {};
      setPendingLeaveCount(summary.total_leave || 0);
      setLopDays(summary.lop_days || 0);
      setLopAmount(summary.lop_amount || 0);
    }

    if (headRes.status === 'fulfilled' && headRes.value.status === 200) {
      setToEmail(headRes.value.data?.email || '');
    }
  }, []);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  useRefreshOnReconnect(fetchInitialData);

  const clearForm = useCallback(() => {
    const now = new Date();
    setFromDate(now);
    setToDate(now);
    setSelectedLeaveType('');
    setFromType('full');
    setToType('full');
    setCcEmail('');
    setReason('');
  }, []);

  const onFromChange = useCallback(
    (event, pickedDate) => {
      setShowFromPicker(Platform.OS === 'ios');
      if (event?.type === 'dismissed' || !pickedDate) return;

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (pickedDate < today) {
        Toast.show({
          type: 'error',
          text1: 'Invalid Date',
          text2: 'You cannot select a past date.',
        });
        return;
      }

      setFromDate(pickedDate);
      if (pickedDate > toDate) {
        setToDate(pickedDate);
      }
    },
    [toDate],
  );

  const onToChange = useCallback(
    (event, pickedDate) => {
      setShowToPicker(Platform.OS === 'ios');
      if (event?.type === 'dismissed' || !pickedDate) return;

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (pickedDate < today) {
        Toast.show({
          type: 'error',
          text1: 'Invalid Date',
          text2: 'You cannot select a past date.',
        });
        return;
      }

      if (pickedDate < fromDate) {
        Toast.show({
          type: 'error',
          text1: 'Invalid Range',
          text2: 'To date cannot be earlier than From date.',
        });
        return;
      }

      setToDate(pickedDate);
    },
    [fromDate],
  );

  const submitLeaveRequest = useCallback(async () => {
    if (toApiDate(fromDate) > toApiDate(toDate)) {
      Toast.show({
        type: 'error',
        text1: 'Invalid Date Range',
        text2: 'From date cannot be later than To date.',
      });
      return;
    }

    if (!selectedLeaveType || !reason.trim() || !toEmail.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please fill leave type, recipient email, and reason.',
      });
      return;
    }

    if (!isValidEmail(toEmail)) {
      Toast.show({
        type: 'error',
        text1: 'Invalid Email',
        text2: 'Enter a valid email address for To.',
      });
      return;
    }

    if (ccEmail.trim() && !isValidEmail(ccEmail)) {
      Toast.show({
        type: 'error',
        text1: 'Invalid CC Email',
        text2: 'Enter a valid email address for CC.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await authAxios.post('/leave/', {
        leave_type: selectedLeaveType,
        reason: reason.trim(),
        from_date: toApiDate(fromDate),
        to_date: toApiDate(toDate),
        from_date_type: fromType,
        to_date_type: toType,
        to_email: toEmail.trim(),
        cc_email: ccEmail.trim(),
      });

      Toast.show({
        type: 'success',
        text1: 'Leave Request Submitted',
        text2: response.data?.message || 'Submitted successfully.',
      });

      if (response.data?.warning) {
        setTimeout(() => {
          Toast.show({
            type: 'info',
            text1: 'No Leave Balance',
            text2: 'This leave will be marked as Loss of Pay.',
            visibilityTime: 5000,
          });
        }, 500);
      }

      navigation.navigate('BottomTabs', {
        screen: 'LeaveStack',
        params: {
          screen: 'LeavePendingScreen',
        },
      });
    } catch (error) {
      if (error.response) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: error.response.data?.detail || 'Something went wrong.',
        });
      } else if (error.request) {
        Toast.show({
          type: 'error',
          text1: 'Network Error',
          text2: 'No response from server.',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Unexpected Error',
          text2: error.message,
        });
      }
    } finally {
      setSubmitting(false);
    }
  }, [
    ccEmail,
    fromDate,
    fromType,
    navigation,
    reason,
    selectedLeaveType,
    toDate,
    toEmail,
    toType,
  ]);

  return {
    fromDate,
    toDate,
    showFromPicker,
    setShowFromPicker,
    showToPicker,
    setShowToPicker,
    onFromChange,
    onToChange,
    selectedLeaveType,
    setSelectedLeaveType,
    fromType,
    setFromType,
    toType,
    setToType,
    toEmail,
    setToEmail,
    ccEmail,
    setCcEmail,
    reason,
    setReason,
    submitting,
    pendingLeaveCount,
    lopDays,
    lopAmount,
    clearForm,
    submitLeaveRequest,
  };
}
