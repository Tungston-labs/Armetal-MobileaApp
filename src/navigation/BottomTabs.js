import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import PunchinStack from "./PunchinStack";
import LeaveStack from "./LeaveStack";
import TaskSection from "../screens/NewVersion/DailyTask/TaskSection";
import ReimbursementStack from "./ReimbursementStack";
import CustomTabBar from "./CustomTabBar";
import CalendarStack from "./CalendarStack";
import ProfileStack from "./ProfileStack";

const Tab = createBottomTabNavigator();

export default function BottomTabs() {
  const rootNavigation = useNavigation();

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false,}}
      tabBar={(props) => (
        <CustomTabBar
          {...props}
  onPlusPress={(activeTab) => {
  if (activeTab === "ReimbursementStack") {
    props.navigation.navigate("ReimbursementStack", { screen: "ReimbursementFormScreen" });
  } else if (activeTab === "CalendarScreen") {
    props.navigation.navigate("CalendarScreen", {
      screen: "ScheduleReminderScreen",
      params: { openModal: Date.now() },
    });
  } else if (activeTab === "TaskUpdateScreen") {
    props.navigation.navigate("TaskUpdateScreen", { openModal: Date.now() });
  } else {
    rootNavigation.navigate("LeaveRequestFormScreen");
  }
}}
        />
      )}
    >
      <Tab.Screen name="PunchinStack" component={PunchinStack} />
      <Tab.Screen name="CalendarScreen" component={CalendarStack} />
      <Tab.Screen name="LeaveStack" component={LeaveStack} />
      <Tab.Screen name="TaskUpdateScreen" component={TaskSection} />
      <Tab.Screen name="ReimbursementStack" component={ReimbursementStack} />
      <Tab.Screen name="YourProfileTabName" component={ProfileStack} />
    </Tab.Navigator>
  );
}