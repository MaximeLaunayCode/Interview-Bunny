import * as Sharing from 'expo-sharing';
import { type RefObject } from 'react';
import { type HostInstance, Platform, Share } from 'react-native';

/** Share a rendered card as an image when possible (iOS/Android), or fall back to text. */
export async function shareCard(ref: RefObject<HostInstance | null>, message: string) {
  if (Platform.OS !== 'web' && ref.current) {
    try {
      const { captureRef } = await import('react-native-view-shot');
      const uri = await captureRef(ref, { format: 'png', quality: 1, result: 'tmpfile' });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: message, UTI: 'public.png' });
        return;
      }
    } catch {
      // fall through to text sharing
    }
  }
  await shareText(message);
}

export async function shareText(message: string) {
  try {
    if (Platform.OS === 'web') {
      const nav = globalThis.navigator as Navigator | undefined;
      if (nav?.share) await nav.share({ text: message });
      else await nav?.clipboard?.writeText(message);
      return;
    }
    await Share.share({ message });
  } catch {}
}
