import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import type { SFSymbol } from 'sf-symbols-typescript';

import { useTheme } from '@/theme';

import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

const liquid = Platform.OS === 'ios' && isLiquidGlassAvailable();

/** Liquid Glass on iOS 26+, frosted material on older iOS, a soft tonal surface on Android & web. */
export function GlassSurface({ children, style, interactive, tint }: { children?: ReactNode; style?: StyleProp<ViewStyle>; interactive?: boolean; tint?: string }) {
  const theme = useTheme();
  if (liquid) {
    return (
      <GlassView style={style} isInteractive={interactive} tintColor={tint} glassEffectStyle="regular">
        {children}
      </GlassView>
    );
  }
  if (Platform.OS === 'ios') {
    return (
      <View style={[style, { overflow: 'hidden' }]}>
        <BlurView tint={theme.scheme === 'dark' ? 'systemChromeMaterialDark' : 'systemChromeMaterialLight'} intensity={90} style={StyleSheet.absoluteFill} />
        {tint ? <View style={[StyleSheet.absoluteFill, { backgroundColor: tint, opacity: 0.85 }]} /> : null}
        {children}
      </View>
    );
  }
  return (
    <View
      style={[
        style,
        {
          backgroundColor: tint ?? (theme.scheme === 'dark' ? 'rgba(44,41,54,0.92)' : 'rgba(255,255,255,0.92)'),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.separator,
        },
      ]}>
      {children}
    </View>
  );
}

export function GlassIconButton({
  ios,
  md,
  onPress,
  label,
  size = 44,
  color,
  style,
}: {
  ios: SFSymbol;
  md: string;
  onPress?: () => void;
  label: string;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  return (
    <PressableScale onPress={onPress} feedback="light" scaleTo={0.9} accessibilityRole="button" accessibilityLabel={label} hitSlop={8} style={style}>
      <GlassSurface interactive style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}>
        <Icon ios={ios} md={md as never} size={size * 0.4} color={color ?? theme.text} weight="semibold" />
      </GlassSurface>
    </PressableScale>
  );
}
