import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { PressableScale } from './PressableScale';
import { T } from './Text';

export function SectionHeader({ title, subtitle, action, onAction }: { title: string; subtitle?: string; action?: string; onAction?: () => void }) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <T variant="title2" accessibilityRole="header">
          {title}
        </T>
        {subtitle ? (
          <T variant="subhead" tone="secondary">
            {subtitle}
          </T>
        ) : null}
      </View>
      {action ? (
        <PressableScale onPress={onAction} feedback="selection" hitSlop={10} accessibilityRole="button">
          <T variant="body" color={theme.tint}>
            {action}
          </T>
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginBottom: -8 },
});
