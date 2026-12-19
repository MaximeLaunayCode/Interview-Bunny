import { useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useApp } from '@/store/app';

import { Bunny, type BunnyMood } from './bunny/Bunny';
import { SpeechBubble } from './SpeechBubble';

type Props = {
  text: string;
  mood?: BunnyMood;
  size?: number;
  hop?: number;
  wave?: boolean;
  speed?: number;
  style?: StyleProp<ViewStyle>;
  onBunnyPress?: () => void;
  bubbleSize?: 'regular' | 'large';
};

/** Bunny + speech bubble, side by side. Bunny's mouth moves while the bubble types. */
export function BunnySays({ text, mood = 'happy', size = 86, hop, wave, speed, style, onBunnyPress, bubbleSize }: Props) {
  const [talking, setTalking] = useState(false);
  const tie = useApp((s) => s.settings.tie);
  return (
    <View style={[styles.row, style]}>
      <Bunny size={size} mood={mood} talking={talking} hop={hop} wave={wave} tie={tie} onPress={onBunnyPress} />
      <View style={styles.bubble}>
        <SpeechBubble text={text} onTalkingChange={setTalking} speed={speed} size={bubbleSize} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  bubble: { flex: 1, alignItems: 'flex-start' },
});
