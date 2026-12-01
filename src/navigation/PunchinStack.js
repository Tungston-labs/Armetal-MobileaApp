import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import PunchinScreen from "../screens/OldVersion/punch-in-screen";
import AttendanceScreen from "../screens/OldVersion/Attendance-screen";
import WorkingDaySummary from "../screens/OldVersion/WorkingDaySummary-screen";
import PunchOutSuccessScreen from "../screens/OldVersion/punchOut-success-screen";
import DepartmentScreen from "../screens/OldVersion/department-screen";

const Stack = createNativeStackNavigator();

export default function PunchinStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="PunchinScreen"
        component={PunchinScreen}
      />
     
      <Stack.Screen
        name="WorkingDaySummary"
        component={WorkingDaySummary}
      />
      <Stack.Screen
        name="PunchOutSuccessScreen"
        component={PunchOutSuccessScreen}
      />
     
    </Stack.Navigator>
  );
}