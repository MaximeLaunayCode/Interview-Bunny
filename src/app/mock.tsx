import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { type HostInstance, KeyboardAvoidingView, Platform, ScrollView, type ScrollViewInstance, StyleSheet, Switch, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { showActionSheet } from '@/components/ActionSheet';
import { Bunny } from '@/components/bunny/Bunny';
import { BunnySays } from '@/components/BunnySays';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { CarrotRating } from '@/components/Carrot';
import { Confetti } from '@/components/Confetti';
import { Icon } from '@/components/Icon';
import { ModalHeader } from '@/components/ModalHeader';
import { PressableScale } from '@/components/PressableScale';
import { ScoreRing } from '@/components/ScoreRing';
import { T } from '@/components/Text';
import type { Question } from '@/content/types';
import { AnswerFlow, type AnswerResult } from '@/features/session/AnswerFlow';
import { useT } from '@/i18n';
import { carrotsFor } from '@/lib/coach';
import { haptic } from '@/lib/haptics';
import { mockSet } from '@/lib/plan';
import { shareCard } from '@/lib/share';
import { useApp } from '@/store/app';
import { Brand, Radius, useTheme } from '@/theme';

type Length = 3 | 5 | 8;
type Done = { question: Question; result: AnswerResult; answerId: string };

/** A full mock interview: Bunny plays the recruiter, question after question, then a scorecard. */
export default function MockInterview() {
  const { t } = useT();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const role = useApp((s) => s.profile.role);
  const isPro = useApp((s) => s.isPro);
  const addAnswer = useApp((s) => s.addAnswer);
  const [length, setLength] = useState<Length>(isPro ? 5 : 3);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState<Done[]>([]);
  const [between, setBetween] = useState<Done | null>(null);
  const [sessionId] = useState(() => `mock-${Date.now().toString(36)}`);
  const scroll = useRef<ScrollViewInstance>(null);
  const finished = questions !== null && done.length === questions.length && !between;

  const close = () => {
    if (!questions || finished) return router.back();
    showActionSheet({
      title: t.session.discardTitle,
      actions: [{ title: t.session.discard, ios: 'xmark.circle', md: 'close', destructive: true, onPress: () => router.back() }],
      cancel: t.session.keep,
    });
  };

  const start = () => {
    haptic.medium();
    setQuestions(mockSet(role, length));
  };

  const onSubmit = (r: AnswerResult) => {
    const q = questions![index];
    const a = addAnswer({ questionId: q.id, text: r.text, mode: r.mode, durationSec: r.seconds, score: r.feedback.score, audioUri: r.audioUri, sessionId });
    const d = { question: q, result: r, answerId: a.id };
    setDone((x) => [...x, d]);
    setBetween(d);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const next = () => {
    haptic.light();
    setBetween(null);
    setIndex((i) => i + 1);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: theme.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ModalHeader onClose={close} title={t.mock.introTitle}>
        {questions && !finished ? <Progress total={questions.length} done={done.length} label={t.mock.questionOf(Math.min(index + 1, questions.length), questions.length)} /> : undefined}
      </ModalHeader>
      <ScrollView
        ref={scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets>
        {!questions ? (
          <Intro length={length} setLength={setLength} isPro={isPro} onStart={start} />
        ) : finished ? (
          <Summary done={done} />
        ) : between ? (
          <Between d={between} last={done.length === questions.length} onNext={next} />
        ) : (
          <AnswerFlow
            key={questions[index].id}
            question={questions[index]}
            onSubmit={onSubmit}
            submitLabel={index === questions.length - 1 ? t.session.finish : t.session.nextQuestion}
          />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Progress({ total, done, label }: { total: number; done: number; label: string }) {
  const theme = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      <T variant="footnoteBold" tone="secondary">
        {label}
      </T>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {Array.from({ length: total }, (_, i) => (
          <Seg key={i} on={i < done} color={theme.tint} off={theme.fillStrong} />
        ))}
      </View>
    </View>
  );
}

function Seg({ on, color, off }: { on: boolean; color: string; off: string }) {
  const style = useAnimatedStyle(() => ({ width: withSpring(on ? 26 : 16, { damping: 16 }) }));
  return <Animated.View style={[{ height: 5, borderRadius: 3, backgroundColor: on ? color : off }, style]} />;
}

function Intro({ length, setLength, isPro, onStart }: { length: Length; setLength: (l: Length) => void; isPro: boolean; onStart: () => void }) {
  const { t } = useT();
  const theme = useTheme();
  const voice = useApp((s) => s.settings.voice);
  const updateSettings = useApp((s) => s.updateSettings);
  const tie = useApp((s) => s.settings.tie);
  const options: { n: Length; label: string; min: number; pro: boolean }[] = [
    { n: 3, label: t.mock.short, min: 6, pro: false },
    { n: 5, label: t.mock.standard, min: 12, pro: true },
    { n: 8, label: t.mock.long, min: 20, pro: true },
  ];
  return (
    <View style={{ gap: 22 }}>
      <Animated.View entering={FadeInDown.springify().damping(16)} style={{ alignItems: 'center', marginTop: 8 }}>
        <View style={[styles.desk, { backgroundColor: theme.accentSoft }]}>
          <Bunny size={170} mood="happy" wave tie={tie} />
        </View>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(100).springify().damping(18)} style={{ gap: 6 }}>
        <T variant="title1" center>
          {t.mock.introTitle}
        </T>
        <T variant="callout" tone="secondary" center style={{ paddingHorizontal: 12 }}>
          {t.mock.introBubble}
        </T>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(180).springify().damping(18)} style={{ gap: 10 }}>
        <T variant="captionCaps" tone="secondary" style={{ paddingLeft: 4 }}>
          {t.mock.howMany}
        </T>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {options.map((o) => {
            const locked = o.pro && !isPro;
            const selected = length === o.n;
            return (
              <PressableScale
                key={o.n}
                feedback="selection"
                scaleTo={0.95}
                onPress={() => (locked ? router.push('/paywall') : setLength(o.n))}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                style={[styles.len, { backgroundColor: theme.card, borderColor: selected ? theme.tint : 'transparent' }]}>
                {locked && (
                  <View style={[styles.lock, { backgroundColor: theme.accent }]}>
                    <Icon ios="lock.fill" md="lock" size={9} color="#fff" />
                  </View>
                )}
                <T variant="title1" color={selected ? theme.tint : theme.text}>
                  {o.n}
                </T>
                <T variant="subheadBold">{o.label}</T>
                <T variant="caption" tone="secondary">
                  ~{t.common.minutes(o.min)}
                </T>
              </PressableScale>
            );
          })}
        </View>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(240).springify().damping(18)}>
        <Card style={styles.toggle}>
          <Icon ios="speaker.wave.2.fill" md="volume_up" size={18} color={theme.accent} />
          <T variant="body" style={{ flex: 1 }}>
            {t.mock.readQuestions}
          </T>
          <Switch
            value={voice}
            onValueChange={(v) => {
              haptic.selection();
              updateSettings({ voice: v });
            }}
            trackColor={{ true: theme.success, false: theme.fillStrong }}
            thumbColor="#fff"
            ios_backgroundColor={theme.fillStrong}
          />
        </Card>
      </Animated.View>
      <Animated.View entering={FadeInUp.delay(300).springify().damping(18)}>
        <Button title={t.mock.start} onPress={onStart} icon={{ ios: 'play.fill', md: 'play_arrow' }} />
      </Animated.View>
    </View>
  );
}

function Between({ d, last, onNext }: { d: Done; last: boolean; onNext: () => void }) {
  const { t } = useT();
  const f = d.result.feedback;
  return (
    <Animated.View entering={FadeIn.duration(250)} style={{ gap: 20, paddingTop: 30 }}>
      <BunnySays text={f.headline} mood={f.carrots >= 4 ? 'joy' : f.carrots >= 3 ? 'happy' : 'focus'} size={110} bubbleSize="large" />
      <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 22 }}>
        <CarrotRating value={f.carrots} size={34} animate />
        <T variant="subhead" tone="secondary" center>
          {f.summary}
        </T>
      </Card>
      <Button title={last ? t.session.finish : t.session.nextQuestion} onPress={onNext} icon={last ? { ios: 'flag.checkered', md: 'flag' } : { ios: 'arrow.right', md: 'arrow_forward' }} />
    </Animated.View>
  );
}

function Summary({ done }: { done: Done[] }) {
  const { t, L } = useT();
  const theme = useTheme();
  const tie = useApp((s) => s.settings.tie);
  const name = useApp((s) => s.profile.name);
  const score = useMemo(() => Math.round(done.reduce((s, d) => s + d.result.feedback.score, 0) / Math.max(1, done.length)), [done]);
  const card = useRef<HostInstance>(null);
  return (
    <View style={{ gap: 18 }}>
      {score >= 70 && <Confetti />}
      <Animated.View entering={FadeInDown.springify().damping(16)}>
        <View ref={card} collapsable={false}>
          <LinearGradient colors={['#6E64FF', '#4B3FD8', '#2E2391']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.scoreCard}>
            <View style={[styles.deco, { width: 220, height: 220, right: -70, top: -80 }]} />
            <View style={[styles.deco, { width: 120, height: 120, left: -40, bottom: -50 }]} />
            <T variant="captionCaps" color="rgba(255,255,255,0.8)">
              {t.mock.summaryTitle}
            </T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Bunny size={120} mood={score >= 70 ? 'love' : score >= 50 ? 'proud' : 'happy'} tie={tie === 'indigo' ? 'carrot' : tie} hop={1} />
              <View style={{ alignItems: 'center', gap: 4 }}>
                <ScoreRing value={score} size={118} stroke={12} colors={['#FFD36B', Brand.carrot]} labelColor="#fff" trackColor="rgba(255,255,255,0.18)" />
                <T variant="footnoteBold" color="rgba(255,255,255,0.85)">
                  {t.mock.overall}
                </T>
              </View>
            </View>
            <T variant="title3" color="#fff" center>
              {t.mock.summaryBubble(score)}
            </T>
            <T variant="caption" color="rgba(255,255,255,0.7)">
              {name ? `${name} · ` : ''}🐰👔 Interview Bunny
            </T>
          </LinearGradient>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(150).springify().damping(18)}>
        <Card padded={false} style={{ overflow: 'hidden' }}>
          {done.map((d, i) => (
            <PressableScale
              key={d.answerId}
              feedback="selection"
              scaleTo={0.985}
              onPress={() => router.push({ pathname: '/answer/[id]', params: { id: d.answerId } })}
              style={[styles.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.separator }]}>
              <T variant="headlineRounded" tone="tertiary" style={{ width: 20 }}>
                {i + 1}
              </T>
              <T variant="subhead" style={{ flex: 1 }} numberOfLines={2}>
                {L(d.question.text)}
              </T>
              <CarrotRating value={carrotsFor(d.result.feedback.score)} size={13} gap={1} />
              <Icon ios="chevron.right" md="chevron_right" size={12} color={theme.textTertiary} weight="semibold" />
            </PressableScale>
          ))}
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(250).springify().damping(18)} style={{ gap: 10 }}>
        <Button title={t.mock.shareResult} variant="tinted" icon={{ ios: 'square.and.arrow.up', md: 'share' }} onPress={() => shareCard(card, t.mock.shareMessage(score))} />
        <Button title={t.mock.backHome} onPress={() => router.back()} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingTop: 8 },
  desk: { width: 220, height: 220, borderRadius: 110, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 6 },
  len: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 14, borderRadius: Radius.lg, borderCurve: 'continuous', borderWidth: 2 },
  lock: { position: 'absolute', top: 8, right: 8, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  scoreCard: { borderRadius: Radius.xl, borderCurve: 'continuous', padding: 20, alignItems: 'center', gap: 12, overflow: 'hidden' },
  deco: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 13 },
});
