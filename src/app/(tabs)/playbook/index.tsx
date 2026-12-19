import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Bunny } from '@/components/bunny/Bunny';
import { Icon } from '@/components/Icon';
import { ListSection } from '@/components/List';
import { MenuLink } from '@/components/MenuLink';
import { PressableScale } from '@/components/PressableScale';
import { TabScreen } from '@/components/TabScreen';
import { T } from '@/components/Text';
import { PHASES, type Tip, TIPS } from '@/content/tips';
import { useT } from '@/i18n';
import { shareText } from '@/lib/share';
import { useApp } from '@/store/app';
import { Radius, useTheme } from '@/theme';

export default function Playbook() {
  const { t, L } = useT();
  const theme = useTheme();
  const readTips = useApp((s) => s.readTips);
  const tie = useApp((s) => s.settings.tie);
  const featured = TIPS[0];
  const readCount = TIPS.filter((x) => readTips.includes(x.id)).length;

  return (
    <TabScreen title={t.playbook.title}>
      <Animated.View entering={FadeInDown.springify().damping(18)}>
        <Link href={{ pathname: '/playbook/[id]', params: { id: featured.id } }} asChild>
          <PressableScale scaleTo={0.97} feedback="light" accessibilityRole="link" accessibilityLabel={L(featured.title)}>
            <LinearGradient colors={['#FF9A3D', '#FF7A1A', '#F2560B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.featured}>
              <View style={[styles.deco, { width: 200, height: 200, right: -60, top: -70 }]} />
              <View style={{ flex: 1, gap: 6 }}>
                <T variant="captionCaps" color="rgba(255,255,255,0.85)">
                  {t.playbook.featured}
                </T>
                <T variant="title2" color="#fff">
                  {featured.emoji} {L(featured.title)}
                </T>
                <T variant="subhead" color="rgba(255,255,255,0.9)" numberOfLines={3}>
                  {L(featured.subtitle)}
                </T>
                <View style={styles.cta}>
                  <T variant="subheadBold" color="#E2600A">
                    {t.playbook.readIt}
                  </T>
                  <Icon ios="arrow.right" md="arrow_forward" size={13} color="#E2600A" weight="bold" />
                </View>
              </View>
              <Bunny size={96} mood="proud" tie={tie === 'carrot' ? 'indigo' : tie} />
            </LinearGradient>
          </PressableScale>
        </Link>
      </Animated.View>

      <View style={styles.progress}>
        <View style={[styles.track, { backgroundColor: theme.fill }]}>
          <View style={[styles.fill, { width: `${Math.max(3, (readCount / TIPS.length) * 100)}%`, backgroundColor: theme.tint }]} />
        </View>
        <T variant="footnoteBold" tone="secondary">
          {readCount}/{TIPS.length}
        </T>
      </View>

      {(Object.keys(PHASES) as (keyof typeof PHASES)[]).map((phase, pi) => (
        <Animated.View key={phase} entering={FadeInDown.delay(100 + pi * 80).springify().damping(18)}>
          <ListSection inset={70} title={L(PHASES[phase])}>
            {TIPS.filter((x) => x.phase === phase && x.id !== featured.id).map((tip) => (
              <TipRow key={tip.id} tip={tip} read={readTips.includes(tip.id)} />
            ))}
          </ListSection>
        </Animated.View>
      ))}
    </TabScreen>
  );
}

function TipRow({ tip, read }: { tip: Tip; read: boolean }) {
  const { t, L } = useT();
  const theme = useTheme();
  const markTipRead = useApp((s) => s.markTipRead);
  return (
    <MenuLink
      href={{ pathname: '/playbook/[id]', params: { id: tip.id } }}
      title={L(tip.title)}
      accessibilityLabel={L(tip.title)}
      actions={[
        { title: t.playbook.markRead, ios: 'checkmark.circle', md: 'check_circle', onPress: () => markTipRead(tip.id) },
        { title: t.playbook.shareTip, ios: 'square.and.arrow.up', md: 'share', onPress: () => shareText(`${tip.emoji} ${L(tip.title)}\n${L(tip.subtitle)}\n\n🐰👔 Interview Bunny`) },
      ]}>
      <View style={[styles.row, { backgroundColor: theme.card }]}>
        <View style={[styles.emoji, { backgroundColor: `${tip.color}22` }]}>
          <T style={{ fontSize: 22, lineHeight: 28 }}>{tip.emoji}</T>
        </View>
        <View style={{ flex: 1, gap: 1 }}>
          <T variant="headline" numberOfLines={2}>
            {L(tip.title)}
          </T>
          <T variant="footnote" tone="secondary" numberOfLines={2}>
            {L(tip.subtitle)}
          </T>
        </View>
        {read ? (
          <Icon ios="checkmark.circle.fill" md="check_circle" size={20} color={theme.success} />
        ) : (
          <T variant="caption" tone="tertiary">
            {t.common.minutes(tip.minutes)}
          </T>
        )}
        <Icon ios="chevron.right" md="chevron_right" size={13} color={theme.textTertiary} weight="semibold" />
      </View>
    </MenuLink>
  );
}

const styles = StyleSheet.create({
  featured: { borderRadius: Radius.xl, borderCurve: 'continuous', padding: 20, paddingRight: 10, flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  deco: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.12)' },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999, marginTop: 8 },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: -6 },
  track: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  emoji: { width: 44, height: 44, borderRadius: 12, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
});
