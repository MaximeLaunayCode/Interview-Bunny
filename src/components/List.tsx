import { Children, Fragment, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import type { SFSymbol } from 'sf-symbols-typescript';

import { Radius, useTheme } from '@/theme';

import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { T } from './Text';

/** iOS "inset grouped" list section, like Settings. */
export function ListSection({ title, footer, children, style, inset = 60 }: { title?: string; footer?: string; children: ReactNode; style?: StyleProp<ViewStyle>; inset?: number }) {
  const theme = useTheme();
  const items = Children.toArray(children).filter(Boolean);
  return (
    <View style={[{ gap: 7 }, style]}>
      {title ? (
        <T variant="footnoteBold" tone="secondary" style={styles.header}>
          {title.toUpperCase()}
        </T>
      ) : null}
      <View style={[styles.group, { backgroundColor: theme.card }]}>
        {items.map((child, i) => (
          <Fragment key={i}>
            {child}
            {i < items.length - 1 ? <View style={[styles.sep, { backgroundColor: theme.separator, marginLeft: inset }]} /> : null}
          </Fragment>
        ))}
      </View>
      {footer ? (
        <T variant="footnote" tone="secondary" style={styles.header}>
          {footer}
        </T>
      ) : null}
    </View>
  );
}

export function IconBadge({ ios, md, color, emoji }: { ios?: SFSymbol; md?: string; color: string; emoji?: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: color }]}>
      {emoji ? <T style={{ fontSize: 16 }}>{emoji}</T> : ios ? <Icon ios={ios} md={md as never} size={16} color="#fff" weight="semibold" /> : null}
    </View>
  );
}

export function ListRow({
  title,
  subtitle,
  value,
  left,
  right,
  onPress,
  chevron = !!onPress,
  destructive,
}: {
  title: string;
  subtitle?: string;
  value?: string;
  left?: ReactNode;
  right?: ReactNode;
  onPress?: () => void;
  chevron?: boolean;
  destructive?: boolean;
}) {
  const theme = useTheme();
  const content = (
    <View style={styles.row}>
      {left}
      <View style={{ flex: 1, gap: 1 }}>
        <T variant="body" color={destructive ? theme.danger : undefined} numberOfLines={2}>
          {title}
        </T>
        {subtitle ? (
          <T variant="footnote" tone="secondary" numberOfLines={2}>
            {subtitle}
          </T>
        ) : null}
      </View>
      {value ? (
        <T variant="body" tone="secondary" numberOfLines={1} style={{ maxWidth: '45%' }}>
          {value}
        </T>
      ) : null}
      {right}
      {chevron ? <Icon ios="chevron.right" md="chevron_right" size={14} color={theme.textTertiary} weight="semibold" /> : null}
    </View>
  );
  if (!onPress) return content;
  return (
    <PressableScale onPress={onPress} feedback="selection" scaleTo={0.985} accessibilityRole="button" accessibilityLabel={title}>
      {content}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16 },
  group: { borderRadius: Radius.md + 2, borderCurve: 'continuous', overflow: 'hidden' },
  sep: { height: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, minHeight: 50 },
  badge: { width: 30, height: 30, borderRadius: 8, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
});
