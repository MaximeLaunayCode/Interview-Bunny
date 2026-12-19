import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { T } from '@/components/Text';
import { useT } from '@/i18n';
import { haptic } from '@/lib/haptics';
import { stopSpeaking } from '@/lib/speech';
import { Brand, useTheme } from '@/theme';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/**
 * Voice practice: a big mic button whose halo breathes with your voice (live metering),
 * a running timer, then playback so you can hear yourself like the recruiter would.
 */
export function VoiceRecorder({ onRecorded, onReset }: { onRecorded: (uri: string | null, seconds: number) => void; onReset: () => void }) {
  const { t } = useT();
  const theme = useTheme();
  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const state = useAudioRecorderState(recorder, 80);
  const [uri, setUri] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const player = useAudioPlayer(uri ? { uri } : null);
  const status = useAudioPlayerStatus(player);

  const level = useSharedValue(0);
  const breathe = useSharedValue(1);
  useEffect(() => {
    // Metering is in dBFS (-160…0). Map the speaking range to 0…1 for the halo.
    const db = state.metering ?? -60;
    level.value = withSpring(state.isRecording ? Math.max(0, Math.min(1, (db + 55) / 45)) : 0, { damping: 14, stiffness: 200 });
  }, [state.metering, state.isRecording, level]);
  useEffect(() => {
    breathe.value = state.isRecording ? withRepeat(withSequence(withTiming(1.08, { duration: 900 }), withTiming(1, { duration: 900 })), -1) : withTiming(1);
  }, [state.isRecording, breathe]);

  const ring1 = useAnimatedStyle(() => ({ transform: [{ scale: breathe.value + level.value * 0.35 }], opacity: 0.25 + level.value * 0.3 }));
  const ring2 = useAnimatedStyle(() => ({ transform: [{ scale: 1 + breathe.value * 0.1 + level.value * 0.7 }], opacity: 0.12 + level.value * 0.2 }));

  const start = async () => {
    stopSpeaking();
    setError(null);
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) {
        setError(t.session.micDenied);
        haptic.error();
        return;
      }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      haptic.medium();
    } catch {
      setError(Platform.OS === 'web' ? t.session.micUnavailable : t.session.micDenied);
    }
  };

  const stop = async () => {
    const secs = Math.round(state.durationMillis / 1000);
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => {});
    haptic.success();
    setSeconds(secs);
    setUri(recorder.uri);
    setDone(true);
    onRecorded(recorder.uri, secs);
  };

  const reset = () => {
    haptic.light();
    player.pause();
    setUri(null);
    setDone(false);
    setSeconds(0);
    onReset();
  };

  if (done) {
    const progress = status.duration ? status.currentTime / status.duration : 0;
    return (
      <Animated.View entering={FadeIn}>
        <Card style={{ gap: 14 }}>
          <T variant="subheadBold" tone="secondary">
            ✅ {t.session.recorded}
          </T>
          <View style={styles.playRow}>
            <PressableScale
              feedback="light"
              disabled={!uri}
              accessibilityLabel={status.playing ? t.session.pause : t.session.play}
              onPress={() => {
                if (status.playing) return player.pause();
                if (progress >= 0.99 || status.didJustFinish) player.seekTo(0);
                player.play();
              }}
              style={[styles.playBtn, { backgroundColor: theme.tint }]}>
              <Icon ios={status.playing ? 'pause.fill' : 'play.fill'} md={status.playing ? 'pause' : 'play_arrow'} size={18} color="#fff" />
            </PressableScale>
            <View style={[styles.track, { backgroundColor: theme.fill }]}>
              <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: theme.tint }]} />
            </View>
            <T variant="footnoteBold" tone="secondary" style={{ fontVariant: ['tabular-nums'] }}>
              {fmt(status.playing ? status.currentTime : seconds)}
            </T>
          </View>
          <PressableScale onPress={reset} feedback="light" style={styles.again} accessibilityRole="button">
            <Icon ios="arrow.counterclockwise" md="replay" size={14} color={theme.tint} weight="semibold" />
            <T variant="subheadBold" color={theme.tint}>
              {t.session.reRecord}
            </T>
          </PressableScale>
        </Card>
      </Animated.View>
    );
  }

  const rec = state.isRecording;
  return (
    <View style={styles.wrap}>
      <View style={styles.micArea}>
        <Animated.View style={[styles.ring, { backgroundColor: rec ? Brand.red : theme.tint }, ring2]} />
        <Animated.View style={[styles.ring, { backgroundColor: rec ? Brand.red : theme.tint }, ring1]} />
        <PressableScale
          onPress={rec ? stop : start}
          feedback="none"
          scaleTo={0.92}
          accessibilityRole="button"
          accessibilityLabel={rec ? t.session.recording : t.session.tapToRecord}
          style={[styles.mic, { backgroundColor: rec ? Brand.red : theme.tint, shadowColor: rec ? Brand.red : theme.tint }]}>
          {rec ? <View style={styles.stopSquare} /> : <Icon ios="mic.fill" md="mic" size={38} color="#fff" />}
        </PressableScale>
      </View>
      <T variant="title2" style={{ fontVariant: ['tabular-nums'], opacity: rec ? 1 : 0.35 }}>
        {fmt(state.durationMillis / 1000)}
      </T>
      <T variant="subhead" tone="secondary" center>
        {error ?? (rec ? t.session.recording : t.session.tapToRecord)}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 10, paddingVertical: 8 },
  micArea: { width: 190, height: 190, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 110, height: 110, borderRadius: 55 },
  mic: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', shadowOpacity: 0.4, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
  stopSquare: { width: 30, height: 30, borderRadius: 8, backgroundColor: '#fff' },
  playRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  playBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  track: { flex: 1, height: 5, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 5 },
  again: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center', padding: 6 },
});
