import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { forwardRef } from 'react';
import { type HostInstance, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import { useT } from '@/i18n';
import { useTheme } from '@/theme';

/**
 * Web preview only: native tabs (UITabBar / Material bottom navigation) can't render in a browser,
 * so the web build gets a floating, iOS 26-style glass tab bar instead.
 */
export default function WebTabsLayout() {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  return (
    <Tabs style={{ flex: 1, backgroundColor: theme.background }}>
      <TabSlot />
      <TabList
        style={StyleSheet.flatten([
          styles.bar,
          {
            bottom: Math.max(insets.bottom - 6, 10),
            backgroundColor: theme.scheme === 'dark' ? 'rgba(40,37,50,0.78)' : 'rgba(255,255,255,0.78)',
            borderColor: theme.separator,
            backdropFilter: 'blur(24px) saturate(180%)',
          } as object,
        ])}>
        <TabTrigger name="today" href="/today" asChild>
          <TabButton label={t.tabs.today} ios="sun.max.fill" md="wb_sunny" />
        </TabTrigger>
        <TabTrigger name="practice" href="/practice" asChild>
          <TabButton label={t.tabs.practice} ios="bubble.left.and.bubble.right.fill" md="forum" />
        </TabTrigger>
        <TabTrigger name="playbook" href="/playbook" asChild>
          <TabButton label={t.tabs.playbook} ios="book.fill" md="menu_book" />
        </TabTrigger>
        <TabTrigger name="me" href="/me" asChild>
          <TabButton label={t.tabs.me} ios="person.crop.circle.fill" md="account_circle" />
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

const TabButton = forwardRef<HostInstance, TabTriggerSlotProps & { label: string; ios: string; md: string }>(function TabButton({ isFocused, label, ios, md, ...props }, ref) {
  const theme = useTheme();
  const color = isFocused ? theme.tint : theme.textSecondary;
  return (
    <Pressable ref={ref} {...props} style={StyleSheet.flatten([styles.tab, isFocused && { backgroundColor: theme.fill }])} accessibilityRole="tab" accessibilityState={{ selected: isFocused }}>
      <Icon ios={ios as never} md={md as never} size={22} color={color} />
      <T variant="caption" color={color} style={{ fontWeight: '700' }}>
        {label}
      </T>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    borderRadius: 999,
    padding: 5,
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 1, paddingVertical: 7, borderRadius: 999 },
});
