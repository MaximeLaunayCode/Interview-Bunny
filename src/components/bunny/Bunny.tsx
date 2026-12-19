import { memo, useEffect, useId, useState } from 'react';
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

import {
  Body,
  Brows,
  type BrowShape,
  CANVAS,
  Cheeks,
  Eyes,
  type EyeShape,
  Head,
  Heart,
  LeftEar,
  Mouth,
  type MouthShape,
  Nose,
  RightEar,
  Sparkle,
  ThinkDots,
  Tie,
  TIES,
  type TieName,
  VIEWBOX,
  WavingPaw,
} from './parts';

export type BunnyMood = 'happy' | 'joy' | 'think' | 'calm' | 'surprised' | 'proud' | 'worried' | 'wink' | 'love' | 'focus';

type Face = { left: EyeShape; right: EyeShape; mouth: MouthShape; brows: BrowShape; look?: [number, number] };
const FACES: Record<BunnyMood, Face> = {
  happy: { left: 'open', right: 'open', mouth: 'smile', brows: 'none' },
  joy: { left: 'happy', right: 'happy', mouth: 'open', brows: 'none' },
  think: { left: 'open', right: 'open', mouth: 'o', brows: 'focus', look: [2, -2.5] },
  calm: { left: 'closed', right: 'closed', mouth: 'smile', brows: 'none' },
  surprised: { left: 'wide', right: 'wide', mouth: 'o', brows: 'up' },
  proud: { left: 'happy', right: 'happy', mouth: 'smile', brows: 'none' },
  worried: { left: 'open', right: 'open', mouth: 'flat', brows: 'worried', look: [0, 1] },
  wink: { left: 'open', right: 'happy', mouth: 'smile', brows: 'none' },
  love: { left: 'happy', right: 'happy', mouth: 'grin', brows: 'none' },
  focus: { left: 'open', right: 'open', mouth: 'smile', brows: 'focus' },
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
  tie = 'carrot',
  idle = true,
  onPress,
  onLongPress,
  style,
  accessibilityLabel = 'Interview Bunny',
}: BunnyProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const face = FACES[mood];
  const height = (size * CANVAS.h) / CANVAS.w;

  const breathe = useSharedValue(1);
  const blink = useSharedValue(1);
  const leftEar = useSharedValue(0);
  const rightEar = useSharedValue(0);
  const lift = useSharedValue(0);
  const squash = useSharedValue(1);
  const paw = useSharedValue(0);
  const accessory = useSharedValue(0);

  // Idle breathing
  useEffect(() => {
    if (!idle) return;
    breathe.value = withRepeat(
      withSequence(
        withTiming(1.022, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
    );
  }, [idle, breathe]);

  // Natural blinking + occasional ear twitch
  useEffect(() => {
    if (!idle) return;
    let alive = true;
    let t: ReturnType<typeof setTimeout>;
    const loop = () => {
      t = setTimeout(() => {
        if (!alive) return;
        blink.value = withSequence(withTiming(0.08, { duration: 70 }), withTiming(1, { duration: 110 }));
        if (Math.random() < 0.4) {
          const ear = Math.random() < 0.6 ? rightEar : leftEar;
          const dir = ear === rightEar ? 1 : -1;
          ear.value = withSequence(
            withTiming(dir * 9, { duration: 110 }),
            withTiming(dir * -4, { duration: 120 }),
            withSpring(0, { damping: 6, stiffness: 180 }),
          );
        }
        loop();
      }, 2200 + Math.random() * 2800);
    };
    loop();
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [idle, blink, leftEar, rightEar]);

  // Hop on demand
  useEffect(() => {
    if (!hop) return;
    squash.value = withSequence(
      withTiming(0.92, { duration: 90 }),
      withTiming(1.06, { duration: 140 }),
      withSpring(1, { damping: 7, stiffness: 260 }),
    );
    lift.value = withSequence(
      withDelay(70, withTiming(-size * 0.14, { duration: 170, easing: Easing.out(Easing.quad) })),
      withSpring(0, { damping: 9, stiffness: 240 }),
    );
    leftEar.value = withSequence(withTiming(-10, { duration: 160 }), withSpring(0, { damping: 5, stiffness: 160 }));
    rightEar.value = withSequence(withTiming(12, { duration: 160 }), withSpring(0, { damping: 5, stiffness: 160 }));
  }, [hop, size, lift, squash, leftEar, rightEar]);

  // Waving paw
  useEffect(() => {
    if (wave) {
      paw.value = withRepeat(
        withSequence(withTiming(-18, { duration: 180 }), withTiming(14, { duration: 220 })),
        -1,
        true,
      );
    } else {
      paw.value = withTiming(0);
    }
  }, [wave, paw]);

  // Accessories float gently
  useEffect(() => {
    accessory.value = 0;
    accessory.value = withRepeat(
      withSequence(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 900 })),
      -1,
    );
  }, [mood, accessory]);

  // Talking mouth
  const [mouthOpen, setMouthOpen] = useState(false);
  useEffect(() => {
    if (!talking) {
      setMouthOpen(false);
      return;
    }
    const i = setInterval(() => setMouthOpen((o) => !o), 150);
    return () => clearInterval(i);
  }, [talking]);
  const mouth: MouthShape = talking ? (mouthOpen ? 'open' : 'smile') : face.mouth;

  const rootStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: lift.value }, { scaleY: breathe.value * squash.value }, { scaleX: 2 - squash.value }],
  }));
  const eyesStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: blink.value }] }));
  const leftEarStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${leftEar.value}deg` }] }));
  const rightEarStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rightEar.value}deg` }] }));
  const pawStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${paw.value}deg` }] }));
  const accStyle = useAnimatedStyle(() => ({
    opacity: 0.55 + accessory.value * 0.45,
    transform: [{ translateY: -accessory.value * 3 }, { scale: 0.92 + accessory.value * 0.1 }],
  }));

  const tieStyle = TIES[tie];
  const showSparkles = mood === 'proud' || mood === 'joy';
  const content = (
    <Animated.View style={[{ width: size, height, transformOrigin: '50% 100%' }, rootStyle]}>
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: '43% 32%' }, leftEarStyle]}>
        <Layer>
          <LeftEar />
        </Layer>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: '57% 33%' }, rightEarStyle]}>
        <Layer>
          <RightEar />
        </Layer>
      </Animated.View>
      <Layer>
        <Body tie={tieStyle} wave={wave} />
        <Head />
        <Tie tie={tieStyle} id={id} />
        <Cheeks />
        <Nose />
        <Mouth shape={mouth} />
        <Brows shape={face.brows} />
      </Layer>
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: '50% 55%' }, eyesStyle]}>
        <Layer>
          <Eyes left={face.left} right={face.right} look={face.look} />
        </Layer>
      </Animated.View>
      {wave && (
        <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: '66% 84%' }, pawStyle]}>
          <Layer>
            <WavingPaw />
          </Layer>
        </Animated.View>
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
