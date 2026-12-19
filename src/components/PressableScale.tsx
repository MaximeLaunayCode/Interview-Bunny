import { forwardRef } from 'react';
import { type HostInstance, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { haptic } from '@/lib/haptics';

const APressable = Animated.createAnimatedComponent(Pressable);

export type PressableScaleProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
  feedback?: 'light' | 'selection' | 'soft' | 'medium' | 'none';
  dimWhenDisabled?: boolean;
};

/** The press feel of App Store cards: a quick, springy shrink with a soft haptic tick. */
export const PressableScale = forwardRef<HostInstance, PressableScaleProps>(function PressableScale(
  { style, scaleTo = 0.97, feedback = 'none', onPressIn, onPressOut, onPress, disabled, dimWhenDisabled = true, ...rest },
  ref,
) {
  const s = useSharedValue(1);
  const o = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }], opacity: o.value }));
  return (
    <APressable
      ref={ref}
      {...rest}
      disabled={disabled}
      onPressIn={(e) => {
        s.value = withSpring(scaleTo, { damping: 18, stiffness: 420, mass: 0.6 });
        o.value = withTiming(0.92, { duration: 80 });
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        s.value = withSpring(1, { damping: 12, stiffness: 260, mass: 0.6 });
        o.value = withTiming(1, { duration: 160 });
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (feedback !== 'none') haptic[feedback]();
        onPress?.(e);
      }}
      style={[style, anim, disabled && dimWhenDisabled && { opacity: 0.45 }]}
    />
  );
});
