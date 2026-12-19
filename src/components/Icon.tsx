import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue, StyleProp, ViewStyle } from 'react-native';
import type { SFSymbol } from 'sf-symbols-typescript';

import { useTheme } from '@/theme';

type AndroidSymbol = Extract<SymbolViewProps['name'], { android?: unknown }>['android'];

/** SF Symbols on iOS, Material Symbols on Android & web — one component, native everywhere. */
export function Icon({
  ios,
  md,
  size = 20,
  color,
  weight,
  style,
  animation,
}: {
  ios: SFSymbol;
  md: NonNullable<AndroidSymbol>;
  size?: number;
  color?: ColorValue;
  weight?: 'regular' | 'medium' | 'semibold' | 'bold' | 'heavy';
  style?: StyleProp<ViewStyle>;
  animation?: SymbolViewProps['animationSpec'];
}) {
  const theme = useTheme();
  return (
    <SymbolView
      name={{ ios, android: md, web: md }}
      size={size}
      tintColor={color ?? theme.text}
      weight={weight}
      style={style}
      animationSpec={animation}
    />
  );
}
