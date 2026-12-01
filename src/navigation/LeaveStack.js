import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LeaveAllScreen from "../screens/OldVersion/LeaveAll-screen";
import LeaveApproveScreen from "../screens/OldVersion/LeaveApprove-screen";
import LeaveRejectedScreen from "../screens/OldVersion/LeaveRejected-screen";
import LeavePendingScreen from "../screens/OldVersion/LeavePending-screen";
import RequestApprovedScreen from "../screens/OldVersion/RequesrApproved-screen";
import RequestPending from "../screens/OldVersion/RequestPending-screen";
import RequestRejected from "../screens/OldVersion/RequestRejected-screen";

const Stack = createNativeStackNavigator();

export default function LeaveStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="LeaveAllScreen" component={LeaveAllScreen} />
      <Stack.Screen name="LeaveApproveScreen" component={LeaveApproveScreen} />
      <Stack.Screen name="LeaveRejectedScreen" component={LeaveRejectedScreen} />
      <Stack.Screen name="LeavePendingScreen" component={LeavePendingScreen} />
     
      <Stack.Screen
        name="RequestApprovedScreen"
        component={RequestApprovedScreen}
      />
      <Stack.Screen name="RequestPending" component={RequestPending} />
      <Stack.Screen name="RequestRejected" component={RequestRejected} />
    </Stack.Navigator>
  );
}