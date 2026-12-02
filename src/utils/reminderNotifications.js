import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

export const scheduleReminderNotification = async (when, title, body) => {
  try {
    if (when <= new Date()) return;

    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') {
      const req = await Notifications.requestPermissionsAsync();
      if (req.status !== 'granted') return;
    }

    await Notifications.scheduleNotificationAsync({
      content: { title, body: body || '', sound: true },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: when,
        ...(Platform.OS === 'android' ? { channelId: 'default' } : {}),
      },
    });
  } catch (e) {
    console.error('Error scheduling notification:', e);
  }
};