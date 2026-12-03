import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ProfileScreen from "../screens/NewVersion/ProfileScreen/ProfileScreen";
import SalarySlipScreen from "../screens/NewVersion/ProfileScreen/SalarySlipScreen";
import DocumentsScreen from "../screens/NewVersion/ProfileScreen/DocumentsScreen";
import ChangePasswordScreen from "../screens/NewVersion/ProfileScreen/ChangePasswordScreen";

const Stack = createNativeStackNavigator();

export default function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileHome" component={ProfileScreen} />
      <Stack.Screen name="SalarySlipScreen" component={SalarySlipScreen} />
      <Stack.Screen name="DocumentsScreen" component={DocumentsScreen} />
      <Stack.Screen name="ChangePasswordScreen" component={ChangePasswordScreen} />
    </Stack.Navigator>
  );
}