import React, { useState } from 'react';
import axios from 'axios';
import { useNavigation, useRoute } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import AuthLayout from './AuthLayout';
import AuthInput from './AuthInput';

const SetNewPasswordScreen = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const route = useRoute();
  const email = route.params?.email;
  const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

  const handleResetPassword = async () => {
    if (!password || !confirmPassword) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please fill out all fields.',
      });
      return;
    }
    if (password !== confirmPassword) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Passwords do not match.',
      });
      return;
    }

    try {
      setLoading(true);
      await axios.post(`${BASE_URL}/api/forgot-password/reset/`, {
        email,
        new_password: password,
        confirm_password: confirmPassword,
      });

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Password reset successful.',
      });

      // Clear the stack so Login is the only screen
      navigation.reset({
        index: 0,
        routes: [{ name: 'LoginScreen' }],
      });
    } catch (error) {
      console.error('Reset Error:', error.response?.data || error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.detail || 'Failed to reset password.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Set new password"
      subtitle="Enter your new password"
      buttonText="Reset password"
      onSubmit={handleResetPassword}
      loading={loading}
    >
      <AuthInput
        label="Password"
        placeholder="Password"
        secure
        value={password}
        onChangeText={setPassword}
      />
      <AuthInput
        label="Confirm Password"
        placeholder="Confirm Password"
        secure
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />
    </AuthLayout>
  );
};

export default SetNewPasswordScreen;