import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import ScreenHeader from '../../../components/ScreenHeader/ScreenHeader';
import { useDispatch, useSelector } from 'react-redux';
import { changePassword, clearPasswordErrors } from '../../../redux/features/profileSlice';

const BLUE = '#3250B5';
const EMPTY = { old_password: '', new_password: '', confirm_password: '' };

const PasswordField = ({ label, value, onChangeText, error }) => {
  const [shown, setShown] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrap, !!error && styles.inputError]}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={!shown}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder={label}
          placeholderTextColor="#AAA"
        />
        <TouchableOpacity onPress={() => setShown((s) => !s)} hitSlop={10}>
          <Ionicons name={shown ? 'eye-off-outline' : 'eye-outline'} size={20} color="#777" />
        </TouchableOpacity>
      </View>
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const validate = (f) => {
  const e = {};
  if (!f.old_password) e.old_password = 'Enter your current password.';
  if (f.new_password.length < 8) e.new_password = 'Use at least 8 characters.';
  else if (f.new_password === f.old_password)
    e.new_password = 'New password must be different from the current one.';
  if (f.confirm_password !== f.new_password) e.confirm_password = 'Passwords do not match.';
  return e;
};

const ChangePasswordScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { passwordLoading: saving, passwordErrors } = useSelector((s) => s.profile);
  const [form, setForm] = useState(EMPTY);
  const [localErrors, setLocalErrors] = useState({});
  const errors = { ...passwordErrors, ...localErrors };

  // don't keep old server errors after leaving or reopening the screen
  useEffect(() => {
    dispatch(clearPasswordErrors());
    return () => dispatch(clearPasswordErrors());
  }, [dispatch]);

  const setField = (name) => (text) => {
    setForm((f) => ({ ...f, [name]: text }));
    setLocalErrors({});
    dispatch(clearPasswordErrors());
  };

  const submit = async () => {
    dispatch(clearPasswordErrors());
    const found = validate(form);
    setLocalErrors(found);
    if (Object.keys(found).length) return;

    const result = await dispatch(changePassword(form));
    if (changePassword.fulfilled.match(result)) {
      setForm(EMPTY);
      Toast.show({ type: 'success', text1: 'Password changed' });
      navigation?.goBack?.();
    }
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Change Password" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <PasswordField
            label="Current Password"
            value={form.old_password}
            onChangeText={setField('old_password')}
            error={errors.old_password}
          />
          <PasswordField
            label="New Password"
            value={form.new_password}
            onChangeText={setField('new_password')}
            error={errors.new_password}
          />
          <PasswordField
            label="Confirm New Password"
            value={form.confirm_password}
            onChangeText={setField('confirm_password')}
            error={errors.confirm_password}
          />

          {!!errors.general && <Text style={styles.errorText}>{errors.general}</Text>}

          <TouchableOpacity
            style={[styles.button, saving && styles.disabled]}
            onPress={submit}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Update Password</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  flex: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 60 },
  field: { marginBottom: 16 },
  label: { fontFamily: 'Poppins_500Medium', fontSize: 13, color: '#777', marginBottom: 6 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F3F4',
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  inputError: { borderColor: '#D32F2F' },
  input: { flex: 1, paddingVertical: 12, fontFamily: 'Poppins_400Regular', fontSize: 14, color: '#000' },
  errorText: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: '#D32F2F', marginTop: 4 },
  button: {
    marginTop: 12,
    height: 48,
    borderRadius: 12,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.6 },
  buttonText: { fontFamily: 'Poppins_500Medium', fontSize: 14, color: '#fff' },
});

export default ChangePasswordScreen;