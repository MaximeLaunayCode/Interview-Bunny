import { LinearGradient } from 'expo-linear-gradient';
import { Link, router, Stack } from 'expo-router';
import { type ReactNode, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bunny } from '@/components/bunny/Bunny';
import { BunnySays } from '@/components/BunnySays';
import { Card } from '@/components/Card';
import { CarrotRating } from '@/components/Carrot';
import { Icon } from '@/components/Icon';
import { MenuLink } from '@/components/MenuLink';
import { PressableScale } from '@/components/PressableScale';
import { ScoreRing } from '@/components/ScoreRing';
import { SectionHeader } from '@/components/SectionHeader';
import { T } from '@/components/Text';
import { CATEGORIES } from '@/content/questions';
import { TIPS } from '@/content/tips';
import type { Question } from '@/content/types';
import { useQuestionActions } from '@/features/practice/actions';
import { useT } from '@/i18n';
import { carrotsFor } from '@/lib/coach';
import { dayKey, daysUntil, seeded, streak } from '@/lib/dates';
import { haptic } from '@/lib/haptics';
import { bestScore, categoryProgress, displayReadiness, todaysQuestions } from '@/lib/plan';
import { useApp } from '@/store/app';
import { Brand, Radius, useTheme } from '@/theme';

const enter = (i: number) => FadeInDown.delay(80 + i * 70).springify().damping(18);

export default function Today() {
  const { t, lang, L } = useT();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const profile = useApp((s) => s.profile);
  const answers = useApp((s) => s.answers);
  const mastered = useApp((s) => s.mastered);
  const activeDays = useApp((s) => s.activeDays);
  const readTips = useApp((s) => s.readTips);
  const isPro = useApp((s) => s.isPro);
  const [poke, setPoke] = useState(-1);
  const [hop, setHop] = useState(0);

  const now = new Date();
  const today = dayKey(now);
  const picks = useMemo(() => todaysQuestions(profile, answers, mastered), [profile, answers, mastered]);
  const doneToday = useMemo(() => new Set(answers.filter((a) => dayKey(new Date(a.createdAt)) === today).map((a) => a.questionId)), [answers, today]);
  const allDone = picks.length > 0 && picks.every((q) => doneToday.has(q.id));
  const days = daysUntil(profile.interviewDate);
  const streakDays = streak(activeDays);
  const ready = displayReadiness(profile, answers);
  const tip = useMemo(() => {
    const rand = seeded(today);
    const unread = TIPS.filter((x) => !readTips.includes(x.id));
    const pool = unread.length ? unread : TIPS;
    return pool[Math.floor(rand() * pool.length)];
  }, [today, readTips]);
  const progress = useMemo(() => categoryProgress(answers, profile.role), [answers, profile.role]);

  const bubble =
    poke >= 0
      ? t.today.bunnyPokes[poke % t.today.bunnyPokes.length]
      : allDone
        ? t.today.bubbleDone
        : days === null
          ? t.today.bubbleNoDate
          : days < 0
            ? t.today.bubblePast
            : t.today.bubbleCountdown(days);

  const dateCaps = new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' }).format(now).toUpperCase();
  const firstOpen = picks.findIndex((q) => !doneToday.has(q.id));

  return (
    <>
      <Stack.Screen options={{ headerShown: false, title: t.tabs.today }} />
      <ScrollView
        style={{ backgroundColor: theme.background }}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 110 }]}
        contentInsetAdjustmentBehavior="never">
        <Animated.View entering={enter(0)} style={styles.header}>
          <View style={{ flex: 1 }}>
            <T variant="footnoteBold" tone="secondary">
              {dateCaps}
            </T>
            <T variant="largeTitle" accessibilityRole="header">
              {t.today.greeting(profile.name, now.getHours())}
            </T>
          </View>
          <Link href="/me" asChild>
            <PressableScale feedback="light" scaleTo={0.9} accessibilityLabel={t.me.title} style={StyleSheet.flatten([styles.avatar, { backgroundColor: theme.tintSoft }])}>
              <T variant="title3" color={theme.tint}>
                {(profile.name || '🐰').slice(0, 1).toUpperCase()}
              </T>
            </PressableScale>
          </Link>
        </Animated.View>

        <Animated.View entering={enter(1)}>
          <BunnySays
            text={bubble}
            mood={allDone ? 'proud' : days === 0 ? 'love' : poke >= 0 ? 'wink' : 'happy'}
            size={96}
            hop={hop}
            bubbleSize="large"
            onBunnyPress={() => {
              haptic.soft();
              setHop((h) => h + 1);
              setPoke((p) => p + 1);
            }}
          />
        </Animated.View>

        <Animated.View entering={enter(2)} style={styles.tiles}>
          <Tile
            onPress={() => router.push('/interview-date')}
            color={Brand.indigo}
            top={
              days === null ? (
                <Icon ios="calendar.badge.plus" md="event" size={26} color={theme.accent} />
              ) : (
                <T variant="title1" color={theme.accent}>
                  {days <= 0 ? '🎉' : days}
                </T>
              )
            }
            label={days === null ? t.today.setDate : days === 0 ? t.today.today : days === 1 ? t.today.dayLeft : days < 0 ? t.me.interview : t.today.daysLeft}
          />
          <Tile
            color={Brand.carrot}
            top={
              <T variant="title1" color={theme.tint}>
                {streakDays}
                <T variant="title3">🔥</T>
              </T>
            }
            label={t.today.streak}
          />
          <Tile color={Brand.mint} top={<ScoreRing value={ready} size={44} stroke={5} colors={['#7BE0A8', Brand.mint]} suffix="%" animate={false} />} label={t.today.readiness} />
        </Animated.View>

        <Animated.View entering={enter(3)}>
          <SectionHeader title={t.today.todaysThree} subtitle={t.today.todaysThreeSub} />
        </Animated.View>
        <View style={{ gap: 10, marginTop: -8 }}>
          {picks.map((q, i) => (
            <Animated.View key={q.id} entering={enter(4 + i)}>
              <TodayCard
                question={q}
                index={i}
                done={doneToday.has(q.id)}
                next={i === firstOpen}
                best={bestScore(answers, q.id)}
                queue={picks
                  .slice(i + 1)
                  .filter((x) => !doneToday.has(x.id))
                  .map((x) => x.id)}
              />
            </Animated.View>
          ))}
        </View>

        <Animated.View entering={enter(7)}>
          <MockCard isPro={isPro} />
        </Animated.View>

        <Animated.View entering={enter(8)} style={{ gap: 12 }}>
          <SectionHeader title={t.today.tipOfDay} />
          <Link href={{ pathname: '/today/tip/[id]', params: { id: tip.id } }} asChild>
            <PressableScale scaleTo={0.98} accessibilityRole="link">
              <Card style={styles.tip}>
                <View style={[styles.tipEmoji, { backgroundColor: `${tip.color}22` }]}>
                  <T style={{ fontSize: 30, lineHeight: 36 }}>{tip.emoji}</T>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <T variant="headline">{L(tip.title)}</T>
                  <T variant="subhead" tone="secondary" numberOfLines={2}>
                    {L(tip.subtitle)}
                  </T>
                  <T variant="footnoteBold" color={tip.color} style={{ marginTop: 4 }}>
                    {t.playbook.readTime(tip.minutes)}
                  </T>
                </View>
                <Icon ios="chevron.right" md="chevron_right" size={14} color={theme.textTertiary} weight="semibold" />
              </Card>
            </PressableScale>
          </Link>
        </Animated.View>

        <Animated.View entering={enter(9)} style={{ gap: 12 }}>
          <SectionHeader title={t.today.progress} action={t.today.seeAll} onAction={() => router.push('/practice')} />
          <Card style={{ gap: 14 }}>
            {CATEGORIES.filter((c) => progress.has(c.id)).map((c) => {
              const p = progress.get(c.id)!;
              return (
                <View key={c.id} style={{ gap: 6 }}>
                  <View style={styles.progressHead}>
                    <T variant="subheadBold">
                      {c.emoji} {L(c.title)}
                    </T>
                    <T variant="footnote" tone="secondary">
                      {p.done}/{p.total}
                    </T>
                  </View>
                  <View style={[styles.track, { backgroundColor: theme.fill }]}>
                    <View style={[styles.fill, { width: `${Math.max(3, (p.done / p.total) * 100)}%`, backgroundColor: c.color }]} />
                  </View>
                </View>
              );
            })}
          </Card>
        </Animated.View>
      </ScrollView>
    </>
  );
}

function Tile({ top, label, color, onPress }: { top: ReactNode; label: string; color: string; onPress?: () => void }) {
  const theme = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      disabled={!onPress}
      dimWhenDisabled={false}
      feedback="light"
      scaleTo={0.95}
      style={[styles.tile, { backgroundColor: theme.card, shadowColor: theme.shadow, shadowOpacity: theme.scheme === 'dark' ? 0 : 0.06 }]}
      accessibilityLabel={label}>
      <View style={[styles.tileGlow, { backgroundColor: color, opacity: theme.scheme === 'dark' ? 0.22 : 0.12 }]} />
      <View style={styles.tileTop}>{top}</View>
      <T variant="caption" tone="secondary" center numberOfLines={2}>
        {label}
      </T>
    </PressableScale>
  );
}

function TodayCard({ question, index, done, next, best, queue }: { question: Question; index: number; done: boolean; next: boolean; best: number | null; queue: string[] }) {
  const { t, L } = useT();
  const theme = useTheme();
  const cat = CATEGORIES.find((c) => c.id === question.category)!;
  const actions = useQuestionActions(question);
  return (
    <MenuLink
      href={{ pathname: '/session/[id]', params: { id: question.id, queue: queue.join(',') } }}
      actions={actions}
      title={L(question.text)}
      preview={false}
      accessibilityLabel={L(question.text)}>
      <Card style={[styles.qCard, next && { borderWidth: 2, borderColor: theme.tint }]}>
        <View style={[styles.qNum, { backgroundColor: done ? theme.success : next ? theme.tint : theme.fill }]}>
          {done ? (
            <Icon ios="checkmark" md="check" size={16} color="#fff" weight="bold" />
          ) : (
            <T variant="headlineRounded" color={next ? '#fff' : theme.textSecondary}>
              {index + 1}
            </T>
          )}
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <T variant="footnoteBold" color={cat.color}>
            {cat.emoji} {L(cat.title)}
          </T>
          <T variant="headline" style={done && { color: theme.textSecondary }}>
            {L(question.text)}
          </T>
          {best !== null && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
              <CarrotRating value={carrotsFor(best)} size={14} gap={1} />
              <T variant="caption" tone="secondary">
                {t.practice.best} {best}
              </T>
            </View>
          )}
        </View>
        {next ? (
          <View style={[styles.play, { backgroundColor: theme.tint }]}>
            <Icon ios="play.fill" md="play_arrow" size={14} color="#fff" />
          </View>
        ) : (
          <Icon ios="chevron.right" md="chevron_right" size={14} color={theme.textTertiary} weight="semibold" />
        )}
      </Card>
    </MenuLink>
  );
}

function MockCard({ isPro }: { isPro: boolean }) {
  const { t, lang } = useT();
  const tie = useApp((s) => s.settings.tie);
  return (
    <Link href="/mock" asChild>
      <PressableScale scaleTo={0.97} feedback="medium" accessibilityRole="button" accessibilityLabel={t.today.mockTitle}>
        <LinearGradient colors={['#6E64FF', '#4B3FD8', '#2E2391']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.mock}>
          <View style={[styles.bubbleDeco, { width: 180, height: 180, right: -40, top: -60 }]} />
          <View style={[styles.bubbleDeco, { width: 90, height: 90, left: -30, bottom: -30 }]} />
          <View style={{ flex: 1, gap: 6 }}>
            <View style={styles.mockTag}>
              <Icon ios="person.2.wave.2.fill" md="groups" size={12} color="#fff" />
              <T variant="caption" color="#fff" style={{ fontWeight: '800' }}>
                {lang === 'fr' ? 'SIMULATION' : 'REHEARSAL'}
              </T>
            </View>
            <T variant="title2" color="#fff">
              {t.today.mockTitle}
            </T>
            <T variant="subhead" color="rgba(255,255,255,0.8)">
              {t.today.mockSub(isPro ? 5 : 3, isPro ? 12 : 6)}
            </T>
            <View style={styles.mockCta}>
              <T variant="subheadBold" color={Brand.indigoDeep}>
                {t.today.mockCta}
              </T>
              <Icon ios="arrow.right" md="arrow_forward" size={13} color={Brand.indigoDeep} weight="bold" />
            </View>
          </View>
          <Bunny size={112} mood="focus" tie={tie === 'indigo' ? 'carrot' : tie} />
        </LinearGradient>
      </PressableScale>
    </Link>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, gap: 22 },
  header: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  tiles: { flexDirection: 'row', gap: 10 },
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: Radius.lg,
    borderCurve: 'continuous',
    overflow: 'hidden',
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
  },
  tileGlow: { position: 'absolute', width: 90, height: 90, borderRadius: 45, top: -40, right: -30 },
  tileTop: { height: 44, alignItems: 'center', justifyContent: 'center' },
  qCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  qNum: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  play: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingLeft: 2 },
  mock: { borderRadius: Radius.xl, borderCurve: 'continuous', padding: 20, paddingRight: 8, flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  bubbleDeco: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)' },
  mockTag: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  mockCta: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999, marginTop: 8 },
  tip: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  tipEmoji: { width: 60, height: 60, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  progressHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
});
