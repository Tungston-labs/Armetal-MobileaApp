import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import styles from './QuickActionsBar.styles';

const buildActions = (pendingLeaves) => [
  {
    key: 'leave-status',
    label: 'Leave Status',
    icon: 'calendar-clear-outline',
    bg: '#E2EFE6',
    iconColor: '#1E8E3E',
    textColor: '#1E7E3E',
    badge: pendingLeaves > 0 ? pendingLeaves : null,
    isTab: true,
    route: 'LeaveStack',
    params: { screen: 'LeaveAllScreen' },
  },
  {
    key: 'task-update',
    label: 'Task Update',
    icon: 'list-outline',
    bg: '#EAEFF7',
    iconColor: '#2D4BA8',
    textColor: '#1F2937',
    isTab: true,
    route: 'TaskUpdateScreen',
  },
  {
    key: 'attendance',
    label: 'Attendance',
    icon: 'receipt-outline',
    bg: '#EFE7FA',
    iconColor: '#7E22CE',
    textColor: '#1F2937',
    route: 'AttendanceScreen',
  },
  {
    key: 'set-reminder',
    label: 'Set Reminder',
    icon: 'alarm-outline',
    bg: '#FAEBE3',
    iconColor: '#EA580C',
    textColor: '#1F2937',
    isTab: true,
    route: 'CalendarScreen',
    params: { screen: 'ScheduleReminderScreen' },
  },
  {
    key: 'salary-slip',
    label: 'Salary Slip',
    icon: 'document-text-outline',
    bg: '#E2F0FA',
    iconColor: '#0284C7',
    textColor: '#1F2937',
    route: 'ProfileScreen',
    params: { screen: 'SalarySlipScreen' },
  },
  {
    key: 'documents',
    label: 'Documents',
    icon: 'folder-open-outline',
    bg: '#FBF1DB',
    iconColor: '#D97706',
    textColor: '#1F2937',
    route: 'ProfileScreen',
    params: { screen: 'DocumentsScreen' },
  },
  {
    key: 'team',
    label: 'Team',
    icon: 'people-outline',
    bg: '#E6EAFA',
    iconColor: '#4338CA',
    textColor: '#1F2937',
    route: 'DepartmentScreen',
  },
];

const QuickActionsBar = ({ pendingLeaves, onNavigate }) => {
  const actions = buildActions(pendingLeaves);

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {actions.map((item) => (
          <TouchableOpacity
            key={item.key}
            activeOpacity={0.8}
            onPress={() => onNavigate(item)}
            style={[styles.pill, { backgroundColor: item.bg }]}
          >
            <Ionicons
              name={item.icon}
              size={16}
              color={item.iconColor}
              style={styles.icon}
            />
            <Text style={[styles.label, { color: item.textColor }]}>
              {item.label}
            </Text>
            {item.badge ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.badge}</Text>
              </View>
            ) : null}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

export default QuickActionsBar;
