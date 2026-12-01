import React from "react";
import { useSelector } from "react-redux";
import { DarkTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, View } from "react-native";

// Import screens
import LoginScreen from "../screens/NewVersion/LoginScreen";
import PunchinScreen from "../screens/OldVersion/punch-in-screen";
import AttendanceScreen from "../screens/OldVersion/Attendance-screen";
import PunchOutSuccessScreen from "../screens/OldVersion/punchOut-success-screen";
import DepartmentScreen from "../screens/OldVersion/department-screen";
import CalendarScreen from "../screens/OldVersion/calendar-screen";
import LeaveAllScreen from "../screens/OldVersion/LeaveAll-screen";
import LeaveApproveScreen from "../screens/OldVersion/LeaveApprove-screen";
import LeaveRejectedScreen from "../screens/OldVersion/LeaveRejected-screen";
import LeavePendingScreen from "../screens/OldVersion/LeavePending-screen";
import LeaveRequestFormScreen from "../screens/OldVersion/LeaveRequestForm-screen";
import RequestApprovedScreen from "../screens/OldVersion/RequesrApproved-screen";
import LeaveHeader from "../screens/OldVersion/LeaveHeader-screen";
import RequestPending from "../screens/OldVersion/RequestPending-screen";
import RequestRejected from "../screens/OldVersion/RequestRejected-screen";
import TaskUpdateScreen from "../screens/OldVersion/TaskUpdate-screen";
import ProfileScreen from "../screens/OldVersion/Profile-screen";
import SalarySlipScreen from "../screens/OldVersion/SalarySlip-screen";
import DocumentsScreen from "../screens/OldVersion/Document-screen";
import ForgotPasswordScreen from "../screens/NewVersion/LoginScreen/ForgotPasswordScreen";
import VerificationScreen from "../screens/NewVersion/LoginScreen//OtpScreen";
import SetNewPasswordScreen from "../screens/NewVersion/LoginScreen/SetNewPasswordScreen";
import CreateNewPasswordScreen from "../screens/OldVersion/CreateNewPassword-screen";
import TaskModal from "../screens/OldVersion/TaskModal";
import FullImageViewer from "../screens/OldVersion/Document-screen/FullImageViewer";
import WorkingDaySummary from "../screens/OldVersion/WorkingDaySummary-screen";
import ReimbursementScreen from "../screens/OldVersion/Reimbursement-screen";
import ReimbursementlistScreen from "../screens/OldVersion/reimbursements-list-screen";
import ReimbursementForm from "../screens/OldVersion/ReimbursementForm-screen";
import AuthLoadingScreen from "../screens/OldVersion/AuthLoadingScreen";
import BottomTabs from "./BottomTabs";
import LeaveStack from "./LeaveStack"; 
const Stack = createNativeStackNavigator();
const APP_BACKGROUND = "#151D34";
const bottomNavScreenOptions = { animation: "none" };

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: APP_BACKGROUND,
    card: APP_BACKGROUND,
  },
};

export default function Navigation() {
  const { accessToken, loading } = useSelector((state) => state.auth);
const noAnimation = { animation: 'none' };
  // Show splash/loading while restoring session
  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: APP_BACKGROUND,
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: APP_BACKGROUND },
        }}
      >
        {accessToken ? (
          // Authenticated screens
          <>
            <Stack.Screen
              name="BottomTabs"
              component={BottomTabs}
            />

            <Stack.Screen name="AttendanceScreen" component={AttendanceScreen} />
            <Stack.Screen
              name="PunchOutSuccessScreen"
              component={PunchOutSuccessScreen}
            />
             <Stack.Screen
        name="LeaveRequestFormScreen"
        component={LeaveRequestFormScreen}
      />
            <Stack.Screen name="LeaveStack" component={LeaveStack} /> 
            <Stack.Screen name="DepartmentScreen" component={DepartmentScreen} />
            <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
            <Stack.Screen name="SalarySlipScreen" component={SalarySlipScreen} />
            <Stack.Screen name="DocumentsScreen" component={DocumentsScreen} />
            <Stack.Screen name="TaskModal" component={TaskModal} />
            <Stack.Screen name="FullImageViewer" component={FullImageViewer} />
            <Stack.Screen
              name="CreateNewPasswordScreen"
              component={CreateNewPasswordScreen}
            />
          </>
        ) : (
          // Unauthenticated screens
     <>
  <Stack.Screen name="LoginScreen" component={LoginScreen} />
  <Stack.Screen
    name="ForgotPasswordScreen"
    component={ForgotPasswordScreen}
    options={noAnimation}
  />
  <Stack.Screen
    name="VerificationScreen"
    component={VerificationScreen}
    options={noAnimation}
  />
  <Stack.Screen
    name="SetNewPasswordScreen"
    component={SetNewPasswordScreen}
    options={noAnimation}
  />
</>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
