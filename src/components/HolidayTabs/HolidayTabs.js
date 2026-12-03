import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import styles from '../../screens/NewVersion/HolidayScreen/styles'; // reuse your tabs styles

const HolidayTabs = ({ active }) => {
  const navigation = useNavigation();

  return (
    <View style={styles.tabs}>
      <TouchableOpacity
        style={[styles.tab, active === 'holiday' && styles.tabActive]}
        activeOpacity={0.85}
        onPress={() => active !== 'holiday' && navigation.navigate('HolidayList')}
      >
        <Text style={[styles.tabText, active === 'holiday' && styles.tabTextActive]}>
          Public Holiday
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.tab, active === 'reminder' && styles.tabActive]}
        activeOpacity={0.85}
        onPress={() => active !== 'reminder' && navigation.navigate('ScheduleReminderScreen')}
      >
        <Text style={[styles.tabText, active === 'reminder' && styles.tabTextActive]}>
          Schedule Reminder
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default HolidayTabs;