import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import ScreenHeader from '@/src/components/ScreenHeader/ScreenHeader';
import styles from './LeaveHeaderTabs.styles';

const TABS = ['All', 'Approved', 'Rejected', 'Pending'];

const LeaveHeaderTabs = ({
  activeTab,
  onSelectTab,
  pendingLeaveCount = 0,
  leaveTakenCount = 0,
}) => (
  <ScreenHeader title="Leave Request" showBack={false} flushBottom>
    <View style={styles.statsRow}>
      <View style={styles.statItem}>
        <Text style={styles.statLabel}>Pending leave</Text>
        <Text style={styles.statValue}>{pendingLeaveCount}</Text>
      </View>

      <View style={styles.statItem}>
        <Text style={styles.statLabel}>Leave taken</Text>
        <Text style={styles.statValue}>{leaveTakenCount}</Text>
      </View>
    </View>

    <View style={styles.tabsRow}>
      {TABS.map((tab) => {
        const isActive = activeTab === tab;
        return (
          <TouchableOpacity
            key={tab}
            activeOpacity={0.8}
            onPress={() => onSelectTab(tab)}
            style={[styles.tabButton, isActive && styles.tabButtonActive]}
          >
            <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
              {tab}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  </ScreenHeader>
);

export default LeaveHeaderTabs;
