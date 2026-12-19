import * as Clipboard from 'expo-clipboard';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bunny } from '@/components/bunny/Bunny';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { GlassIconButton } from '@/components/Glass';
import { T } from '@/components/Text';
import { PHASES, TIP_BY_ID } from '@/content/tips';
import { useT } from '@/i18n';
import { haptic } from '@/lib/haptics';
import { shareText } from '@/lib/share';
import { useApp } from '@/store/app';
import { Radius, useTheme } from '@/theme';

/** A Playbook article. Reading to the end marks it read; Bunny chimes in with callouts. */
export function TipArticle({ id }: { id: string }) {
  const tip = TIP_BY_ID[id];
  const { t, L } = useT();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const tie = useApp((s) => s.settings.tie);
  const read = useApp((s) => s.readTips.includes(id));
  const markTipRead = useApp((s) => s.markTipRead);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const x = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(x);
  }, [copied]);

  if (!tip) return null;
  const share = () => shareText(`${tip.emoji} ${L(tip.title)}\n${L(tip.subtitle)}\n\n🐰👔 Interview Bunny`);

  return (
    <>
      <Stack.Screen
        options={{
          title: '',
          headerShown: true,
          headerTransparent: true,
          headerStyle: { backgroundColor: 'transparent' },
          headerRight: () => <GlassIconButton ios="square.and.arrow.up" md="share" label={t.playbook.shareTip} onPress={share} size={36} />,
        }}
      />
      <ScrollView
        style={{ backgroundColor: theme.background }}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}
        onScroll={(e) => {
          const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
          if (!read && contentOffset.y + layoutMeasurement.height > contentSize.height - 160) markTipRead(id);
        }}
        scrollEventThrottle={200}>
        <View style={[styles.hero, { backgroundColor: `${tip.color}1F`, paddingTop: insets.top + (Platform.OS === 'ios' ? 56 : 64) }]}>
          <View style={[styles.heroGlow, { backgroundColor: tip.color }]} />
          <Animated.View entering={FadeInDown.springify().damping(16)} style={[styles.emojiWrap, { backgroundColor: theme.card }]}>
            <T style={{ fontSize: 48, lineHeight: 58 }}>{tip.emoji}</T>
          </Animated.View>
          <T variant="captionCaps" color={tip.color} style={{ marginTop: 18 }}>
            {L(PHASES[tip.phase])} · {t.playbook.readTime(tip.minutes)}
          </T>
          <T variant="title1" center style={{ marginTop: 6 }} accessibilityRole="header">
            {L(tip.title)}
          </T>
          <T variant="callout" tone="secondary" center style={{ marginTop: 8, maxWidth: 320 }}>
            {L(tip.subtitle)}
          </T>
        </View>

        <View style={styles.body}>
          {tip.sections.map((s, i) => (
            <Animated.View key={i} entering={FadeInDown.delay(120 + i * 60).springify().damping(18)} style={{ gap: 10 }}>
              {s.heading ? (
                <T variant="title3" accessibilityRole="header">
                  {L(s.heading)}
                </T>
              ) : null}
              {s.body ? (
                <T variant="body" style={{ lineHeight: 25 }}>
                  {L(s.body)}
                </T>
              ) : null}
              {s.bullets?.map((b, j) => (
                <View key={j} style={styles.bullet}>
                  <View style={[styles.dot, { backgroundColor: tip.color }]} />
                  <T variant="body" style={{ flex: 1, lineHeight: 24 }}>
                    {L(b)}
                  </T>
                </View>
              ))}
              {s.bunny ? (
                <View style={[styles.callout, { backgroundColor: theme.tintSoft }]}>
                  <Bunny size={54} mood="wink" tie={tie} idle={false} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <T variant="captionCaps" tone="tint">
                      {t.playbook.bunnySays}
                    </T>
                    <T variant="callout">{L(s.bunny)}</T>
                  </View>
                </View>
              ) : null}
            </Animated.View>
          ))}

          {tip.template ? (
            <Card style={{ gap: 12 }}>
              <T variant="body" style={{ fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'ui-monospace, Menlo, monospace' }), fontSize: 14, lineHeight: 21 }}>
                {L(tip.template)}
              </T>
              <Button
                title={copied ? t.common.copied : t.playbook.copyTemplate}
                variant={copied ? 'secondary' : 'tinted'}
                icon={copied ? { ios: 'checkmark', md: 'check' } : { ios: 'doc.on.doc', md: 'content_copy' }}
                onPress={async () => {
                  await Clipboard.setStringAsync(L(tip.template!));
                  haptic.success();
                  setCopied(true);
                }}
              />
            </Card>
          ) : null}

          <Button
            title={read ? t.playbook.read : t.playbook.markRead}
            variant={read ? 'secondary' : 'primary'}
            icon={read ? { ios: 'checkmark.circle.fill', md: 'check_circle' } : { ios: 'checkmark', md: 'check' }}
            onPress={() => {
              markTipRead(id);
              haptic.success();
            }}
          />
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingHorizontal: 24, paddingBottom: 28, overflow: 'hidden' },
  heroGlow: { position: 'absolute', width: 260, height: 260, borderRadius: 130, opacity: 0.18, top: -60, right: -80 },
  emojiWrap: { width: 96, height: 96, borderRadius: 28, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 18, shadowOffset: { width: 0, height: 6 } },
  body: { padding: 20, gap: 24 },
  bullet: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 9 },
  callout: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, paddingLeft: 8, borderRadius: Radius.lg, borderCurve: 'continuous' },
});
