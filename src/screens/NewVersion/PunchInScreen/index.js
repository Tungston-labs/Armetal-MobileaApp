import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import usePunchInData from './hooks/usePunchInData';
import HeaderBar from './components/HeaderBar';
import AttendanceCalendar from './components/AttendanceCalendar';
import AttendanceSummaryRow from './components/AttendanceSummaryRow';
import TodayAttendanceSheet from './components/TodayAttendanceSheet';
import QuickActionsBar from './components/QuickActionsBar';
import PunchingLoaderOverlay from './components/PunchingLoaderOverlay';
import LocationDisclosureModal from './components/LocationDisclosureModal';
import styles from './styles';

const PunchInScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const data = usePunchInData();

  useFocusEffect(
    useCallback(() => {
      StatusBar.setBarStyle('dark-content');
    }, []),
  );

  if (data.loading) {
    return (
      <SafeAreaView style={styles.loaderContainer} edges={['top']}>
        <StatusBar barStyle="dark-content" backgroundColor="#F4F5F7" />
        <ActivityIndicator size="large" color="#2D4BA8" />
        <Text style={styles.loadingText}>Loading ...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#F4F5F7" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 138 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={data.refreshing}
            onRefresh={data.onRefresh}
            colors={['#2D4BA8']}
            tintColor="#2D4BA8"
          />
        }
      >
        <View>
          <HeaderBar
            employee={data.employee}
            mediaToken={data.mediaToken}
            companyLogoUri={data.companyLogoUri}
            companyLogoSvgXml={data.companyLogoSvgXml}
            onLogoError={() => data.setCompanyLogoUri(null)}
            profileImageFailed={data.profileImageFailed}
            onProfileImageError={() => data.setProfileImageFailed(true)}
            onProfilePress={() => navigation.navigate('ProfileScreen')}
          />

          <AttendanceCalendar
            year={data.selectedMonth.year}
            month={data.selectedMonth.month}
            monthlySummary={data.calendarSummary}
            holidayLookup={data.holidayLookup}
            departmentMembers={data.departmentMembers}
            employee={data.employee}
            onPrevMonth={data.goToPreviousMonth}
            onNextMonth={data.goToNextMonth}
          />

          <AttendanceSummaryRow monthlySummary={data.monthlySummary} />
        </View>

        <View>
          <View style={styles.todayCardSection}>
            <TodayAttendanceSheet
              currentTime={data.currentTime}
              checkInTime={data.checkInTime}
              totalHours={data.totalHours}
              checkOutTime={data.checkOutTime}
              punchedIn={data.punchedIn}
              punchFeedback={data.punchFeedback}
              onPressDetails={() => navigation.navigate('AttendanceScreen')}
              onSwipeSuccess={() => {
                if (!data.punchedIn) {
                  data.setShowDisclosure(true);
                } else {
                  data.handlePunch();
                }
              }}
            />
          </View>

          <QuickActionsBar
            pendingLeaves={data.pendingLeaves}
            onNavigate={(action) => {
              const targetNav = action.isTab
                ? navigation.getParent() || navigation
                : navigation;
              targetNav.navigate(action.route, action.params || {});
            }}
          />
        </View>
      </ScrollView>

      <PunchingLoaderOverlay
        visible={data.punching}
        punchedIn={data.punchedIn}
      />

      <LocationDisclosureModal
        visible={data.showDisclosure}
        onAgree={() => {
          data.setShowDisclosure(false);
          data.handlePunch();
        }}
        onCancel={() => data.setShowDisclosure(false)}
      />
    </SafeAreaView>
  );
};

export default PunchInScreen;
