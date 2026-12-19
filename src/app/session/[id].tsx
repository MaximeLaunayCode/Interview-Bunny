import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, type ScrollViewInstance, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { showActionSheet } from '@/components/ActionSheet';
import { Button } from '@/components/Button';
import { GlassIconButton } from '@/components/Glass';
import { ModalHeader } from '@/components/ModalHeader';
import { T } from '@/components/Text';
import { QUESTION_BY_ID } from '@/content/questions';
import { AnswerFlow, type AnswerResult } from '@/features/session/AnswerFlow';
import { FeedbackView } from '@/features/session/FeedbackView';
import { useT } from '@/i18n';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/store/app';
import { useTheme } from '@/theme';

/**
 * One practice rep: Bunny asks, you answer (typed or spoken), Bunny coaches.
 * `queue` carries the remaining question ids when practicing "Today's 3" back to back.
 */
export default function SessionScreen() {
  const { id, queue } = useLocalSearchParams<{ id: string; queue?: string }>();
  const question = QUESTION_BY_ID[id];
  const { t } = useT();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const addAnswer = useApp((s) => s.addAnswer);
  const favorites = useApp((s) => s.favorites);
  const toggleFavorite = useApp((s) => s.toggleFavorite);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const scroll = useRef<ScrollViewInstance>(null);

  const rest = (queue ?? '').split(',').filter(Boolean);
  const total = rest.length;

  if (!question) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background, justifyContent: 'center', padding: 24 }]}>
        <Button title={t.common.close} onPress={() => router.back()} />
      </View>
    );
  }

  const close = () => {
    if (result) return router.back();
    showActionSheet({
      title: t.session.discardTitle,
      actions: [{ title: t.session.discard, ios: 'xmark.circle', md: 'close', destructive: true, onPress: () => router.back() }],
      cancel: t.session.keep,
    });
  };

  const onSubmit = (r: AnswerResult) => {
    addAnswer({ questionId: question.id, text: r.text, mode: r.mode, durationSec: r.seconds, score: r.feedback.score, audioUri: r.audioUri });
    setResult(r);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const next = () => {
    haptic.light();
    const [head, ...tail] = rest;
    router.replace({ pathname: '/session/[id]', params: { id: head, queue: tail.join(',') } });
  };

  const fav = favorites.includes(question.id);

  return (
    <KeyboardAvoidingView style={[styles.root, { backgroundColor: theme.background }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ModalHeader
        onClose={close}
        title={result ? t.session.feedbackFor : t.tabs.practice}
        right={
          <GlassIconButton
            ios={fav ? 'heart.fill' : 'heart'}
            md={fav ? 'favorite' : 'favorite_border'}
            color={fav ? '#FF4D6D' : undefined}
            label={fav ? t.practice.unfavorite : t.practice.favorite}
            onPress={() => (toggleFavorite(question.id) ? haptic.success() : haptic.light())}
            size={40}
          />
        }
      />
      <ScrollView
        ref={scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 120 }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets>
        {result ? (
          <Animated.View key={`fb-${attempt}`} entering={FadeIn.duration(250)}>
            <FeedbackView feedback={result.feedback} question={question} answerText={result.text} />
          </Animated.View>
        ) : (
          <AnswerFlow key={`a-${attempt}`} question={question} onSubmit={onSubmit} />
        )}
      </ScrollView>
      {result && (
        <Animated.View entering={FadeInDown.delay(500).springify().damping(18)} style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 8 }]}>
          <LinearGradient pointerEvents="none" colors={[`${theme.background}00`, theme.background, theme.background]} locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} />
          <Button
            title={t.common.tryAgain}
            variant="secondary"
            full={false}
            style={{ flex: 1 }}
            icon={{ ios: 'arrow.counterclockwise', md: 'replay' }}
            onPress={() => {
              setResult(null);
              setAttempt((a) => a + 1);
            }}
          />
          {total > 0 ? (
            <Button title={t.session.nextQuestion} full={false} style={{ flex: 1.3 }} icon={{ ios: 'arrow.right', md: 'arrow_forward' }} onPress={next} />
          ) : (
            <Button title={t.common.done} full={false} style={{ flex: 1.3 }} icon={{ ios: 'checkmark', md: 'check' }} onPress={() => router.back()} />
          )}
        </Animated.View>
      )}
      {result && total > 0 && (
        <View pointerEvents="none" style={[styles.queue, { bottom: Math.max(insets.bottom, 12) + 74 }]}>
          <T variant="caption" tone="secondary">
            {t.common.questions(total)} ›
          </T>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 18, paddingTop: 8 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: 10, paddingHorizontal: 18, paddingTop: 28 },
  queue: { position: 'absolute', alignSelf: 'center' },
});
