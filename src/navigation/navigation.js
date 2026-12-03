import React from "react";
import { useSelector } from "react-redux";
import { DarkTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, View } from "react-native";

// Import screens
import LoginScreen from "../screens/NewVersion/LoginScreen";
import PunchinScreen from "../screens/OldVersion/punch-in-screen";
import AttendanceHistoryScreen from "../screens/NewVersion/AttendanceHistoryScreen/AttendanceHistoryScreen";
import PunchOutSuccessScreen from "../screens/OldVersion/punchOut-success-screen";
import DepartmentScreen from "../screens/OldVersion/department-screen";
import LeaveRequestFormScreen from "../screens/NewVersion/LeaveScreen/LeaveRequestFormScreen";
import ProfileStack from "./ProfileStack";
// import ProfileScreen from "../screens/NewVersion/ProfileScreen/ProfileScreen";
// import SalarySlipScreen from "../screens/NewVersion/ProfileScreen/SalarySlipScreen";
// import DocumentsScreen from "../screens/NewVersion/ProfileScreen/DocumentsScreen";
import ForgotPasswordScreen from "../screens/NewVersion/LoginScreen/ForgotPasswordScreen";
import VerificationScreen from "../screens/NewVersion/LoginScreen//OtpScreen";
import SetNewPasswordScreen from "../screens/NewVersion/LoginScreen/SetNewPasswordScreen";
// import CreateNewPasswordScreen from "../screens/NewVersion/ProfileScreen/ChangePasswordScreen";
import TaskModal from "../screens/OldVersion/TaskModal";
import FullImageViewer from "../screens/OldVersion/Document-screen/FullImageViewer";
import WorkingDaySummary from "../screens/OldVersion/WorkingDaySummary-screen";
import AuthLoadingScreen from "../screens/OldVersion/AuthLoadingScreen";
import BottomTabs from "./BottomTabs";
import LeaveStack from "./LeaveStack";
import TeamScreen from "../screens/NewVersion/TeamScreen/TeamScreen";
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

            <Stack.Screen name="AttendanceHistoryScreen" component={AttendanceHistoryScreen} />
            <Stack.Screen name="TeamScreen" component={TeamScreen} />
            <Stack.Screen
              name="PunchOutSuccessScreen"
              component={PunchOutSuccessScreen}
            />
            <Stack.Screen
              name="LeaveRequestFormScreen"
              component={LeaveRequestFormScreen}
            />
            <Stack.Screen name="LeaveStack" component={LeaveStack} />
            {/* <Stack.Screen name="DepartmentScreen" component={DepartmentScreen} /> */}
            {/* <Stack.Screen name="ProfileScreen" component={ProfileScreen} /> */}
            {/* <Stack.Screen name="SalarySlipScreen" component={SalarySlipScreen} /> */}
            {/* <Stack.Screen name="DocumentsScreen" component={DocumentsScreen} /> */}
            <Stack.Screen name="TaskModal" component={TaskModal} />
            <Stack.Screen name="FullImageViewer" component={FullImageViewer} />
            {/* <Stack.Screen
              name="CreateNewPasswordScreen"
              component={CreateNewPasswordScreen}
            /> */}

            <Stack.Screen name="ProfileScreen" component={ProfileStack} />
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
