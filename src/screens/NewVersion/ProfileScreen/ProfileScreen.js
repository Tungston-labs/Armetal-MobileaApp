import React, { useEffect, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import ScreenHeader from '../../../components/ScreenHeader/ScreenHeader';
import { fetchProfile, clearProfileError, resetProfile } from '../../../redux/features/profileSlice';

const MENU = [
  { key: 'salary', label: 'Salary slip', icon: 'document-outline', route: 'SalarySlipScreen' },
  { key: 'docs', label: 'Documents', icon: 'document-text-outline', route: 'DocumentsScreen' },
  { key: 'password', label: 'Change Password', icon: 'lock-closed-outline', route: 'ChangePasswordScreen' },
];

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

  const handleLogout = () => {
    dispatch(resetProfile());
    // dispatch(logout()) or your existing logout logic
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
                onPress={handleLogout}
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
});

export default ProfileScreen;