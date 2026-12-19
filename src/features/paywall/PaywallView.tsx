import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bunny } from '@/components/bunny/Bunny';
import { Button } from '@/components/Button';
import { Confetti } from '@/components/Confetti';
import { GlassIconButton } from '@/components/Glass';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { T } from '@/components/Text';
import { useT } from '@/i18n';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/store/app';
import { Brand, Radius, useTheme } from '@/theme';

type Plan = 'yearly' | 'weekly';

/**
 * Placeholder paywall. Pricing is illustrative.
 * TODO(payments): connect to RevenueCat (react-native-purchases) or StoreKit/Play Billing,
 * replace `purchase()` with a real purchase call and gate `isPro` on the entitlement.
 */
export function PaywallView({ onDone }: { onDone: (purchased: boolean) => void }) {
  const { t } = useT();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const tie = useApp((s) => s.settings.tie);
  const setPro = useApp((s) => s.setPro);
  const [plan, setPlan] = useState<Plan>('yearly');
  const [busy, setBusy] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  const purchase = async () => {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 700)); // simulate the store sheet
    setPro(true);
    haptic.success();
    setCelebrate(true);
    setBusy(false);
    setTimeout(() => onDone(true), 1300);
  };

  const PlanCard = ({ id, title, price, sub, badge }: { id: Plan; title: string; price: string; sub?: string; badge?: string }) => {
    const selected = plan === id;
    return (
      <PressableScale
        onPress={() => setPlan(id)}
        feedback="selection"
        scaleTo={0.98}
        accessibilityRole="radio"
        accessibilityState={{ checked: selected }}
        style={[styles.plan, { borderColor: selected ? theme.tint : theme.separator, backgroundColor: selected ? theme.tintSoft : theme.card }]}>
        <View style={[styles.radio, { borderColor: selected ? theme.tint : theme.fillStrong, backgroundColor: selected ? theme.tint : 'transparent' }]}>
          {selected && <Icon ios="checkmark" md="check" size={12} color="#fff" weight="bold" />}
        </View>
        <View style={{ flex: 1 }}>
          <T variant="headline">{title}</T>
          {sub ? (
            <T variant="footnote" tone="secondary">
              {sub}
            </T>
          ) : null}
        </View>
        <T variant="headlineRounded">{price}</T>
        {badge ? (
          <View style={[styles.badge, { backgroundColor: theme.tint }]}>
            <T variant="caption" color="#fff" style={{ fontWeight: '700' }}>
              {badge}
            </T>
          </View>
        ) : null}
      </PressableScale>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <LinearGradient
        colors={theme.scheme === 'dark' ? ['#2A2A6A', '#000000'] : ['#DCDDFF', theme.background]}
        style={[StyleSheet.absoluteFill, { height: 420 }]}
      />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24, paddingHorizontal: 22 }} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeIn.delay(1200)} style={{ alignSelf: 'flex-end' }}>
          <GlassIconButton ios="xmark" md="close" label={t.common.close} size={36} onPress={() => onDone(false)} />
        </Animated.View>
        <Animated.View entering={FadeInDown.springify().damping(14)} style={{ alignItems: 'center', marginTop: -10 }}>
          <Bunny size={128} mood="proud" tie={tie} />
          <View style={[styles.proPill, { backgroundColor: Brand.ink }]}>
            <T variant="captionCaps" color="#FFD25E">
              PRO
            </T>
          </View>
          <T variant="title1" center style={{ marginTop: 10 }}>
            {t.paywall.title}
          </T>
        </Animated.View>

        <View style={{ gap: 12, marginTop: 22 }}>
          {t.paywall.features.map((f, i) => (
            <Animated.View key={f.label} entering={FadeInDown.delay(120 + i * 70).springify().damping(16)} style={styles.feature}>
              <View style={[styles.featureIcon, { backgroundColor: theme.card }]}>
                <T style={{ fontSize: 18 }}>{f.emoji}</T>
              </View>
              <T variant="headline" style={{ flex: 1 }}>
                {f.label}
              </T>
              <Icon ios="checkmark.circle.fill" md="check_circle" size={20} color={theme.success} />
            </Animated.View>
          ))}
        </View>

        <Animated.View entering={FadeInDown.delay(520).springify()} style={[styles.review, { backgroundColor: theme.card }]}>
          <T variant="footnote" color={Brand.sun}>
            ★★★★★
          </T>
          <T variant="callout" style={{ fontStyle: 'italic' }}>
            {t.paywall.review}
          </T>
          <T variant="footnote" tone="secondary">
            {t.paywall.reviewer}
          </T>
        </Animated.View>

        <View style={{ gap: 10, marginTop: 20 }}>
          <PlanCard id="yearly" title={t.paywall.yearly} price={t.paywall.yearlyPrice} sub={t.paywall.yearlyPer} badge={t.paywall.bestValue} />
          <PlanCard id="weekly" title={t.paywall.weekly} price={t.paywall.weeklyPrice} />
        </View>

        <View style={{ marginTop: 18, gap: 10 }}>
          <Button title={plan === 'yearly' ? t.paywall.cta : t.paywall.ctaWeekly} onPress={purchase} loading={busy} />
          {plan === 'yearly' ? (
            <View style={styles.fine}>
              <Icon ios="checkmark.shield.fill" md="verified_user" size={14} color={theme.success} />
              <T variant="footnote" tone="secondary">
                {t.paywall.fine}
              </T>
            </View>
          ) : null}
          <Button title={t.paywall.closeFree} variant="plain" size="medium" onPress={() => onDone(false)} />
          <View style={styles.links}>
            {[t.paywall.restore, t.paywall.terms, t.paywall.privacy].map((l, i) => (
              <T key={l} variant="caption" tone="tertiary">
                {i > 0 ? '·  ' : ''}
                {l}
              </T>
            ))}
          </View>
        </View>
      </ScrollView>
      {celebrate && <Confetti />}
    </View>
  );
}

const styles = StyleSheet.create({
  proPill: { marginTop: -12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 9, transform: [{ rotate: '-4deg' }] },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureIcon: { width: 36, height: 36, borderRadius: 10, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  review: { marginTop: 20, padding: 16, borderRadius: Radius.lg, borderCurve: 'continuous', gap: 6 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: Radius.lg, borderCurve: 'continuous', borderWidth: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -10, right: 14, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  fine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
});
