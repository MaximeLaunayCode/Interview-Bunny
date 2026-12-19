import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useAnimatedReaction, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { useTheme } from '@/theme';

import { T } from './Text';

const ACircle = Animated.createAnimatedComponent(Circle);

export function ScoreRing({
  value,
  size = 120,
  stroke = 12,
  colors = ['#FFB800', '#FF7A1A'],
  label,
  animate = true,
  suffix = '',
  labelColor,
  trackColor,
}: {
  value: number;
  size?: number;
  stroke?: number;
  colors?: [string, string];
  label?: string;
  animate?: boolean;
  suffix?: string;
  labelColor?: string;
  trackColor?: string;
}) {
  const theme = useTheme();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = useSharedValue(animate ? 0 : value);
  const [shown, setShown] = useState(animate ? 0 : value);
  useEffect(() => {
    p.value = withTiming(value, { duration: 1100, easing: Easing.out(Easing.cubic) });
  }, [value, p]);
  useAnimatedReaction(
    () => Math.round(p.value),
    (v, prev) => {
      if (v !== prev) scheduleOnRN(setShown, v);
    },
  );
  const props = useAnimatedProps(() => ({ strokeDashoffset: c * (1 - Math.max(0, Math.min(100, p.value)) / 100) }));
  const id = `g${size}${stroke}`;
  return (
    <View style={{ width: size, height: size }} accessible accessibilityLabel={`${value}${suffix}`}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors[0]} />
            <Stop offset="1" stopColor={colors[1]} />
          </LinearGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={trackColor ?? theme.fill} strokeWidth={stroke} fill="none" />
        <ACircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={`url(#${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${c} ${c}`}
          animatedProps={props}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <T variant="number" color={labelColor} style={{ fontSize: size * 0.3, lineHeight: size * 0.34 }}>
          {shown}
          {suffix ? <T variant="number" tone="secondary" color={labelColor} style={{ fontSize: size * 0.14, opacity: 0.8 }}>{suffix}</T> : null}
        </T>
        {label ? (
          <T variant="caption" tone="secondary" color={labelColor} style={{ marginTop: -2 }}>
            {label}
          </T>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ center: { alignItems: 'center', justifyContent: 'center' } });
