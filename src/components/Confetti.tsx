import { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

const COLORS = ['#FF7A1A', '#5B5FEF', '#FFB800', '#2FBF71', '#FF5C8A', '#3DA9FC'];

function Piece({ i, w, h }: { i: number; w: number; h: number }) {
  const cfg = useMemo(() => {
    const r = (n: number) => ((Math.sin(i * 999 + n * 77) + 1) / 2);
    return {
      x: r(1) * w,
      drift: (r(2) - 0.5) * 160,
      delay: r(3) * 400,
      dur: 1800 + r(4) * 1400,
      rot: (r(5) - 0.5) * 900,
      size: 7 + r(6) * 7,
      color: COLORS[i % COLORS.length],
      round: r(7) > 0.6,
    };
  }, [i, w]);
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(cfg.delay, withTiming(1, { duration: cfg.dur, easing: Easing.out(Easing.quad) }));
  }, [cfg, t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value < 0.85 ? 1 : (1 - t.value) / 0.15,
    transform: [
      { translateX: cfg.x + cfg.drift * t.value },
      { translateY: -40 + (h * 0.9) * t.value },
      { rotate: `${cfg.rot * t.value}deg` },
      { rotateX: `${cfg.rot * 0.6 * t.value}deg` },
    ],
  }));
  return (
    <Animated.View
      style={[
        styles.piece,
        { width: cfg.size, height: cfg.round ? cfg.size : cfg.size * 0.45, borderRadius: cfg.round ? cfg.size : 2, backgroundColor: cfg.color },
        style,
      ]}
    />
  );
}

/** A short, joyful confetti burst. Mount it to fire; remount (new key) to fire again. */
export function Confetti({ count = 70 }: { count?: number }) {
  const { width, height } = useWindowDimensions();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: count }, (_, i) => (
        <Piece key={i} i={i} w={width} h={height} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ piece: { position: 'absolute', top: 0, left: 0 } });
