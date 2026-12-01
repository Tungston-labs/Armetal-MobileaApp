import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import PunchinStack from "./PunchinStack";
import CalendarScreen from "../screens/OldVersion/calendar-screen";
import LeaveStack from "./LeaveStack";
import TaskUpdateScreen from "../screens/OldVersion/TaskUpdate-screen";
import ReimbursementStack from "./ReimbursementStack";
import CustomTabBar from "./CustomTabBar";

const Tab = createBottomTabNavigator();

export default function BottomTabs() {
  const rootNavigation = useNavigation(); // root stack (has TaskModal)

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => (
        <CustomTabBar
          {...props}
          onPlusPress={(activeTab) => {
            if (activeTab === "ReimbursementStack") {
              // use the TAB navigator's navigation, not the root one
              props.navigation.navigate("ReimbursementStack", {
                screen: "ReimbursementFormScreen",
              });
            } else {
              rootNavigation.navigate("TaskModal");
            }
          }}
        />
      )}
    >
      <Tab.Screen name="PunchinStack" component={PunchinStack} />
      <Tab.Screen name="CalendarScreen" component={CalendarScreen} />
      <Tab.Screen name="LeaveStack" component={LeaveStack} />
      <Tab.Screen name="TaskUpdateScreen" component={TaskUpdateScreen} />
      <Tab.Screen name="ReimbursementStack" component={ReimbursementStack} />
    </Tab.Navigator>
  );
}