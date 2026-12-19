import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInLeft, FadeInRight, FadeOut, FadeOutLeft, FadeOutRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { BunnyMood } from '@/components/bunny/Bunny';
import { BunnySays } from '@/components/BunnySays';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { ProgressBar } from '@/components/Options';
import { PressableScale } from '@/components/PressableScale';
import { computeReadiness, DemoStep, NotifStep, ProcessingStep, ResultStep } from '@/features/onboarding/Finale';
import { DateStep, GoalStep, LevelStep, NameStep, PainsStep, RoleStep } from '@/features/onboarding/Questions';
import { CompareStep, ProofStep, SolutionStep } from '@/features/onboarding/Story';
import { SwipeStep } from '@/features/onboarding/Swipe';
import { Welcome } from '@/features/onboarding/Welcome';
import { PaywallView } from '@/features/paywall/PaywallView';
import { useT } from '@/i18n';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/store/app';
import { useTheme } from '@/theme';

const STEPS = ['welcome', 'name', 'goal', 'role', 'level', 'date', 'pains', 'proof', 'swipe', 'solution', 'compare', 'notif', 'processing', 'demo', 'result', 'paywall'] as const;
type Step = (typeof STEPS)[number];
const TRACKED = STEPS.filter((s) => s !== 'welcome' && s !== 'paywall');
const CONTINUE_STEPS: Step[] = ['name', 'pains', 'proof', 'solution', 'compare'];
const NO_BACK: Step[] = ['welcome', 'processing', 'result', 'paywall'];

export default function Onboarding() {
  const { t } = useT();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const profile = useApp((s) => s.profile);
  const updateProfile = useApp((s) => s.updateProfile);
  const completeOnboarding = useApp((s) => s.completeOnboarding);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [hop, setHop] = useState(0);
  const [override, setOverride] = useState<{ text: string; mood: BunnyMood } | null>(null);
  const [correct, setCorrect] = useState(0);
  const step = STEPS[index];

  const go = useCallback((delta: 1 | -1) => {
    setDir(delta);
    setOverride(null);
    setIndex((i) => Math.max(0, Math.min(STEPS.length - 1, i + delta)));
    setHop((h) => h + 1);
    if (delta > 0) haptic.light();
    else haptic.selection();
  }, []);
  const next = useCallback(() => go(1), [go]);

  // Keep Android's back button in sync with the flow.
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const { BackHandler } = require('react-native') as typeof import('react-native');
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (index > 0 && !NO_BACK.includes(step)) {
        go(-1);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [index, step, go]);

  const bubble = useMemo((): { text: string; mood: BunnyMood } => {
    const o = t.onboarding;
    const name = profile.name.trim();
    switch (step) {
      case 'name':
        return { text: o.nameBubble, mood: 'happy' };
      case 'goal':
        return { text: o.goalBubble(name), mood: 'joy' };
      case 'role':
        return { text: o.roleBubble, mood: 'surprised' };
      case 'level':
        return { text: o.levelBubble, mood: 'happy' };
      case 'date':
        return { text: o.dateBubble, mood: 'focus' };
      case 'pains':
        return { text: o.painsBubble, mood: 'worried' };
      case 'proof':
        return { text: o.proofBubble, mood: 'proud' };
      case 'swipe':
        return { text: o.swipeBubble, mood: 'wink' };
      case 'solution':
        return { text: o.solutionBubble(name), mood: 'focus' };
      case 'compare':
        return { text: o.compareBubble, mood: 'proud' };
      case 'notif':
        return { text: o.notifBubble, mood: 'love' };
      case 'processing':
        return { text: o.processingBubble, mood: 'think' };
      case 'demo':
        return { text: o.demoBubble, mood: 'happy' };
      case 'result':
        return { text: o.resultBubble, mood: 'joy' };
      default:
        return { text: '', mood: 'happy' };
    }
  }, [step, t, profile.name]);

  const finish = (purchased: boolean) => {
    completeOnboarding();
    if (!purchased) haptic.light();
    router.replace('/today');
  };

  if (step === 'welcome') {
    return (
      <View style={[styles.root, { backgroundColor: theme.background, paddingTop: insets.top }]}>
        <Welcome onNext={next} />
      </View>
    );
  }
  if (step === 'paywall') {
    return (
      <Animated.View entering={FadeIn.duration(300)} style={{ flex: 1 }}>
        <PaywallView onDone={finish} />
      </Animated.View>
    );
  }

  const progress = (TRACKED.indexOf(step) + 1) / TRACKED.length;
  const shown = override ?? bubble;
  const canContinue = step === 'name' ? profile.name.trim().length > 0 : step === 'pains' ? profile.pains.length > 0 : true;
  const fullHeight = ['swipe', 'notif', 'demo', 'result', 'processing'].includes(step);
  const Enter = dir > 0 ? FadeInRight : FadeInLeft;
  const Exit = dir > 0 ? FadeOutLeft : FadeOutRight;

  return (
    <KeyboardAvoidingView style={[styles.root, { backgroundColor: theme.background }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
        <PressableScale
          onPress={() => go(-1)}
          disabled={NO_BACK.includes(step)}
          feedback="none"
          scaleTo={0.88}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t.common.back}
          style={[styles.back, { backgroundColor: theme.fill, opacity: NO_BACK.includes(step) ? 0 : 1 }]}>
          <Icon ios="chevron.left" md="arrow_back" size={16} color={theme.text} weight="semibold" />
        </PressableScale>
        <ProgressBar progress={progress} />
        <View style={{ width: 36 }} />
      </View>

      <View style={styles.bunny}>
        <BunnySays text={shown.text} mood={shown.mood} hop={hop} size={step === 'processing' ? 96 : 78} />
      </View>

      <Animated.View key={step} entering={Enter.springify().damping(20).stiffness(160)} exiting={Exit.duration(140)} style={{ flex: 1 }}>
        {fullHeight ? (
          <View style={[styles.full, { paddingBottom: insets.bottom + 16 }]}>
            {step === 'swipe' && (
              <SwipeStep
                onDone={next}
                onSwipe={(yes) => {
                  setHop((h) => h + 1);
                  setOverride({ text: shown.text, mood: yes ? 'love' : 'wink' });
                }}
              />
            )}
            {step === 'notif' && <NotifStep onNext={next} />}
            {step === 'processing' && <ProcessingStep onDone={next} />}
            {step === 'demo' && (
              <DemoStep
                onFeedback={(text, good) => {
                  setHop((h) => h + 1);
                  setOverride({ text, mood: good ? 'joy' : 'worried' });
                }}
                onDone={(c) => {
                  setCorrect(c);
                  updateProfile({ readiness: computeReadiness(c, profile.level, profile.pains.length) });
                  next();
                }}
              />
            )}
            {step === 'result' && <ResultStep correct={correct} onNext={next} />}
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            automaticallyAdjustKeyboardInsets>
            {step === 'name' && <NameStep onSubmit={next} />}
            {step === 'goal' && <GoalStep onNext={next} />}
            {step === 'role' && <RoleStep onNext={next} />}
            {step === 'level' && <LevelStep onNext={next} />}
            {step === 'date' && <DateStep onNext={next} />}
            {step === 'pains' && <PainsStep />}
            {step === 'proof' && <ProofStep />}
            {step === 'solution' && <SolutionStep />}
            {step === 'compare' && <CompareStep />}
          </ScrollView>
        )}
      </Animated.View>

      {CONTINUE_STEPS.includes(step) && (
        <Animated.View entering={FadeIn} exiting={FadeOut} style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 8, backgroundColor: theme.background }]}>
          <LinearGradient pointerEvents="none" colors={[`${theme.background}00`, theme.background]} style={styles.fade} />
          <Button title={t.common.continue} onPress={next} disabled={!canContinue} />
          {step === 'name' && <Button title={t.common.skip} variant="plain" size="small" onPress={next} />}
        </Animated.View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingBottom: 6 },
  back: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  bunny: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 14, minHeight: 120, justifyContent: 'center' },
  scroll: { paddingHorizontal: 20, paddingBottom: 140 },
  full: { flex: 1, paddingHorizontal: 20 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 10, gap: 2 },
  fade: { position: 'absolute', left: 0, right: 0, top: -28, height: 28 },
});
