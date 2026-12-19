import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeInDown, FadeInUp, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bunny } from '@/components/bunny/Bunny';
import { Button } from '@/components/Button';
import { Carrot } from '@/components/Carrot';
import { SpeechBubble } from '@/components/SpeechBubble';
import { T } from '@/components/Text';
import { useT } from '@/i18n';
import { useApp } from '@/store/app';
import { Brand, useTheme } from '@/theme';

function Floating({ children, delay, pos, rotate }: { children: React.ReactNode; delay: number; pos: object; rotate: number }) {
  const f = useSharedValue(0);
  useEffect(() => {
    f.value = withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 2200, easing: Easing.inOut(Easing.sin) })), -1));
  }, [delay, f]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: -6 * f.value }, { rotate: `${rotate + f.value * 2}deg` }] }));
  return (
    <Animated.View entering={FadeInUp.delay(500 + delay).springify().damping(14)} style={[styles.float, pos]}>
      <Animated.View style={style}>{children}</Animated.View>
    </Animated.View>
  );
}

export function Welcome({ onNext }: { onNext: () => void }) {
  const { t, lang } = useT();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const tie = useApp((s) => s.settings.tie);
  const [talking, setTalking] = useState(false);
  const [hop, setHop] = useState(0);
  const card = [styles.mini, { backgroundColor: theme.card, shadowColor: theme.shadow }];

  return (
    <View style={[styles.root, { paddingBottom: insets.bottom + 16 }]}>
      <View style={styles.stage}>
        <View style={[styles.glow, { backgroundColor: theme.scheme === 'dark' ? 'rgba(91,95,239,0.25)' : Brand.indigoSoft }]} />
        <View style={[styles.glow2, { backgroundColor: theme.scheme === 'dark' ? 'rgba(255,122,26,0.18)' : Brand.carrotSoft }]} />
        <Floating delay={0} pos={{ left: 6, bottom: 150 }} rotate={-6}>
          <View style={card}>
            <T variant="caption" tone="secondary">
              {lang === 'fr' ? 'Question' : 'Question'}
            </T>
            <T variant="footnoteBold" numberOfLines={2} style={{ maxWidth: 120 }}>
              {lang === 'fr' ? 'Parlez-moi de vous.' : 'Tell me about yourself.'}
            </T>
          </View>
        </Floating>
        <Floating delay={700} pos={{ right: 6, bottom: 52 }} rotate={5}>
          <View style={[card, { flexDirection: 'row', gap: 2, alignItems: 'center' }]}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Carrot key={i} size={16} />
            ))}
          </View>
        </Floating>
        <Floating delay={1300} pos={{ right: 14, bottom: 190 }} rotate={4}>
          <View style={[card, { flexDirection: 'row', alignItems: 'center', gap: 6 }]}>
            <View style={[styles.dot, { backgroundColor: Brand.mint }]} />
            <T variant="footnoteBold">STAR ✓</T>
          </View>
        </Floating>
        <SpeechBubble text={t.onboarding.welcomeBubble} tail="bottom" onTalkingChange={setTalking} style={{ marginBottom: 18, alignSelf: 'center' }} />
        <Bunny size={210} mood={talking ? 'happy' : 'joy'} talking={talking} wave hop={hop} tie={tie} onPress={() => setHop((h) => h + 1)} />
      </View>
      <Animated.View entering={FadeInDown.delay(250).springify().damping(16)} style={styles.copy}>
        <T variant="largeTitle" center>
          {t.onboarding.welcomeTitle}
        </T>
        <T variant="callout" tone="secondary" center style={{ marginTop: 10, paddingHorizontal: 8 }}>
          {t.onboarding.welcomeSub}
        </T>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(420).springify().damping(16)} style={{ paddingHorizontal: 24 }}>
        <Button title={t.onboarding.getStarted} onPress={onNext} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', gap: 22 },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 6 },
  glow: { position: 'absolute', width: 320, height: 320, borderRadius: 160, bottom: -20, alignSelf: 'center' },
  glow2: { position: 'absolute', width: 150, height: 150, borderRadius: 75, bottom: 210, left: -40 },
  copy: { paddingHorizontal: 28 },
  float: { position: 'absolute' },
  mini: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 16,
    borderCurve: 'continuous',
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
