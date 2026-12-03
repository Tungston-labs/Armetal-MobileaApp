import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Modal,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import ScreenHeader from '../../../components/ScreenHeader/ScreenHeader';
import { fetchProfile, clearProfileError, resetProfile } from '../../../redux/features/profileSlice';
// check that this file name and export match your auth slice
import { logout } from '../../../redux/features/authSlice';

const MENU = [
  { key: 'salary', label: 'Salary slip', icon: 'document-outline', route: 'SalarySlipScreen' },
  { key: 'docs', label: 'Documents', icon: 'document-text-outline', route: 'DocumentsScreen' },
  { key: 'password', label: 'Change Password', icon: 'lock-closed-outline', route: 'ChangePasswordScreen' },];

// API -> UI shape. Field names are guesses: adjust to your real response.
const mapProfile = (p) => {
  const pic = p?.profile_pic || p?.profile_image || p?.photo;
  return {
    name: p?.name || p?.full_name || p?.employee_name || '',
    designation: p?.designation || p?.job_title || p?.role || '',
    photo: pic ? { uri: pic } : null,
  };
};

const ProfileScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const { data, loading, error } = useSelector((s) => s.profile);

  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  const USER = useMemo(() => mapProfile(data), [data]);

  const [logoutVisible, setLogoutVisible] = useState(false);

  const doLogout = async () => {
    setLogoutVisible(false);
    // clearing auth.accessToken makes the navigator show the login screen
    await dispatch(logout());
    dispatch(resetProfile());
  };

  const retry = () => {
    dispatch(clearProfileError());
    dispatch(fetchProfile());
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Profile" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {loading && !data ? (
          <ActivityIndicator style={styles.loader} size="large" color="#3250B5" />
        ) : error && !data ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={retry}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Profile row */}
            <View style={styles.profileRow}>
              {USER.photo ? (
                <Image source={USER.photo} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <Ionicons name="person" size={28} color="#9AA3C4" />
                </View>
              )}

              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={1}>{USER.name}</Text>
                <Text style={styles.designation} numberOfLines={1}>{USER.designation}</Text>
              </View>

              <TouchableOpacity
                onPress={() => setLogoutVisible(true)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="log-out-outline" size={30} color="#000" />
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            {/* Menu */}
            {MENU.map((item) => (
              <React.Fragment key={item.key}>
                <TouchableOpacity
                  style={styles.menuRow}
                  activeOpacity={0.7}
                  onPress={() => navigation.navigate(item.route)}
                >
                  <Ionicons name={item.icon} size={22} color="#555" />
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Ionicons name="chevron-forward" size={22} color="#000" />
                </TouchableOpacity>
                <View style={styles.divider} />
              </React.Fragment>
            ))}
          </>
        )}
      </ScrollView>

      {/* Logout confirmation */}
      <Modal
        visible={logoutVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setLogoutVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIcon}>
              <Ionicons name="log-out-outline" size={28} color="#3250B5" />
            </View>
            <Text style={styles.modalTitle}>Logout</Text>
            <Text style={styles.modalText}>Are you sure you want to log out?</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => setLogoutVisible(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.confirmBtn]} onPress={doLogout}>
                <Text style={styles.confirmText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 140 },

  loader: { marginTop: 40 },
  errorBox: { alignItems: 'center', marginTop: 40 },
  errorText: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: '#D32F2F', textAlign: 'center' },
  retryBtn: {
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#3250B5',
  },
  retryText: { fontFamily: 'Poppins_500Medium', fontSize: 13, color: '#fff' },

  profileRow: { flexDirection: 'row', alignItems: 'center', paddingBottom: 22 },
  avatar: { width: 52, height: 52, borderRadius: 26 },
  avatarFallback: {
    backgroundColor: '#EEF0FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, marginLeft: 16, marginRight: 12 },
  name: { fontFamily: 'Poppins_500Medium', fontSize: 14, color: '#000' },
  designation: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: '#999', marginTop: 2 },

  divider: { height: 1, backgroundColor: '#EDEDED' },

  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 8,
  },
  menuLabel: {
    flex: 1,
    marginLeft: 14,
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    color: '#000',
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  modalIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#EEF0FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: { fontFamily: 'Poppins_500Medium', fontSize: 16, color: '#000', marginTop: 12 },
  modalText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    color: '#777',
    textAlign: 'center',
    marginTop: 4,
  },
  modalButtons: { flexDirection: 'row', gap: 10, marginTop: 20 },
  modalBtn: { flex: 1, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  cancelBtn: { backgroundColor: '#F3F3F4' },
  confirmBtn: { backgroundColor: '#3250B5' },
  cancelText: { fontFamily: 'Poppins_500Medium', fontSize: 14, color: '#555' },
  confirmText: { fontFamily: 'Poppins_500Medium', fontSize: 14, color: '#fff' },
});

export default ProfileScreen;