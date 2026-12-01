import React from 'react';
import { View, Text, TouchableOpacity, StatusBar, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ScreenHeader = ({ title, showBack = true, right = null, onBackPress }) => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const handleBack = () => (onBackPress ? onBackPress() : navigation.goBack());

  return (
    <View style={[styles.header, { height: insets.top + 85 }]}>
      <StatusBar backgroundColor="#3250B5" barStyle="light-content" />

      <View style={styles.row}>
        {showBack && navigation.canGoBack() && (
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </TouchableOpacity>
        )}

        <Text style={styles.title} numberOfLines={1}>{title}</Text>

        {right}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#3250B5',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  backBtn: { marginRight: 10 },
  title: {
    flex: 1,
    fontFamily: 'Poppins_500Medium',
    fontSize: 14,
    color: '#fff',
  },
});

export default ScreenHeader;