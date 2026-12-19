import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';

import { Bunny } from '@/components/bunny/Bunny';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import type { Pain } from '@/content/types';
import { useT } from '@/i18n';
import { useApp } from '@/store/app';
import { Brand, Radius, useTheme } from '@/theme';

import { StepTitle } from './Questions';

// PLACEHOLDER testimonials: replace with real App Store reviews before launch.
const TESTIMONIALS = {
  en: [
    { name: 'Camille R.', tag: 'Career switcher', color: '#FF7A1A', text: 'I used to freeze on “tell me about yourself”. After a week with Bunny I had it down cold, and I got the job.' },
    { name: 'Daniel K.', tag: 'New grad', color: '#5B5FEF', text: 'The STAR feedback is ridiculously useful. I went from rambling to telling stories with real numbers.' },
    { name: 'Inès M.', tag: 'Interviewing in English', color: '#2FBF71', text: 'Practicing every day took the fear away. My final round felt like a conversation.' },
  ],
  fr: [
    { name: 'Camille R.', tag: 'En reconversion', color: '#FF7A1A', text: 'Je bloquais sur « parlez-moi de vous ». Après une semaine avec Bunny, je la connaissais par cœur, et j’ai eu le poste.' },
    { name: 'Daniel K.', tag: 'Jeune diplômé', color: '#5B5FEF', text: 'Le retour STAR est incroyablement utile. Je suis passé de réponses brouillonnes à de vraies histoires chiffrées.' },
    { name: 'Inès M.', tag: 'Entretien en anglais', color: '#2FBF71', text: 'M’entraîner chaque jour m’a enlevé la peur. Mon dernier entretien ressemblait à une conversation.' },
  ],
};

export function ProofStep() {
  const { t, lang } = useT();
  const theme = useTheme();
  return (
    <View>
      <StepTitle title={t.onboarding.proofTitle} />
      <Animated.View entering={FadeInDown.springify().damping(16)} style={[styles.rating, { backgroundColor: theme.warningSoft }]}>
        <T variant="title1">4.9</T>
        <View>
          <T variant="headline" color={Brand.sun}>
            ★★★★★
          </T>
          <T variant="caption" tone="secondary">
            {lang === 'fr' ? 'Note moyenne des candidats' : 'Average candidate rating'}
          </T>
        </View>
      </Animated.View>
      <View style={{ gap: 12, marginTop: 14 }}>
        {TESTIMONIALS[lang].map((r, i) => (
          <Animated.View key={r.name} entering={FadeInRight.delay(150 + i * 160).springify().damping(16)}>
            <Card style={{ gap: 10 }}>
              <View style={styles.reviewHead}>
                <View style={[styles.avatar, { backgroundColor: r.color }]}>
                  <T variant="headlineRounded" color="#fff">
                    {r.name[0]}
                  </T>
                </View>
                <View style={{ flex: 1 }}>
                  <T variant="headline">{r.name}</T>
                  <View style={[styles.tag, { backgroundColor: theme.fill }]}>
                    <T variant="caption" tone="secondary">
                      {r.tag}
                    </T>
                  </View>
                </View>
                <T variant="footnote" color={Brand.sun}>
                  ★★★★★
                </T>
              </View>
              <T variant="callout">{r.text}</T>
            </Card>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

const DEFAULT_PAINS: Pain[] = ['nerves', 'ramble', 'stories'];
export const SOLUTION_ICON: Record<Pain, string> = { nerves: '🧘', ramble: '🧱', expectations: '🔍', stories: '📚', salary: '💬', language: '🌍', questions: '✨' };

export function SolutionStep() {
  const { t } = useT();
  const theme = useTheme();
  const pains = useApp((s) => s.profile.pains);
  const list = (pains.length ? pains : DEFAULT_PAINS).slice(0, 4);
  return (
    <View>
      <StepTitle title={t.onboarding.solutionTitle} />
      <View style={{ gap: 12 }}>
        {list.map((p, i) => (
          <Animated.View key={p} entering={FadeInDown.delay(100 + i * 140).springify().damping(16)}>
            <Card style={styles.solution}>
              <View style={[styles.solIcon, { backgroundColor: theme.tintSoft }]}>
                <T style={{ fontSize: 24 }}>{SOLUTION_ICON[p]}</T>
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <T variant="caption" tone="tertiary" numberOfLines={1} style={{ textDecorationLine: 'line-through' }}>
                  {t.onboarding.youSaid}: {t.options.pains[p].label}
                </T>
                <T variant="headlineRounded">{t.onboarding.solutions[p].title}</T>
                <T variant="subhead" tone="secondary">
                  {t.onboarding.solutions[p].body}
                </T>
              </View>
            </Card>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

export function CompareStep() {
  const { t } = useT();
  const theme = useTheme();
  const tie = useApp((s) => s.settings.tie);
  return (
    <View>
      <StepTitle title={t.onboarding.compareTitle} />
      <Animated.View entering={FadeInDown.springify().damping(16)}>
        <Card padded={false} style={{ overflow: 'hidden' }}>
          <View style={[styles.cmpHead, { borderBottomColor: theme.separator }]}>
            <View style={{ flex: 1 }} />
            <View style={[styles.cmpCol, styles.cmpWith, { backgroundColor: theme.tintSoft }]}>
              <Bunny size={34} mood="proud" idle={false} tie={tie} />
              <T variant="footnoteBold" tone="tint" center>
                {t.onboarding.compareWith}
              </T>
            </View>
            <View style={styles.cmpCol}>
              <T style={{ fontSize: 26 }}>🤞</T>
              <T variant="footnoteBold" tone="secondary" center>
                {t.onboarding.compareWithout}
              </T>
            </View>
          </View>
          {t.onboarding.compareRows.map((row, i) => (
            <Animated.View
              key={row}
              entering={FadeInRight.delay(200 + i * 130).springify().damping(16)}
              style={[styles.cmpRow, i < t.onboarding.compareRows.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.separator }]}>
              <T variant="subheadBold" style={{ flex: 1, paddingRight: 8 }}>
                {row}
              </T>
              <View style={[styles.cmpCol, { backgroundColor: theme.tintSoft, alignSelf: 'stretch', justifyContent: 'center' }]}>
                <View style={[styles.mark, { backgroundColor: theme.success }]}>
                  <Icon ios="checkmark" md="check" size={14} color="#fff" weight="bold" />
                </View>
              </View>
              <View style={styles.cmpCol}>
                <View style={[styles.mark, { backgroundColor: theme.fillStrong }]}>
                  <Icon ios="xmark" md="close" size={12} color={theme.textSecondary} weight="bold" />
                </View>
              </View>
            </Animated.View>
          ))}
        </Card>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  rating: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: Radius.lg, borderCurve: 'continuous' },
  reviewHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  tag: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, marginTop: 2 },
  solution: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  solIcon: { width: 48, height: 48, borderRadius: 14, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  cmpHead: { flexDirection: 'row', alignItems: 'flex-end', borderBottomWidth: StyleSheet.hairlineWidth },
  cmpCol: { width: 92, alignItems: 'center', gap: 4, paddingVertical: 12 },
  cmpWith: { borderTopLeftRadius: 14, borderTopRightRadius: 14 },
  cmpRow: { flexDirection: 'row', alignItems: 'center', paddingLeft: 16, minHeight: 58 },
  mark: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
});
