import { useEffect } from 'react';
import { ActionSheetIOS, BackHandler, Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { SFSymbol } from 'sf-symbols-typescript';
import { create } from 'zustand';

import { haptic } from '@/lib/haptics';
import { Radius, useTheme } from '@/theme';

import { Icon } from './Icon';
import { T } from './Text';

export type SheetAction = { title: string; ios?: SFSymbol; md?: string; onPress: () => void; destructive?: boolean; checked?: boolean };
type SheetState = { open: boolean; title?: string; actions: SheetAction[]; cancel: string; show: (o: { title?: string; actions: SheetAction[]; cancel?: string }) => void; hide: () => void };

const useSheet = create<SheetState>((set) => ({
  open: false,
  actions: [],
  cancel: 'Cancel',
  show: ({ title, actions, cancel }) => set({ open: true, title, actions, cancel: cancel ?? 'Cancel' }),
  hide: () => set({ open: false }),
}));

/** Long-press menus: the native action sheet on iOS, a Material-style bottom sheet on Android & web. */
export function showActionSheet(o: { title?: string; actions: SheetAction[]; cancel?: string }) {
  haptic.medium();
  if (Platform.OS === 'ios') {
    const destructiveButtonIndex = o.actions.map((a, i) => (a.destructive ? i : -1)).filter((i) => i >= 0);
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title: o.title,
        options: [...o.actions.map((a) => (a.checked ? `✓ ${a.title}` : a.title)), o.cancel ?? 'Cancel'],
        cancelButtonIndex: o.actions.length,
        destructiveButtonIndex,
      },
      (i) => {
        if (i < o.actions.length) o.actions[i].onPress();
      },
    );
    return;
  }
  useSheet.getState().show(o);
}

export function ActionSheetHost() {
  const { open, title, actions, cancel, hide } = useSheet();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  useEffect(() => {
    if (!open || Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      hide();
      return true;
    });
    return () => sub.remove();
  }, [open, hide]);
  if (!open) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(160)} style={[StyleSheet.absoluteFill, styles.backdrop]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={hide} accessibilityLabel={cancel} />
      </Animated.View>
      <Animated.View
        entering={SlideInDown.springify().damping(22).stiffness(220)}
        exiting={SlideOutDown.duration(180)}
        style={[styles.sheet, { backgroundColor: theme.cardElevated, paddingBottom: insets.bottom + 10 }]}>
        <View style={[styles.grabber, { backgroundColor: theme.fillStrong }]} />
        {title ? (
          <T variant="footnoteBold" tone="secondary" center numberOfLines={2} style={{ paddingHorizontal: 24, paddingBottom: 8 }}>
            {title}
          </T>
        ) : null}
        {actions.map((a) => (
          <Pressable
            key={a.title}
            onPress={() => {
              hide();
              haptic.selection();
              setTimeout(a.onPress, 120);
            }}
            android_ripple={{ color: theme.fill }}
            style={({ pressed }) => [styles.item, pressed && Platform.OS === 'web' && { backgroundColor: theme.fill }]}
            accessibilityRole="button">
            {a.checked ? (
              <Icon ios="checkmark" md="check" size={22} color={theme.tint} />
            ) : a.ios ? (
              <Icon ios={a.ios} md={a.md as never} size={22} color={a.destructive ? theme.danger : theme.text} />
            ) : (
              <View style={{ width: 22 }} />
            )}
            <T variant="body" color={a.destructive ? theme.danger : undefined}>
              {a.title}
            </T>
          </Pressable>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: 'rgba(10,6,20,0.38)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, paddingTop: 8 },
  grabber: { width: 36, height: 5, borderRadius: 3, alignSelf: 'center', marginBottom: 12 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingHorizontal: 24, paddingVertical: 15 },
});
