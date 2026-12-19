import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { Extrapolation, FadeIn, interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { T } from '@/components/Text';
import { useT } from '@/i18n';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/store/app';
import { Brand, Radius, useTheme } from '@/theme';

import { StepTitle } from './Questions';

const CARD_TINTS = ['#FFE7D6', '#E8E8FF', '#DDF6E8', '#FFF3CC'];
const CARD_TINTS_DARK = ['#3A2618', '#24244A', '#173326', '#3A3112'];

function SwipeCard({ text, index, onSwiped, depth, command }: { text: string; index: number; depth: number; onSwiped: (yes: boolean) => void; command?: { yes: boolean; n: number } }) {
  const theme = useTheme();
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const fling = (yes: boolean) => {
    'worklet';
    x.value = withTiming(yes ? 520 : -520, { duration: 260 });
    y.value = withTiming(40, { duration: 260 });
    scheduleOnRN(onSwiped, yes);
  };
  useEffect(() => {
    if (!command || depth !== 0) return;
    x.value = withTiming(command.yes ? 520 : -520, { duration: 280 });
    y.value = withTiming(40, { duration: 280 });
    onSwiped(command.yes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command?.n]);
  const pan = usePanGesture({
    enabled: depth === 0,
    onUpdate: (e) => {
      'worklet';
      x.value = e.translationX;
      y.value = e.translationY * 0.3;
    },
    onDeactivate: (e) => {
      'worklet';
      if (Math.abs(e.translationX) > 110 || Math.abs(e.velocityX) > 900) fling(e.translationX > 0);
      else {
        x.value = withSpring(0, { damping: 15, stiffness: 180 });
        y.value = withSpring(0, { damping: 15, stiffness: 180 });
      }
    },
  });
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value },
      { translateY: y.value + depth * 12 },
      { rotate: `${interpolate(x.value, [-300, 300], [-14, 14])}deg` },
      { scale: 1 - depth * 0.05 },
    ],
  }));
  const yes = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [20, 110], [0, 1], Extrapolation.CLAMP) }));
  const no = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [-110, -20], [1, 0], Extrapolation.CLAMP) }));
  const tints = theme.scheme === 'dark' ? CARD_TINTS_DARK : CARD_TINTS;
  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.card, { backgroundColor: tints[index % tints.length], zIndex: 10 - depth, shadowColor: theme.shadow }, style]}>
        <T style={styles.quote}>“</T>
        <T variant="title2" center>
          {text}
        </T>
        <Animated.View style={[styles.stamp, styles.stampYes, { borderColor: Brand.mint }, yes]}>
          <T variant="headlineRounded" color={Brand.mint}>
            ✓
          </T>
        </Animated.View>
        <Animated.View style={[styles.stamp, styles.stampNo, { borderColor: theme.danger }, no]}>
          <T variant="headlineRounded" color={theme.danger}>
            ✕
          </T>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

export function SwipeStep({ onDone, onSwipe }: { onDone: () => void; onSwipe: (yes: boolean) => void }) {
  const { t } = useT();
  const theme = useTheme();
  const statements = t.onboarding.swipeStatements;
  const [index, setIndex] = useState(0);
  const [command, setCommand] = useState<{ yes: boolean; n: number } | undefined>();
  const relatable = useApp((s) => s.profile.relatable);
  const update = useApp((s) => s.updateProfile);
  const handle = (yes: boolean) => {
    setCommand(undefined);
    if (yes) haptic.success();
    else haptic.light();
    onSwipe(yes);
    const s = statements[index];
    if (yes && !relatable.includes(s)) update({ relatable: [...relatable, s] });
    setTimeout(() => {
      if (index + 1 >= statements.length) onDone();
      else setIndex((i) => i + 1);
    }, 220);
  };
  const press = (yes: boolean) => setCommand((c) => ({ yes, n: (c?.n ?? 0) + 1 }));
  return (
    <View>
      <StepTitle title={t.onboarding.swipeTitle} />
      <View style={styles.deck}>
        {statements
          .map((s, i) => ({ s, i }))
          .slice(index, index + 3)
          .reverse()
          .map(({ s, i }) => (
            <SwipeCard key={i} text={s} index={i} depth={i - index} onSwiped={handle} command={i === index ? command : undefined} />
          ))}
      </View>
      <Animated.View entering={FadeIn.delay(300)} style={styles.buttons}>
        <PressableScale onPress={() => press(false)} scaleTo={0.9} style={[styles.round, { backgroundColor: theme.card, shadowColor: theme.shadow }]} accessibilityRole="button" accessibilityLabel={t.onboarding.swipeNo}>
          <Icon ios="xmark" md="close" size={26} color={theme.danger} weight="bold" />
        </PressableScale>
        <T variant="footnoteBold" tone="tertiary">
          {index + 1} / {statements.length}
        </T>
        <PressableScale onPress={() => press(true)} scaleTo={0.9} style={[styles.round, { backgroundColor: theme.card, shadowColor: theme.shadow }]} accessibilityRole="button" accessibilityLabel={t.onboarding.swipeYes}>
          <Icon ios="heart.fill" md="favorite" size={26} color={Brand.mint} />
        </PressableScale>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  deck: { height: 280, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  card: {
    position: 'absolute',
    width: '100%',
    height: 250,
    borderRadius: Radius.xl,
    borderCurve: 'continuous',
    padding: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  },
  quote: { fontSize: 64, lineHeight: 64, opacity: 0.25, position: 'absolute', top: 14, left: 20 },
  stamp: { position: 'absolute', top: 18, width: 44, height: 44, borderRadius: 22, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  stampYes: { left: 18 },
  stampNo: { right: 18 },
  buttons: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 36, marginTop: 18 },
  round: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
});
