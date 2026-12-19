import { BlurView } from 'expo-blur';
import { Link, router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { showActionSheet } from '@/components/ActionSheet';
import { BunnySays } from '@/components/BunnySays';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { CarrotRating } from '@/components/Carrot';
import { GlassIconButton } from '@/components/Glass';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { T } from '@/components/Text';
import { QUESTION_BY_ID } from '@/content/questions';
import { useQuestionActions } from '@/features/practice/actions';
import { CategoryPill } from '@/features/session/AnswerFlow';
import { useT } from '@/i18n';
import { carrotsFor, templateFor } from '@/lib/coach';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/store/app';
import { Radius, useTheme } from '@/theme';

const enter = (i: number) => FadeInDown.delay(60 + i * 60).springify().damping(18);

export default function QuestionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const question = QUESTION_BY_ID[id] ?? QUESTION_BY_ID['intro-tell'];
  const { t, lang, L } = useT();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const allAnswers = useApp((s) => s.answers);
  const attempts = useMemo(() => allAnswers.filter((a) => a.questionId === question.id), [allAnswers, question.id]);
  const fav = useApp((s) => s.favorites.includes(question.id));
  const toggleFavorite = useApp((s) => s.toggleFavorite);
  const actions = useQuestionActions(question);
  const [revealed, setRevealed] = useState(false);
  const locale = lang === 'fr' ? 'fr-FR' : 'en-US';

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <Stack.Screen
        options={{
          title: '',
          headerTransparent: Platform.OS === 'ios',
          headerBlurEffect: theme.scheme === 'dark' ? 'systemChromeMaterialDark' : 'systemChromeMaterialLight',
          headerRight: () => (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <GlassIconButton
                ios={fav ? 'heart.fill' : 'heart'}
                md={fav ? 'favorite' : 'favorite_border'}
                color={fav ? '#FF4D6D' : undefined}
                label={fav ? t.practice.unfavorite : t.practice.favorite}
                size={36}
                onPress={() => (toggleFavorite(question.id) ? haptic.success() : haptic.light())}
              />
              <GlassIconButton ios="ellipsis" md="more_horiz" label="More" size={36} onPress={() => showActionSheet({ title: L(question.text), actions: actions.slice(2), cancel: t.common.cancel })} />
            </View>
          ),
        }}
      />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 120 }]}>
        <Animated.View entering={enter(0)} style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <CategoryPill question={question} />
            <View style={[styles.level, { backgroundColor: theme.fill }]}>
              <T variant="footnoteBold" tone="secondary">
                {t.practice.level[question.level - 1]}
              </T>
            </View>
          </View>
          <T variant="title1" accessibilityRole="header">
            {L(question.text)}
          </T>
          <View style={{ marginTop: 6 }}>
            <Button title={t.practice.practiceThis} icon={{ ios: 'mic.fill', md: 'mic' }} onPress={() => router.push({ pathname: '/session/[id]', params: { id: question.id } })} />
          </View>
        </Animated.View>

        <Animated.View entering={enter(1)}>
          <Card style={{ gap: 6 }}>
            <T variant="captionCaps" tone="accent">
              🔍 {t.practice.whatTheyAsk}
            </T>
            <T variant="callout">{L(question.why)}</T>
          </Card>
        </Animated.View>

        <Animated.View entering={enter(2)} style={{ gap: 12 }}>
          <BunnySays text={L(question.tips[0])} mood="wink" size={70} />
          {question.tips.length > 1 && (
            <Card style={{ gap: 10 }}>
              <T variant="captionCaps" tone="tint">
                🥕 {t.practice.bunnyTips}
              </T>
              {question.tips.slice(1).map((tip) => (
                <View key={tip.en} style={styles.bullet}>
                  <View style={[styles.dot, { backgroundColor: theme.tint }]} />
                  <T variant="callout" style={{ flex: 1 }}>
                    {L(tip)}
                  </T>
                </View>
              ))}
            </Card>
          )}
        </Animated.View>

        <Animated.View entering={enter(3)}>
          <View style={[styles.blueprint, { backgroundColor: theme.accentSoft }]}>
            <T variant="captionCaps" tone="accent">
              {t.practice.structure}
            </T>
            {templateFor(question.structure, lang).map((line, i) => (
              <View key={line} style={styles.bullet}>
                <View style={[styles.num, { backgroundColor: theme.accent }]}>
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

        {question.keys[lang].length > 0 && (
          <Animated.View entering={enter(4)} style={{ gap: 10 }}>
            <T variant="captionCaps" tone="secondary">
              {t.practice.keyPoints}
            </T>
            <View style={styles.keys}>
              {question.keys[lang].map((k) => (
                <View key={k} style={[styles.key, { backgroundColor: theme.card, borderColor: theme.separator }]}>
                  <T variant="subheadBold">{k}</T>
                </View>
              ))}
            </View>
          </Animated.View>
        )}

        {question.sample && (
          <Animated.View entering={enter(5)}>
            <PressableScale
              onPress={() => setRevealed(true)}
              disabled={revealed}
              dimWhenDisabled={false}
              feedback="medium"
              scaleTo={0.98}
              accessibilityRole="button"
              accessibilityLabel={t.practice.revealSample}>
              <Card style={{ gap: 6, overflow: 'hidden', borderWidth: 1.5, borderColor: theme.tintSoft }}>
                <T variant="captionCaps" tone="tint">
                  🐰 {t.practice.sample}
                </T>
                <T variant="callout" style={!revealed && Platform.OS !== 'ios' ? { opacity: 0.07 } : undefined}>
                  {L(question.sample)}
                </T>
                {!revealed && (
                  <Animated.View exiting={FadeOut} style={[StyleSheet.absoluteFill, styles.veil]}>
                    {Platform.OS === 'ios' && <BlurView intensity={28} tint={theme.scheme === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />}
                    <View style={[styles.peek, { backgroundColor: theme.tint }]}>
                      <Icon ios="eye.fill" md="visibility" size={14} color="#fff" />
                      <T variant="subheadBold" color="#fff">
                        {t.practice.revealSample}
                      </T>
                    </View>
                  </Animated.View>
                )}
              </Card>
            </PressableScale>
          </Animated.View>
        )}

        <Animated.View entering={enter(6)} style={{ gap: 10 }}>
          <T variant="title3">{t.practice.yourAttempts}</T>
          {attempts.length === 0 ? (
            <T variant="subhead" tone="secondary">
              {t.practice.noAttempts}
            </T>
          ) : (
            <View style={[styles.group, { backgroundColor: theme.card }]}>
              {attempts.slice(0, 8).map((a, i) => (
                <Link key={a.id} href={{ pathname: '/answer/[id]', params: { id: a.id } }} asChild>
                  <PressableScale feedback="selection" scaleTo={0.985} style={StyleSheet.flatten([styles.attempt, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.separator }])}>
                    <Icon ios={a.mode === 'voice' ? 'waveform' : 'text.alignleft'} md={a.mode === 'voice' ? 'graphic_eq' : 'notes'} size={16} color={theme.textSecondary} />
                    <View style={{ flex: 1 }}>
                      <T variant="subheadBold">{new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(a.createdAt)}</T>
                      {a.text ? (
                        <T variant="footnote" tone="secondary" numberOfLines={1}>
                          {a.text}
                        </T>
                      ) : null}
                    </View>
                    <CarrotRating value={carrotsFor(a.score)} size={13} gap={1} />
                    <Icon ios="chevron.right" md="chevron_right" size={12} color={theme.textTertiary} weight="semibold" />
                  </PressableScale>
                </Link>
              ))}
            </View>
          )}
        </Animated.View>
        {attempts.length > 0 && <Button variant="tinted" title={t.practice.practiceThis} icon={{ ios: 'mic.fill', md: 'mic' }} onPress={() => router.push({ pathname: '/session/[id]', params: { id: question.id } })} />}
      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 18, paddingTop: Platform.OS === 'ios' ? 8 : 18, gap: 20 },
  level: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  bullet: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  dot: { width: 7, height: 7, borderRadius: 4, marginTop: 8 },
  blueprint: { borderRadius: Radius.lg, borderCurve: 'continuous', padding: 16, gap: 10 },
  num: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  keys: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  key: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth },
  veil: { alignItems: 'center', justifyContent: 'center' },
  peek: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999 },
  group: { borderRadius: Radius.md + 2, borderCurve: 'continuous', overflow: 'hidden' },
  attempt: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
});
