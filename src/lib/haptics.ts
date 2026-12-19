import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { getApp } from '@/store/app';

const enabled = () => Platform.OS !== 'web' && getApp().settings.haptics;
const safe = (fn: () => Promise<void>) => {
  if (!enabled()) return;
  fn().catch(() => {});
};

/** Thin wrapper so every tap in the app feels consistent, and respects the user's setting. */
export const haptic = {
  selection: () => safe(() => Haptics.selectionAsync()),
  light: () => safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  soft: () => safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)),
  medium: () => safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  rigid: () => safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid)),
  success: () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  warning: () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  error: () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};
