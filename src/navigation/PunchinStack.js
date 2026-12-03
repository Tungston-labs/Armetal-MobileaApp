import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import PunchinScreen from "../screens/NewVersion/PunchInScreen";
import AttendanceHistoryScreen from "../screens/NewVersion/AttendanceHistoryScreen/AttendanceHistoryScreen";
import TeamScreen from "../screens/NewVersion/TeamScreen/TeamScreen";
import WorkingDaySummary from "../screens/OldVersion/WorkingDaySummary-screen";
import PunchOutSuccessScreen from "../screens/OldVersion/punchOut-success-screen";

const Stack = createNativeStackNavigator();

export default function PunchinStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PunchinScreen" component={PunchinScreen} />
      <Stack.Screen name="WorkingDaySummary" component={WorkingDaySummary} />
      <Stack.Screen name="PunchOutSuccessScreen" component={PunchOutSuccessScreen} />
      <Stack.Screen name="AttendanceScreen" component={AttendanceHistoryScreen} />
      <Stack.Screen name="TeamScreen" component={TeamScreen} />
    </Stack.Navigator>
  );
}