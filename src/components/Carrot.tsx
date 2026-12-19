import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { G, Path } from 'react-native-svg';

import { haptic } from '@/lib/haptics';

export function Carrot({ size = 24, filled = true }: { size?: number; filled?: boolean }) {
  const body = filled ? '#FF7A1A' : 'rgba(150,140,180,0.25)';
  const leaf = filled ? '#2FBF71' : 'rgba(150,140,180,0.3)';
  const line = filled ? '#E2600A' : 'rgba(150,140,180,0.25)';
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <G>
        <Path d="M17 8 C14 4 15 1 15 1 C18 2 19 5 18.5 7.5 Z" fill={leaf} />
        <Path d="M19 8.5 C20 4 24 3 26 3 C25.5 6 23 8.5 20 9.5 Z" fill={leaf} />
        <Path d="M20 10 C24 8 28 9 29 10.5 C26 12.5 23 12 21 11.5 Z" fill={leaf} />
        <Path d="M21 11 C23 13 22.5 16 20 19 L8 30 C6.5 31.4 4.3 29.6 5.4 27.8 L14 13 C16 10 19 9.5 21 11 Z" fill={body} />
        <Path d="M12 17.5 L15 19 M9.6 21.8 L12.4 23 M15.6 14.3 L17.8 15.8" stroke={line} strokeWidth={1.6} strokeLinecap="round" />
      </G>
    </Svg>
  );
}

function PopCarrot({ index, filled, size, animate }: { index: number; filled: boolean; size: number; animate: boolean }) {
  const s = useSharedValue(animate ? 0 : 1);
  const r = useSharedValue(0);
  useEffect(() => {
    if (!animate) return;
    const delay = 250 + index * 170;
    s.value = withDelay(delay, withSequence(withTiming(1.35, { duration: 160 }), withSpring(1, { damping: 8, stiffness: 240 })));
    r.value = withDelay(delay, withSequence(withTiming(-18, { duration: 140 }), withSpring(0, { damping: 6 })));
    if (filled) {
      const t = setTimeout(() => haptic.light(), delay);
      return () => clearTimeout(t);
    }
  }, [animate, filled, index, r, s]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.value }, { rotate: `${r.value}deg` }] }));
  return (
    <Animated.View style={style}>
      <Carrot size={size} filled={filled} />
    </Animated.View>
  );
}

export function CarrotRating({ value, size = 28, animate = false, gap = 4 }: { value: number; size?: number; animate?: boolean; gap?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap }} accessible accessibilityLabel={`${value}/5`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <PopCarrot key={i} index={i} filled={i < value} size={size} animate={animate} />
      ))}
    </View>
  );
}
