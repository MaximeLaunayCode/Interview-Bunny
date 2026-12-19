import { Stack } from 'expo-router';

import { useTheme } from '@/theme';

export default function TabStack() {
  const theme = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerLargeTitleShadowVisible: false,
        headerTintColor: theme.tint,
        headerTitleStyle: { color: theme.text },
        headerLargeStyle: { backgroundColor: theme.background },
        headerStyle: { backgroundColor: theme.background },
        contentStyle: { backgroundColor: theme.background },
        headerBackButtonDisplayMode: 'minimal',
      }}
    />
  );
}
