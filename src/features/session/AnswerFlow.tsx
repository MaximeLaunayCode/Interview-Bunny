import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';

import { BunnySays } from '@/components/BunnySays';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { Segmented } from '@/components/Segmented';
import { T } from '@/components/Text';
import { CATEGORIES } from '@/content/questions';
import type { Question } from '@/content/types';
import { useT } from '@/i18n';
import { analyzeAnswer, analyzeSelfCheck, type Feedback, SELF_CHECK } from '@/lib/coach';
import { haptic } from '@/lib/haptics';
import { speak, stopSpeaking } from '@/lib/speech';
import { Radius, Type, useTheme } from '@/theme';

import { VoiceRecorder } from './VoiceRecorder';

export type AnswerResult = { feedback: Feedback; text: string; mode: 'text' | 'voice'; seconds: number; audioUri?: string };

export function CategoryPill({ question }: { question: Question }) {
  const { L } = useT();
  const cat = CATEGORIES.find((c) => c.id === question.category)!;
  return (
    <View style={[styles.pill, { backgroundColor: `${cat.color}22` }]}>
      <T variant="footnoteBold" color={cat.color}>
        {cat.emoji} {L(cat.title)}
      </T>
    </View>
  );
}

/** Bunny asks the question (aloud if enabled), you answer by typing or speaking, then Bunny reads it. */
export function AnswerFlow({ question, onSubmit, submitLabel }: { question: Question; onSubmit: (r: AnswerResult) => void; submitLabel?: string }) {
  const { t, lang, L } = useT();
  const theme = useTheme();
  const [mode, setMode] = useState<'text' | 'voice'>('text');
  const [text, setText] = useState('');
  const [hint, setHint] = useState(false);
  const [voice, setVoice] = useState<{ uri: string | null; seconds: number } | null>(null);
  const [checked, setChecked] = useState<string[]>([]);
  const [thinking, setThinking] = useState(false);
  const [started] = useState(() => Date.now());

  useEffect(() => {
    const id = setTimeout(() => speak(L(question.text), lang), 450);
    return () => {
      clearTimeout(id);
      stopSpeaking();
    };
  }, [question.id, lang, L, question.text]);

  const deferred = useDeferredValue(text);
  const live = useMemo(() => (deferred.trim().length > 20 ? analyzeAnswer(deferred, question, lang) : null), [deferred, question, lang]);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const spoken = Math.round((words / (lang === 'fr' ? 150 : 140)) * 60);
  const canSubmit = mode === 'text' ? words >= 5 : !!voice;

  const submit = () => {
    stopSpeaking();
    setThinking(true);
    haptic.light();
    setTimeout(() => {
      const seconds = mode === 'voice' ? voice?.seconds ?? 0 : Math.round((Date.now() - started) / 1000);
      const feedback = mode === 'text' ? analyzeAnswer(text, question, lang) : analyzeSelfCheck(checked, question, lang, voice?.seconds ?? 0);
      onSubmit({ feedback, text: mode === 'text' ? text.trim() : '', mode, seconds: mode === 'text' ? spoken : seconds, audioUri: voice?.uri ?? undefined });
    }, 1400);
  };

  if (thinking) {
    return (
      <Animated.View entering={FadeIn} style={styles.thinking}>
        <BunnySays text={t.session.thinking} mood="think" size={110} />
      </Animated.View>
    );
  }

  const beats = live?.beats ?? [];
  return (
    <Animated.View entering={FadeInDown.springify().damping(18)} style={{ gap: 16 }}>
      <CategoryPill question={question} />
      <BunnySays text={L(question.text)} mood="focus" size={80} bubbleSize="large" />

      <Animated.View layout={LinearTransition.springify().damping(18)}>
        <PressableScale
          onPress={() => setHint((h) => !h)}
          feedback="selection"
          scaleTo={0.98}
          style={[styles.hint, { backgroundColor: theme.warningSoft }]}
          accessibilityRole="button"
          accessibilityState={{ expanded: hint }}>
          <View style={styles.hintHead}>
            <T variant="subheadBold">💡 {t.practice.whatTheyAsk}</T>
            <Icon ios={hint ? 'chevron.up' : 'chevron.down'} md={hint ? 'expand_less' : 'expand_more'} size={14} color={theme.textSecondary} weight="semibold" />
          </View>
          {hint && (
            <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(120)} style={{ gap: 8, marginTop: 8 }}>
              <T variant="subhead">{L(question.why)}</T>
              {question.tips.map((tip) => (
                <T key={tip.en} variant="subhead" tone="secondary">
                  • {L(tip)}
                </T>
              ))}
            </Animated.View>
          )}
        </PressableScale>
      </Animated.View>

      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { value: 'text', label: t.session.typeMode, icon: { ios: 'keyboard', md: 'keyboard' } },
          { value: 'voice', label: t.session.voiceMode, icon: { ios: 'mic.fill', md: 'mic' } },
        ]}
      />

      {mode === 'text' ? (
        <Animated.View key="text" entering={FadeIn.duration(220)} style={{ gap: 10 }}>
          <Card padded={false} style={styles.editor}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={t.session.placeholder}
              placeholderTextColor={theme.textTertiary}
              multiline
              textAlignVertical="top"
              style={[Type.body, styles.input, { color: theme.text }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
              selectionColor={theme.tint}
              accessibilityLabel={t.session.placeholder}
            />
            <View style={[styles.meta, { borderTopColor: theme.separator }]}>
              <T variant="footnote" tone="secondary">
                {t.session.words(words)} · {t.session.spoken(spoken)}
              </T>
              {beats.length > 0 && (
                <View style={{ flexDirection: 'row', gap: 4 }}>
                  {beats.map((b) => (
                    <View key={b.label} style={[styles.liveBeat, { backgroundColor: b.hit ? theme.success : theme.fill }]}>
                      <T variant="caption" color={b.hit ? '#fff' : theme.textTertiary} style={{ fontWeight: '800' }}>
                        {b.key}
                      </T>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </Card>
        </Animated.View>
      ) : (
        <Animated.View key="voice" entering={FadeIn.duration(220)} style={{ gap: 14 }}>
          <VoiceRecorder
            onRecorded={(uri, seconds) => setVoice({ uri, seconds })}
            onReset={() => {
              setVoice(null);
              setChecked([]);
            }}
          />
          {voice && (
            <Animated.View entering={FadeInDown.springify().damping(18)}>
              <Card style={{ gap: 4 }}>
                <T variant="headlineRounded">{t.session.selfCheckTitle}</T>
                <T variant="footnote" tone="secondary" style={{ marginBottom: 6 }}>
                  {t.session.selfCheckSub}
                </T>
                {SELF_CHECK.map((c) => {
                  const on = checked.includes(c.id);
                  return (
                    <PressableScale
                      key={c.id}
                      feedback="selection"
                      scaleTo={0.98}
                      onPress={() => setChecked((x) => (on ? x.filter((i) => i !== c.id) : [...x, c.id]))}
                      style={styles.checkRow}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: on }}>
                      <View style={[styles.check, { borderColor: on ? theme.success : theme.fillStrong, backgroundColor: on ? theme.success : 'transparent' }]}>
                        {on && <Icon ios="checkmark" md="check" size={12} color="#fff" weight="bold" />}
                      </View>
                      <T variant="callout" style={{ flex: 1 }}>
                        {c[lang]}
                      </T>
                    </PressableScale>
                  );
                })}
              </Card>
            </Animated.View>
          )}
        </Animated.View>
      )}

      <Button title={submitLabel ?? t.session.getFeedback} onPress={submit} disabled={!canSubmit} icon={{ ios: 'sparkles', md: 'auto_awesome' }} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  thinking: { flex: 1, minHeight: 420, justifyContent: 'center' },
  hint: { padding: 14, borderRadius: Radius.lg, borderCurve: 'continuous' },
  hintHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  editor: { overflow: 'hidden' },
  input: { minHeight: 190, padding: 16, paddingTop: 16 },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderTopWidth: StyleSheet.hairlineWidth },
  liveBeat: { width: 22, height: 22, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  check: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
