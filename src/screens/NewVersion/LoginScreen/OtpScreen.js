import React, { useState } from 'react';
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import axios from 'axios';
import { useNavigation, useRoute } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { Ionicons } from '@expo/vector-icons';
import AuthLayout from './AuthLayout';
import OtpBoxes from './OtpBoxes';
import styles from './styles';

const OTP_LENGTH = 6;

const OtpScreen = () => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const route = useRoute();
  const email = route.params?.email; // passed from ForgotPasswordScreen
  const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;
const [resending, setResending] = useState(false);
  const handleVerify = async () => {
    if (otp.length < OTP_LENGTH) {
      Toast.show({
        type: 'error',
        text1: 'Invalid OTP',
        text2: `Please enter a ${OTP_LENGTH}-digit OTP.`,
      });
      return;
    }

    try {
      setLoading(true);
      await axios.post(`${BASE_URL}/api/forgot-password/verify-otp/`, {
        email,
        otp,
      });

      Toast.show({
        type: 'success',
        text1: 'OTP Verified',
        text2: 'You can now reset your password.',
      });

      navigation.navigate('SetNewPasswordScreen', { email });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Verification Failed',
        text2: 'Invalid or expired OTP.',
      });
    } finally {
      setLoading(false);
    }
  };

const handleResend = async () => {
  if (resending) return; 
  try {
    setResending(true);
    await axios.post(`${BASE_URL}/api/forgot-password/send-otp/`, { email });
    setOtp('');
    Toast.show({
      type: 'success',
      text1: 'OTP Sent',
      text2: 'A new OTP has been sent to your email.',
    });
  } catch (error) {
    console.error(error.response?.data || error.message);
    Toast.show({
      type: 'error',
      text1: 'Resend Failed',
      text2: 'Could not send a new OTP.',
    });
  } finally {
    setResending(false);
  }
};

  return (
    <AuthLayout
      title="Verification"
      subtitle={`We sent a code to ${email || 'your email'}`}
      buttonText="Continue"
      onSubmit={handleVerify}
      loading={loading}
      header={
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
      }
    footer={
  <TouchableOpacity
    style={[styles.linkContainer, styles.resendRow]}
    onPress={handleResend}
    disabled={resending}
  >
    {resending ? (
      <>
        <ActivityIndicator size="small" color="#F4690F" />
        <Text style={[styles.linkText, styles.resendingText]}>Sending...</Text>
      </>
    ) : (
      <Text style={styles.linkText}>Resend OTP</Text>
    )}
  </TouchableOpacity>
}
    >
      <OtpBoxes label="OTP" value={otp} onChange={setOtp} length={OTP_LENGTH} />
    </AuthLayout>
  );
};

export default OtpScreen;