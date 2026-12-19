import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Type, useTheme } from '@/theme';

import { T } from './Text';

type Props = {
  text: string;
  tail?: 'left' | 'bottom' | 'none';
  /** Characters per second for the typewriter effect. 0 disables it. */
  speed?: number;
  onTalkingChange?: (talking: boolean) => void;
  style?: StyleProp<ViewStyle>;
  size?: 'regular' | 'large';
};

/** A comic-style bubble whose text types itself out while Bunny "talks". Tap to finish instantly. */
export function SpeechBubble({ text, tail = 'left', speed = 42, onTalkingChange, style, size = 'regular' }: Props) {
  const theme = useTheme();
  const [shown, setShown] = useState(speed ? 0 : text.length);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const pop = useSharedValue(0.9);

  useEffect(() => {
    pop.value = 0.92;
    pop.value = withSpring(1, { damping: 11, stiffness: 260 });
    if (!speed) {
      setShown(text.length);
      return;
    }
    setShown(0);
    const step = Math.max(1, Math.round(speed / 30));
    timer.current = setInterval(() => {
      setShown((n) => Math.min(text.length, n + step));
    }, 1000 / 30);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, speed]);

  const typing = shown < text.length;
  useEffect(() => {
    if (!typing && timer.current) clearInterval(timer.current);
    onTalkingChange?.(typing);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typing]);

  const anim = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  const finish = () => {
    if (timer.current) clearInterval(timer.current);
    setShown(text.length);
  };
  const variant = size === 'large' ? 'title3' : 'bodyRounded';
  const border = theme.scheme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(58,45,85,0.08)';

  return (
    <Animated.View entering={FadeIn.duration(200)} style={[styles.wrap, anim, { transformOrigin: tail === 'left' ? '0% 60%' : '50% 100%' }, style]}>
      <Pressable onPress={finish} accessibilityRole="text" accessibilityLabel={text}>
        <View
          style={[
            styles.bubble,
            {
              backgroundColor: theme.bubble,
              borderColor: border,
              shadowColor: theme.shadow,
              shadowOpacity: theme.scheme === 'dark' ? 0 : 0.08,
            },
          ]}>
          <T variant={variant} style={{ opacity: 0 }} accessible={false}>
            {text}
          </T>
          <T variant={variant} style={[StyleSheet.absoluteFill, styles.typed, Type[variant]]} accessible={false}>
            {text.slice(0, shown)}
          </T>
        </View>
        {tail === 'left' && (
          <Svg width={14} height={22} viewBox="0 0 14 22" style={styles.tailLeft}>
            <Path d="M14 0 L14 22 C10 16 6 12 0 10 C6 9 10 6 14 0 Z" fill={theme.bubble} />
          </Svg>
        )}
        {tail === 'bottom' && (
          <Svg width={26} height={14} viewBox="0 0 26 14" style={styles.tailBottom}>
            <Path d="M0 0 L26 0 C20 4 16 8 14 14 C12 8 8 4 0 0 Z" fill={theme.bubble} />
          </Svg>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexShrink: 1 },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 22,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  typed: { paddingHorizontal: 16, paddingVertical: 12 },
  tailLeft: { position: 'absolute', left: -12, top: '50%', marginTop: -8 },
  tailBottom: { position: 'absolute', bottom: -12, alignSelf: 'center' },
});
