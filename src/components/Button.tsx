import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import type { SFSymbol } from 'sf-symbols-typescript';

import { Brand, Radius, useTheme } from '@/theme';

import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { T } from './Text';

type Props = {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'tinted' | 'plain' | 'accent' | 'dark';
  size?: 'large' | 'medium' | 'small';
  icon?: { ios: SFSymbol; md: string };
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  full?: boolean;
  accessibilityHint?: string;
};

export function Button({ title, onPress, variant = 'primary', size = 'large', icon, disabled, loading, style, full = true, accessibilityHint }: Props) {
  const theme = useTheme();
  const bg = {
    primary: theme.tint,
    accent: theme.accent,
    secondary: theme.fill,
    tinted: theme.tintSoft,
    plain: 'transparent',
    dark: theme.scheme === 'dark' ? '#FFFFFF' : Brand.ink,
  }[variant];
  const fg = {
    primary: '#FFFFFF',
    accent: '#FFFFFF',
    secondary: theme.text,
    tinted: theme.tint,
    plain: theme.tint,
    dark: theme.scheme === 'dark' ? Brand.ink : '#FFFFFF',
  }[variant];
  const height = size === 'large' ? 56 : size === 'medium' ? 46 : 36;
  const shadow = variant === 'primary' || variant === 'accent' ? styles.glow : null;
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled || loading}
      feedback={variant === 'plain' ? 'selection' : 'light'}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      style={[
        styles.base,
        { backgroundColor: bg, height, paddingHorizontal: size === 'small' ? 14 : 22 },
        full && { alignSelf: 'stretch' },
        shadow && { ...shadow, shadowColor: variant === 'accent' ? theme.accent : theme.tint },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {icon && <Icon ios={icon.ios} md={icon.md as never} size={size === 'small' ? 15 : 18} color={fg} weight="semibold" />}
          <T variant={size === 'small' ? 'subheadBold' : 'headlineRounded'} color={fg} numberOfLines={1}>
            {title}
          </T>
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center', borderCurve: 'continuous' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  glow: { shadowOpacity: 0.32, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
});
