import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ReimbursementlistScreen from "../screens/NewVersion/ReimbursementlistScreen";
import ReimbursementFormScreen from "../screens/NewVersion/ReimbursementlistScreen/modal/ReimbursementFormScreen";

const Stack = createNativeStackNavigator();
const APP_BACKGROUND = "#151D34";

export default function ReimbursementStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "none", // switches like a tab, no slide
        contentStyle: { backgroundColor: APP_BACKGROUND },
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