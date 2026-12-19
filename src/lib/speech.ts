import * as Speech from 'expo-speech';

import type { Lang } from '@/content/types';
import { getApp } from '@/store/app';

/** Bunny reads questions aloud with the system voice, so practice feels like a real interview. */
export function speak(text: string, lang: Lang, opts: { force?: boolean; onDone?: () => void } = {}) {
  if (!opts.force && !getApp().settings.voice) return;
  try {
    Speech.stop();
    Speech.speak(text, { language: lang === 'fr' ? 'fr-FR' : 'en-US', rate: 0.98, pitch: 1.08, onDone: opts.onDone });
  } catch {}
}

export function stopSpeaking() {
  try {
    Speech.stop();
  } catch {}
}
