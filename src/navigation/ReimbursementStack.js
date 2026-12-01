import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ReimbursementlistScreen from "../screens/NewVersion/ReimbursementlistScreen";
import ReimbursementFormScreen from "../screens/NewVersion/ReimbursementlistScreen/modal/ReimbursementFormScreen";

const Stack = createNativeStackNavigator();

export default function ReimbursementStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "fade",          
        animationDuration: 200,
        contentStyle: { backgroundColor: "#fff" },
      }}
    >
      <Stack.Screen
        name="ReimbursementlistScreen"
        component={ReimbursementlistScreen}
      />
      <Stack.Screen
        name="ReimbursementFormScreen"
        component={ReimbursementFormScreen}
      />
    </Stack.Navigator>
  );
}