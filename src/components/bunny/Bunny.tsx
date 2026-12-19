import { Image } from 'expo-image';
import { memo, useEffect } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { G } from 'react-native-svg';

import { CANVAS, Heart, Sparkle, ThinkDots, TIES, type TieName, VIEWBOX } from './parts';

export type BunnyMood = 'happy' | 'joy' | 'think' | 'calm' | 'surprised' | 'proud' | 'worried' | 'wink' | 'love' | 'focus';

const poses = {
  wink: {
    image: require('@/assets/images/bunny/wink.png'),
    mask: require('@/assets/images/bunny/wink-tie.png'),
  },
  joy: {
    image: require('@/assets/images/bunny/joy.png'),
    mask: require('@/assets/images/bunny/joy-tie.png'),
  },
  think: {
    image: require('@/assets/images/bunny/think.png'),
    mask: require('@/assets/images/bunny/think-tie.png'),
  },
  proud: {
    image: require('@/assets/images/bunny/proud.png'),
    mask: require('@/assets/images/bunny/proud-tie.png'),
  },
  wave: {
    image: require('@/assets/images/bunny/wave.png'),
    mask: require('@/assets/images/bunny/wave-tie.png'),
  },
  curious: {
    image: require('@/assets/images/bunny/curious.png'),
    mask: require('@/assets/images/bunny/curious-tie.png'),
  },
};

const moodPose: Record<BunnyMood, keyof typeof poses> = {
  happy: 'wink',
  joy: 'joy',
  think: 'think',
  calm: 'proud',
  surprised: 'curious',
  proud: 'proud',
  worried: 'curious',
  wink: 'wink',
  love: 'joy',
  focus: 'think',
};

export type BunnyProps = {
  size?: number;
  mood?: BunnyMood;
  talking?: boolean;
  /** Change this number to make the bunny hop once. */
  hop?: number;
  wave?: boolean;
  tie?: TieName;
  idle?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

const Layer = ({ children }: { children: React.ReactNode }) => (
  <Svg viewBox={VIEWBOX} width="100%" height="100%" style={StyleSheet.absoluteFill}>
    {children}
  </Svg>
);

function BunnyImpl({
  size = 120,
  mood = 'happy',
  talking = false,
  hop = 0,
  wave = false,
  tie = 'indigo',
  idle = true,
  onPress,
  onLongPress,
  style,
  accessibilityLabel = 'Interview Bunny',
}: BunnyProps) {
  // The clips have a purple tie baked in. Other colours use tintable stills.
  const clip = idle && tie === 'indigo'
    ? wave
      ? require('@/assets/images/bunny/wave.webp')
      : mood === 'happy'
        ? require('@/assets/images/bunny/idle.webp')
        : null
    : null;
  const pose = poses[wave ? 'wave' : moodPose[mood]];
  const height = (size * CANVAS.h) / CANVAS.w;

  const breathe = useSharedValue(1);
  const lift = useSharedValue(0);
  const squash = useSharedValue(1);
  const nod = useSharedValue(0);
  const accessory = useSharedValue(0);

  // Idle breathing
  useEffect(() => {
    if (!idle || clip) {
      breathe.set(1);
      return;
    }
    breathe.set(withRepeat(
      withSequence(
        withTiming(1.022, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
    ));
  }, [idle, clip, breathe]);

  // Hop on demand
  useEffect(() => {
    if (!hop) return;
    squash.set(withSequence(
      withTiming(0.92, { duration: 90 }),
      withTiming(1.06, { duration: 140 }),
      withSpring(1, { damping: 7, stiffness: 260 }),
    ));
    lift.set(withSequence(
      withDelay(70, withTiming(-size * 0.14, { duration: 170, easing: Easing.out(Easing.quad) })),
      withSpring(0, { damping: 9, stiffness: 240 }),
    ));
  }, [hop, size, lift, squash]);

  useEffect(() => {
    nod.set(talking
      ? withRepeat(withTiming(2, { duration: 200 }), -1, true)
      : withTiming(0));
  }, [talking, nod]);

  // Accessories float gently
  useEffect(() => {
    accessory.set(0);
    accessory.set(withRepeat(
      withSequence(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 900 })),
      -1,
    ));
  }, [mood, accessory]);

  const rootStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: lift.value - nod.value }, { scaleY: breathe.value * squash.value }, { scaleX: 2 - squash.value }],
  }));
  const accStyle = useAnimatedStyle(() => ({
    opacity: 0.55 + accessory.value * 0.45,
    transform: [{ translateY: -accessory.value * 3 }, { scale: 0.92 + accessory.value * 0.1 }],
  }));

  const showSparkles = mood === 'proud' || mood === 'joy';
  const content = (
    <Animated.View style={[{ width: size, height, transformOrigin: '50% 100%' }, rootStyle]}>
      <Image source={clip ?? pose.image} style={StyleSheet.absoluteFill} contentFit="contain" />
      {tie !== 'indigo' && (
        <Image source={pose.mask} style={StyleSheet.absoluteFill} contentFit="contain" tintColor={TIES[tie].main} />
      )}
      {(showSparkles || mood === 'think' || mood === 'love') && (
        <Animated.View style={[StyleSheet.absoluteFill, accStyle]} pointerEvents="none">
          <Layer>
            {showSparkles && (
              <G>
                <Sparkle x={26} y={86} s={1} />
                <Sparkle x={178} y={104} s={0.75} color="#FF9DB5" />
                <Sparkle x={168} y={150} s={0.5} color="#5B5FEF" />
              </G>
            )}
            {mood === 'think' && <ThinkDots />}
            {mood === 'love' && (
              <G>
                <Heart x={30} y={90} s={1} />
                <Heart x={174} y={100} s={0.75} />
              </G>
            )}
          </Layer>
        </Animated.View>
      )}
    </Animated.View>
  );

  if (!onPress && !onLongPress) {
    return (
      <View style={style} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      style={style}
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}>
      {content}
    </Pressable>
  );
}

export const Bunny = memo(BunnyImpl);
