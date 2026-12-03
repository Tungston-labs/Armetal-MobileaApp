import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LeaveListScreen from '../screens/NewVersion/LeaveScreen/LeaveListScreen';
import RequestApprovedScreen from '../screens/OldVersion/RequesrApproved-screen';
import RequestPending from '../screens/OldVersion/RequestPending-screen';
import RequestRejected from '../screens/OldVersion/RequestRejected-screen';

const Stack = createNativeStackNavigator();

export default function LeaveStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="LeaveAllScreen"
        component={LeaveListScreen}
        initialParams={{ initialTab: 'All' }}
      />
      <Stack.Screen
        name="LeaveApproveScreen"
        component={LeaveListScreen}
        initialParams={{ initialTab: 'Approved' }}
      />
      <Stack.Screen
        name="LeaveRejectedScreen"
        component={LeaveListScreen}
        initialParams={{ initialTab: 'Rejected' }}
      />
      <Stack.Screen
        name="LeavePendingScreen"
        component={LeaveListScreen}
        initialParams={{ initialTab: 'Pending' }}
      />
      <Stack.Screen
        name="RequestApprovedScreen"
        component={RequestApprovedScreen}
      />
      <Stack.Screen name="RequestPending" component={RequestPending} />
      <Stack.Screen name="RequestRejected" component={RequestRejected} />
    </Stack.Navigator>
  );
}
