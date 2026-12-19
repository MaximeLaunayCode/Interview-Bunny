import { useEffect, useMemo, useRef, useState } from 'react';
import { type HostInstance, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeInDown, FadeInUp, ZoomIn, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { Bunny } from '@/components/bunny/Bunny';
import { Button } from '@/components/Button';
import { CarrotRating } from '@/components/Carrot';
import { Confetti } from '@/components/Confetti';
import { GlassSurface } from '@/components/Glass';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { ScoreRing } from '@/components/ScoreRing';
import { T } from '@/components/Text';
import { formatDate, useT } from '@/i18n';
import { daysUntil } from '@/lib/dates';
import { haptic } from '@/lib/haptics';
import { requestNotificationPermission, scheduleReminders } from '@/lib/notifications';
import { shareCard } from '@/lib/share';
import { useApp } from '@/store/app';
import { Brand, Radius, useTheme } from '@/theme';

import { StepTitle } from './Questions';
import { SOLUTION_ICON } from './Story';

export function NotifStep({ onNext }: { onNext: () => void }) {
  const { t, lang } = useT();
  const theme = useTheme();
  const tie = useApp((s) => s.settings.tie);
  const updateSettings = useApp((s) => s.updateSettings);
  const interviewDate = useApp((s) => s.profile.interviewDate);
  const [busy, setBusy] = useState(false);
  const enable = async () => {
    setBusy(true);
    const ok = await requestNotificationPermission();
    if (ok) {
      haptic.success();
      updateSettings({ reminders: true });
      await scheduleReminders({ hour: 9, interviewDate, lang });
    }
    setBusy(false);
    onNext();
  };
  return (
    <View style={{ flex: 1 }}>
      <StepTitle title={t.onboarding.notifTitle} />
      <Animated.View entering={FadeInDown.delay(200).springify().damping(14)}>
        <GlassSurface style={[styles.banner, { borderColor: theme.separator }]}>
          <View style={styles.appIcon}>
            <LinearGradient colors={['#7B83FF', '#4E52D9']} style={StyleSheet.absoluteFill} />
            <Bunny size={30} idle={false} tie={tie} style={{ marginTop: 4 }} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <T variant="footnoteBold">{t.onboarding.notifPreviewTitle}</T>
              <T variant="caption" tone="tertiary">
                9:00
              </T>
            </View>
            <T variant="footnote" numberOfLines={2}>
              {t.onboarding.notifPreviewBody}
            </T>
          </View>
        </GlassSurface>
      </Animated.View>
      <View style={{ gap: 14, marginTop: 24 }}>
        {t.onboarding.notifBullets.map((b, i) => (
          <Animated.View key={b} entering={FadeInDown.delay(350 + i * 120).springify().damping(16)} style={styles.bullet}>
            <View style={[styles.bulletIcon, { backgroundColor: theme.tintSoft }]}>
              <T>{['☀️', '💪', '🔕'][i]}</T>
            </View>
            <T variant="callout" style={{ flex: 1 }}>
              {b}
            </T>
          </Animated.View>
        ))}
      </View>
      <View style={{ flex: 1, minHeight: 24 }} />
      <View style={{ gap: 6 }}>
        <Button title={t.onboarding.notifCta} onPress={enable} loading={busy} icon={{ ios: 'bell.fill', md: 'notifications' }} />
        <Button title={t.onboarding.notNow} variant="plain" onPress={onNext} />
      </View>
    </View>
  );
}

export function ProcessingStep({ onDone }: { onDone: () => void }) {
  const { t } = useT();
  const theme = useTheme();
  const role = useApp((s) => s.profile.role);
  const date = useApp((s) => s.profile.interviewDate);
  const days = Math.max(3, Math.min(14, daysUntil(date) ?? 7));
  const steps = t.onboarding.processingSteps(role ? t.options.roles[role].label : '', days);
  const [done, setDone] = useState(0);
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const timers = steps.map((_, i) =>
      setTimeout(() => {
        setDone(i + 1);
        setPct(Math.round(((i + 1) / steps.length) * 100));
        haptic.soft();
      }, 700 + i * 700),
    );
    const p = setTimeout(() => setPct(8), 50);
    const end = setTimeout(() => {
      haptic.success();
      onDone();
    }, 700 + steps.length * 700 + 400);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(p);
      clearTimeout(end);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View style={{ alignItems: 'center', gap: 28, paddingTop: 12 }}>
      <ScoreRing value={pct} size={150} stroke={14} suffix="%" colors={[Brand.indigo, Brand.carrot]} />
      <View style={{ gap: 14, alignSelf: 'stretch' }}>
        {steps.map((s, i) => (
          <View key={s} style={[styles.procRow, { opacity: i < done ? 1 : 0.35 }]}>
            <View style={[styles.procDot, { backgroundColor: i < done ? theme.success : theme.fill }]}>
              {i < done ? (
                <Animated.View entering={ZoomIn.springify()}>
                  <Icon ios="checkmark" md="check" size={13} color="#fff" weight="bold" />
                </Animated.View>
              ) : null}
            </View>
            <T variant="headline">{s}</T>
          </View>
        ))}
      </View>
    </View>
  );
}

function AnswerCard({
  label,
  text,
  state,
  onPress,
}: {
  label: string;
  text: string;
  state: 'idle' | 'right' | 'wrong' | 'muted';
  onPress: () => void;
}) {
  const theme = useTheme();
  const shake = useSharedValue(0);
  useEffect(() => {
    if (state === 'wrong') shake.value = withSequence(withTiming(-8, { duration: 50 }), withTiming(8, { duration: 60 }), withTiming(-5, { duration: 60 }), withSpring(0));
  }, [state, shake]);
  const anim = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));
  const border = state === 'right' ? theme.success : state === 'wrong' ? theme.danger : theme.separator;
  const bg = state === 'right' ? theme.successSoft : theme.card;
  return (
    <Animated.View style={anim}>
      <PressableScale onPress={onPress} disabled={state !== 'idle'} dimWhenDisabled={false} scaleTo={0.98} feedback="selection" style={[styles.answer, { borderColor: border, backgroundColor: bg, opacity: state === 'muted' ? 0.55 : 1 }]}>
        <View style={[styles.answerLabel, { backgroundColor: state === 'right' ? theme.success : state === 'wrong' ? theme.danger : theme.fill }]}>
          {state === 'right' ? (
            <Icon ios="checkmark" md="check" size={13} color="#fff" weight="bold" />
          ) : state === 'wrong' ? (
            <Icon ios="xmark" md="close" size={12} color="#fff" weight="bold" />
          ) : (
            <T variant="footnoteBold">{label}</T>
          )}
        </View>
        <T variant="subhead" style={{ flex: 1 }}>
          {text}
        </T>
      </PressableScale>
    </Animated.View>
  );
}

export function DemoStep({ onDone, onFeedback }: { onDone: (correct: number) => void; onFeedback: (text: string, good: boolean) => void }) {
  const { t } = useT();
  const theme = useTheme();
  const rounds = t.demo;
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<null | 'strong' | 'weak'>(null);
  const [correct, setCorrect] = useState(0);
  // Randomise which side holds the strong answer, but keep it stable per round.
  const order = useMemo(() => rounds.map((_, i): ('weak' | 'strong')[] => (i % 2 === 0 ? ['weak', 'strong'] : ['strong', 'weak'])), [rounds]);
  const r = rounds[round];
  const pick = (kind: 'strong' | 'weak') => {
    setPicked(kind);
    if (kind === 'strong') {
      haptic.success();
      setCorrect((c) => c + 1);
      onFeedback(`${t.onboarding.demoRight} ${r.why}`, true);
    } else {
      haptic.warning();
      onFeedback(`${t.onboarding.demoWrong} ${r.why}`, false);
    }
  };
  const next = () => {
    if (round + 1 >= rounds.length) onDone(correct);
    else {
      setRound((x) => x + 1);
      setPicked(null);
    }
  };
  return (
    <View style={{ flex: 1 }}>
      <T variant="captionCaps" tone="tint">
        {t.onboarding.demoRound(round + 1, rounds.length)}
      </T>
      <Animated.View key={`q${round}`} entering={FadeInDown.springify().damping(16)}>
        <T variant="title2" style={{ marginTop: 6, marginBottom: 14 }}>
          “{r.q}”
        </T>
      </Animated.View>
      <Animated.View key={`a${round}`} entering={FadeInDown.delay(120).springify().damping(16)} style={{ gap: 10 }}>
        {order[round].map((kind, i) => (
          <AnswerCard
            key={kind}
            label={i === 0 ? 'A' : 'B'}
            text={r[kind]}
            state={!picked ? 'idle' : kind === 'strong' ? 'right' : picked === kind ? 'wrong' : 'muted'}
            onPress={() => pick(kind)}
          />
        ))}
      </Animated.View>
      <View style={{ flex: 1, minHeight: 16 }} />
      {picked ? (
        <Animated.View entering={FadeInUp.springify().damping(16)}>
          <Button title={round + 1 >= rounds.length ? t.onboarding.demoFinish : t.onboarding.demoNext} onPress={next} />
        </Animated.View>
      ) : (
        <View style={{ height: 56, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {rounds.map((_, i) => (
              <View key={i} style={[styles.pageDot, { backgroundColor: i <= round ? theme.tint : theme.fillStrong, width: i === round ? 22 : 8 }]} />
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

export function computeReadiness(correct: number, level: string | null, pains: number) {
  const levelBonus: Record<string, number> = { student: 0, junior: 3, mid: 6, senior: 9, lead: 9 };
  return Math.max(24, Math.min(86, 38 + correct * 9 + (level ? levelBonus[level] ?? 0 : 0) - pains * 2));
}

export function ResultStep({ correct, onNext }: { correct: number; onNext: () => void }) {
  const { t, lang } = useT();
  const theme = useTheme();
  const profile = useApp((s) => s.profile);
  const tie = useApp((s) => s.settings.tie);
  const score = profile.readiness ?? computeReadiness(correct, profile.level, profile.pains.length);
  const days = Math.max(3, Math.min(14, daysUntil(profile.interviewDate) ?? 7));
  const focus = (profile.pains.length ? profile.pains : (['ramble', 'stories'] as const)).slice(0, 3);
  const cardRef = useRef<HostInstance>(null);
  return (
    <View style={{ flex: 1 }}>
      <Confetti />
      <Animated.View entering={ZoomIn.springify().damping(14)}>
        <View ref={cardRef} collapsable={false} style={styles.resultCard}>
          <LinearGradient colors={['#6E74FF', '#4A4ED6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          <View style={styles.resultTop}>
            <View style={{ flex: 1, gap: 4 }}>
              <T variant="captionCaps" color="rgba(255,255,255,0.75)">
                Interview Bunny
              </T>
              <T variant="title2" color="#fff">
                {t.onboarding.resultTitle(profile.name.trim())}
              </T>
            </View>
            <Bunny size={78} mood="proud" tie={tie} />
          </View>
          <View style={styles.resultBody}>
            <View style={[styles.resultRing, { backgroundColor: 'rgba(255,255,255,0.14)' }]}>
              <ScoreRingLight value={score} />
            </View>
            <View style={{ flex: 1, gap: 12 }}>
              <View>
                <T variant="caption" color="rgba(255,255,255,0.75)">
                  {t.onboarding.resultInstinct}
                </T>
                <CarrotRating value={Math.max(1, Math.round((correct / 3) * 5))} size={20} gap={2} animate />
              </View>
              <View>
                <T variant="caption" color="rgba(255,255,255,0.75)">
                  {t.onboarding.resultPlan}
                </T>
                <T variant="headlineRounded" color="#fff">
                  {t.onboarding.resultPlanValue(days)}
                </T>
              </View>
              <View>
                <T variant="caption" color="rgba(255,255,255,0.75)">
                  {t.onboarding.resultInterview}
                </T>
                <T variant="headlineRounded" color="#fff">
                  {profile.interviewDate ? formatDate(profile.interviewDate, lang, { weekday: 'long', day: 'numeric', month: 'long' }) : t.onboarding.resultNoDate}
                </T>
              </View>
            </View>
          </View>
          <View style={styles.focusRow}>
            <T variant="caption" color="rgba(255,255,255,0.75)">
              {t.onboarding.resultFocus}
            </T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {focus.map((p) => (
                <View key={p} style={styles.focusChip}>
                  <T variant="footnoteBold" color="#fff">
                    {SOLUTION_ICON[p]} {t.onboarding.solutions[p].title}
                  </T>
                </View>
              ))}
            </View>
          </View>
        </View>
      </Animated.View>
      <View style={{ flex: 1, minHeight: 20 }} />
      <Animated.View entering={FadeIn.delay(600)} style={{ gap: 8 }}>
        <Button title={t.onboarding.resultCta} onPress={onNext} />
        <Button
          title={t.onboarding.resultShare}
          variant="plain"
          icon={{ ios: 'square.and.arrow.up', md: 'ios_share' }}
          onPress={() => shareCard(cardRef, t.onboarding.shareMessage(score))}
        />
      </Animated.View>
      <View style={{ height: 0, backgroundColor: theme.background }} />
    </View>
  );
}

function ScoreRingLight({ value }: { value: number }) {
  return <ScoreRing value={value} size={104} stroke={10} suffix="%" colors={['#FFD25E', '#FF7A1A']} labelColor="#fff" trackColor="rgba(255,255,255,0.2)" />;
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    padding: 12,
    borderRadius: 22,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
  },
  appIcon: { width: 40, height: 40, borderRadius: 10, borderCurve: 'continuous', overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' },
  bullet: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  bulletIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  procRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  procDot: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  answer: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: Radius.lg, borderCurve: 'continuous', borderWidth: 2, alignItems: 'flex-start' },
  answerLabel: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  pageDot: { height: 8, borderRadius: 4 },
  resultCard: { borderRadius: Radius.xl, borderCurve: 'continuous', overflow: 'hidden', padding: 20, gap: 16 },
  resultTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  resultBody: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  resultRing: { padding: 10, borderRadius: 70 },
  focusRow: { gap: 6 },
  focusChip: { backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
});
