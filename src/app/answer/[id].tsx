import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { showActionSheet } from '@/components/ActionSheet';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { CarrotRating } from '@/components/Carrot';
import { GlassIconButton } from '@/components/Glass';
import { Icon } from '@/components/Icon';
import { ModalHeader } from '@/components/ModalHeader';
import { PressableScale } from '@/components/PressableScale';
import { ScoreRing } from '@/components/ScoreRing';
import { T } from '@/components/Text';
import { QUESTION_BY_ID } from '@/content/questions';
import { CategoryPill } from '@/features/session/AnswerFlow';
import { FeedbackView } from '@/features/session/FeedbackView';
import { useT } from '@/i18n';
import { analyzeAnswer, carrotsFor } from '@/lib/coach';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/store/app';
import { useTheme } from '@/theme';

/** A past answer, re-opened from history. Typed answers get their full coaching again. */
export default function AnswerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const answer = useApp((s) => s.answers.find((a) => a.id === id));
  const deleteAnswer = useApp((s) => s.deleteAnswer);
  const { t, lang, L } = useT();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const question = answer ? QUESTION_BY_ID[answer.questionId] : undefined;
  const feedback = useMemo(() => (answer && question && answer.text ? analyzeAnswer(answer.text, question, lang) : null), [answer, question, lang]);

  if (!answer || !question) return <View style={{ flex: 1, backgroundColor: theme.background }} />;

  const remove = () =>
    showActionSheet({
      title: t.me.deleteAnswer,
      cancel: t.common.cancel,
      actions: [
        {
          title: t.common.delete,
          ios: 'trash',
          md: 'delete',
          destructive: true,
          onPress: () => {
            haptic.warning();
            router.back();
            setTimeout(() => deleteAnswer(answer.id), 300);
          },
        },
      ],
    });

  const when = new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(answer.createdAt);

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ModalHeader onClose={() => router.back()} title={when} right={<GlassIconButton ios="trash" md="delete" color={theme.danger} label={t.me.deleteAnswer} onPress={remove} size={40} />} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}>
        <CategoryPill question={question} />
        <T variant="title2">{L(question.text)}</T>
        {feedback ? (
          <FeedbackView feedback={feedback} question={question} answerText={answer.text} animate={false} />
        ) : (
          <Card style={styles.voice}>
            <ScoreRing value={answer.score} size={96} stroke={10} animate={false} />
            <View style={{ flex: 1, gap: 8 }}>
              <CarrotRating value={carrotsFor(answer.score)} size={24} gap={2} />
              <T variant="subhead" tone="secondary">
                🎙️ {t.session.voiceMode} · {t.common.seconds(answer.durationSec)}
              </T>
              {answer.audioUri ? <Playback uri={answer.audioUri} /> : null}
            </View>
          </Card>
        )}
        <Button
          title={t.common.tryAgain}
          variant="tinted"
          icon={{ ios: 'arrow.counterclockwise', md: 'replay' }}
          onPress={() => {
            router.back();
            setTimeout(() => router.push({ pathname: '/session/[id]', params: { id: question.id } }), 350);
          }}
        />
      </ScrollView>
    </View>
  );
}

function Playback({ uri }: { uri: string }) {
  const { t } = useT();
  const theme = useTheme();
  const player = useAudioPlayer({ uri });
  const status = useAudioPlayerStatus(player);
  const progress = status.duration ? status.currentTime / status.duration : 0;
  return (
    <View style={styles.play}>
      <PressableScale
        feedback="light"
        accessibilityLabel={status.playing ? t.session.pause : t.session.play}
        onPress={() => {
          if (status.playing) return player.pause();
          if (status.didJustFinish || progress >= 0.99) player.seekTo(0);
          player.play();
        }}
        style={[styles.playBtn, { backgroundColor: theme.tint }]}>
        <Icon ios={status.playing ? 'pause.fill' : 'play.fill'} md={status.playing ? 'pause' : 'play_arrow'} size={14} color="#fff" />
      </PressableScale>
      <View style={[styles.track, { backgroundColor: theme.fill }]}>
        <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: theme.tint }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingTop: 8, gap: 16 },
  voice: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  play: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  playBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  track: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4 },
});
