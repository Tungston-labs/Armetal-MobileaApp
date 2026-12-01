import React, { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { Ionicons } from '@expo/vector-icons';
import AuthLayout from './AuthLayout';
import AuthInput from './AuthInput';

const ForgotPasswordScreen = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

  const handleResetPassword = async () => {
    if (!email) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please enter your email address.',
      });
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${BASE_URL}/api/forgot-password/send-otp/`,
        { email }
      );

      if (response.status === 200) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'OTP sent to your email.',
        });
        navigation.navigate('VerificationScreen', { email });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response
          ? error.response.data?.detail || 'Failed to send OTP.'
          : 'Something went wrong. Try again later.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot password ?"
      subtitle={'No worries we will send you reset instructions'}
      buttonText="Reset password"
      onSubmit={handleResetPassword}
      loading={loading}
      header={
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
      }
    >
      <AuthInput
        label="Your Email Address"
        placeholder="Your Email Address"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
    </AuthLayout>
  );
};

export default ForgotPasswordScreen;