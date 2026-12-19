import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import type { BunnyMood } from '@/components/bunny/Bunny';
import { BunnySays } from '@/components/BunnySays';
import { Card } from '@/components/Card';
import { CarrotRating } from '@/components/Carrot';
import { Confetti } from '@/components/Confetti';
import { Icon } from '@/components/Icon';
import { ScoreRing } from '@/components/ScoreRing';
import { T } from '@/components/Text';
import type { Question } from '@/content/types';
import { useT } from '@/i18n';
import type { Feedback } from '@/lib/coach';
import { haptic } from '@/lib/haptics';
import { Brand, Radius, useTheme } from '@/theme';

const MOOD_BY_CARROTS: Record<number, BunnyMood> = { 1: 'worried', 2: 'focus', 3: 'happy', 4: 'joy', 5: 'love' };

export function FeedbackView({ feedback, question, answerText, animate = true }: { feedback: Feedback; question: Question; answerText?: string; animate?: boolean }) {
  const { t, L } = useT();
  const theme = useTheme();
  const [hop, setHop] = useState(0);
  useEffect(() => {
    if (!animate) return;
    if (feedback.carrots >= 4) haptic.success();
    else if (feedback.carrots <= 2) haptic.warning();
    else haptic.medium();
    const id = setTimeout(() => setHop((h) => h + 1), 1300);
    return () => clearTimeout(id);
  }, [animate, feedback.carrots]);
  const goods = useMemo(() => feedback.items.filter((i) => i.kind === 'good'), [feedback]);
  const improves = useMemo(() => feedback.items.filter((i) => i.kind === 'improve'), [feedback]);
  const enter = (i: number) => (animate ? FadeInDown.delay(250 + i * 90).springify().damping(18) : undefined);

  return (
    <View style={{ gap: 16 }}>
      {animate && feedback.carrots === 5 && <Confetti />}
      <BunnySays text={feedback.headline} mood={MOOD_BY_CARROTS[feedback.carrots]} hop={hop} size={84} bubbleSize="large" />

      <Animated.View entering={enter(0)}>
        <Card style={styles.scoreCard}>
          <ScoreRing value={feedback.score} size={104} stroke={11} animate={animate} />
          <View style={{ flex: 1, gap: 8 }}>
            <CarrotRating value={feedback.carrots} size={26} gap={2} animate={animate} />
            <T variant="subhead" tone="secondary">
              {feedback.summary}
            </T>
          </View>
        </Card>
      </Animated.View>

      {feedback.beats.length > 0 && (
        <Animated.View entering={enter(1)}>
          <View style={styles.beats}>
            {feedback.beats.map((b) => (
              <View key={b.label} style={[styles.beat, { backgroundColor: b.hit ? theme.successSoft : theme.fill }]}>
                <View style={[styles.beatDot, { backgroundColor: b.hit ? theme.success : theme.fillStrong }]}>
                  {b.hit ? <Icon ios="checkmark" md="check" size={10} color="#fff" weight="bold" /> : null}
                </View>
                <T variant="footnoteBold" color={b.hit ? theme.success : theme.textSecondary}>
                  {b.label}
                </T>
              </View>
            ))}
          </View>
        </Animated.View>
      )}

      {goods.length > 0 && (
        <Animated.View entering={enter(2)}>
          <Card style={{ gap: 14 }}>
            <View style={styles.sectionHead}>
              <Icon ios="hand.thumbsup.fill" md="thumb_up" size={16} color={theme.success} />
              <T variant="headlineRounded">{t.session.whatWorked}</T>
            </View>
            {goods.map((g) => (
              <View key={g.title} style={styles.item}>
                <T style={styles.itemEmoji}>{g.emoji}</T>
                <View style={{ flex: 1, gap: 2 }}>
                  <T variant="headline">{g.title}</T>
                  <T variant="subhead" tone="secondary">
                    {g.detail}
                  </T>
                </View>
              </View>
            ))}
          </Card>
        </Animated.View>
      )}

      {improves.length > 0 && (
        <Animated.View entering={enter(3)}>
          <Card style={{ gap: 14 }}>
            <View style={styles.sectionHead}>
              <Icon ios="sparkles" md="auto_awesome" size={16} color={theme.tint} />
              <T variant="headlineRounded">{t.session.tryThis}</T>
            </View>
            {improves.map((g) => (
              <View key={g.title} style={styles.item}>
                <T style={styles.itemEmoji}>{g.emoji}</T>
                <View style={{ flex: 1, gap: 2 }}>
                  <T variant="headline">{g.title}</T>
                  <T variant="subhead" tone="secondary">
                    {g.detail}
                  </T>
                </View>
              </View>
            ))}
          </Card>
        </Animated.View>
      )}

      <Animated.View entering={enter(4)}>
        <View style={[styles.blueprint, { backgroundColor: theme.accentSoft }]}>
          <T variant="captionCaps" tone="accent">
            {t.session.structureTitle}
          </T>
          {feedback.template.map((line, i) => (
            <View key={line} style={styles.bpRow}>
              <View style={[styles.bpNum, { backgroundColor: theme.accent }]}>
                <T variant="caption" color="#fff" style={{ fontWeight: '800' }}>
                  {i + 1}
                </T>
              </View>
              <T variant="subhead" style={{ flex: 1 }}>
                {line}
              </T>
            </View>
          ))}
        </View>
      </Animated.View>

      {(feedback.stats.words > 0 || feedback.stats.speakingSec > 0) && (
        <Animated.View entering={enter(5)} style={styles.stats}>
          {feedback.stats.words > 0 && <Stat value={feedback.stats.words} label={t.session.statsWords} />}
          <Stat value={`${feedback.stats.speakingSec}s`} label={t.session.statsTime} />
          {feedback.stats.words > 0 && <Stat value={feedback.stats.fillers} label={t.session.statsFillers} warn={feedback.stats.fillers > 1} />}
        </Animated.View>
      )}

      {answerText ? (
        <Animated.View entering={enter(6)}>
          <Card style={{ gap: 6 }}>
            <T variant="captionCaps" tone="tertiary">
              {t.session.yourAnswer}
            </T>
            <T variant="callout">{answerText}</T>
          </Card>
        </Animated.View>
      ) : null}

      {question.sample ? (
        <Animated.View entering={enter(7)}>
          <Card style={{ gap: 6, borderWidth: 1.5, borderColor: theme.tintSoft }}>
            <T variant="captionCaps" tone="tint">
              🐰 {t.practice.sample}
            </T>
            <T variant="callout">{L(question.sample)}</T>
          </Card>
        </Animated.View>
      ) : null}
    </View>
  );
}

function Stat({ value, label, warn }: { value: string | number; label: string; warn?: boolean }) {
  const theme = useTheme();
  return (
    <View style={[styles.stat, { backgroundColor: theme.card }]}>
      <T variant="title2" color={warn ? Brand.carrot : undefined}>
        {value}
      </T>
      <T variant="caption" tone="secondary">
        {label}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  scoreCard: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  beats: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  beat: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 7, borderRadius: 12 },
  beatDot: { width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  item: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  itemEmoji: { fontSize: 22, lineHeight: 26, width: 28, textAlign: 'center' },
  blueprint: { borderRadius: Radius.lg, borderCurve: 'continuous', padding: 16, gap: 10 },
  bpRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  bpNum: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: Radius.md, borderCurve: 'continuous' },
});
