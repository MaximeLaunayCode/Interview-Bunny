import { Platform } from 'react-native';

import { stringsFor } from '@/i18n';
import type { Lang } from '@/content/types';
import { parseDay } from './dates';

/** Local reminders only: no server, no tracking. Everything is scheduled on the device. */
async function load() {
  if (Platform.OS === 'web') return null;
  try {
    return await import('expo-notifications');
  } catch {
    return null;
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  const N = await load();
  if (!N) return false;
  try {
    const current = await N.getPermissionsAsync();
    if (current.granted) return true;
    const res = await N.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
    return res.granted;
  } catch {
    return false;
  }
}

export async function scheduleReminders({ hour, interviewDate, lang }: { hour: number; interviewDate: string | null; lang: Lang }) {
  const N = await load();
  if (!N) return;
  const t = stringsFor(lang).notifications;
  try {
    await N.cancelAllScheduledNotificationsAsync();
    if (Platform.OS === 'android') {
      await N.setNotificationChannelAsync('reminders', { name: 'Reminders', importance: N.AndroidImportance.DEFAULT });
    }
    await N.scheduleNotificationAsync({
      content: { title: t.dailyTitle, body: t.dailyBody },
      trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour, minute: 0, channelId: 'reminders' },
    });
    if (interviewDate) {
      const eve = parseDay(interviewDate);
      eve.setDate(eve.getDate() - 1);
      eve.setHours(19, 0, 0, 0);
      if (eve.getTime() > Date.now()) {
        await N.scheduleNotificationAsync({
          content: { title: t.eveTitle, body: t.eveBody },
          trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: eve, channelId: 'reminders' },
        });
      }
    }
  } catch {
    // Reminders are a nice-to-have; never block the experience if scheduling fails.
  }
}

export async function cancelReminders() {
  const N = await load();
  try {
    await N?.cancelAllScheduledNotificationsAsync();
  } catch {}
}
