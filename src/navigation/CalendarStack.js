import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HolidayScreen from '../screens/NewVersion/HolidayScreen/HolidayScreen';
import ScheduleReminderScreen from '../screens/NewVersion/HolidayScreen/Schedule Screen /ScheduleReminder';

const Stack = createNativeStackNavigator();

export default function CalendarStack() {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false, animation: 'none' }} // no slide, so it feels like a tab switch
    >
      <Stack.Screen name="HolidayList" component={HolidayScreen} />
      <Stack.Screen name="ScheduleReminderScreen" component={ScheduleReminderScreen} />
    </Stack.Navigator>
  );
}