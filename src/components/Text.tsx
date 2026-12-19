import { Text as RNText, type TextProps } from 'react-native';

import { Type, type TypeVariant, useTheme } from '@/theme';

type Tone = 'primary' | 'secondary' | 'tertiary' | 'tint' | 'accent' | 'success' | 'danger' | 'onTint' | 'inherit';

export type TProps = TextProps & { variant?: TypeVariant; tone?: Tone; center?: boolean; color?: string };

export function T({ variant = 'body', tone = 'primary', center, color, style, ...rest }: TProps) {
  const theme = useTheme();
  const c =
    color ??
    {
      primary: theme.text,
      secondary: theme.textSecondary,
      tertiary: theme.textTertiary,
      tint: theme.tint,
      accent: theme.accent,
      success: theme.success,
      danger: theme.danger,
      onTint: theme.onTint,
      inherit: undefined,
    }[tone];
  return <RNText {...rest} style={[Type[variant], c ? { color: c } : null, center && { textAlign: 'center' }, style]} />;
}
