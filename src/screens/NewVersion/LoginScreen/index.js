import React, { useState } from 'react';
import { TouchableOpacity, Text } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { useDispatch } from 'react-redux';
import { setTokens } from '@/src/redux/features/authSlice';
import AuthLayout from './AuthLayout';
import AuthInput from './AuthInput';
import styles from './styles';

const LoginScreen = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

  const handleLogin = async () => {
    if (!username || !password) {
      Toast.show({ type: 'error', text1: 'Validation Error', text2: 'Please enter both username and password.' });
      return;
    }
    try {
      setLoading(true);
      const { data } = await axios.post(`${BASE_URL}/api/token/`, {
        username: username.trim(),
        password,
      });
      const { access, refresh, user } = data;
      if (!user) throw new Error('User data missing in login response');

      await AsyncStorage.setItem('accessToken', access);
      await AsyncStorage.setItem('refreshToken', refresh);
      if (user?.company?.country) {
        await AsyncStorage.setItem('country', String(user.company.country));
      }
      dispatch(setTokens({ access, refresh }));
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Login Failed',
        text2: error.response ? 'Invalid username or password.' : 'Network Error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Log In"
      subtitle="Stay on top of your day – log in now."
      buttonText="Log In"
      onSubmit={handleLogin}
      loading={loading}
      showBack={false}
      footer={
        <TouchableOpacity
          style={styles.linkContainer}
          onPress={() => navigation.navigate('ForgotPasswordScreen')}
        >
          <Text style={styles.linkText}>Forgot password ?</Text>
        </TouchableOpacity>
      }
    >
      <AuthInput label="Username" placeholder="Username" value={username} onChangeText={setUsername} />
      <AuthInput label="Password" placeholder="Password" secure value={password} onChangeText={setPassword} />
    </AuthLayout>
  );
};

export default LoginScreen;