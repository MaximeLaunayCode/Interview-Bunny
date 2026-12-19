import { useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { Bunny } from '@/components/bunny/Bunny';
import { CarrotRating } from '@/components/Carrot';
import { Icon } from '@/components/Icon';
import { ListSection } from '@/components/List';
import { MenuLink } from '@/components/MenuLink';
import { Chip } from '@/components/Options';
import { TabScreen } from '@/components/TabScreen';
import { T } from '@/components/Text';
import { CATEGORIES, questionsFor } from '@/content/questions';
import type { CategoryId, Question } from '@/content/types';
import { useQuestionActions } from '@/features/practice/actions';
import { useT } from '@/i18n';
import { carrotsFor } from '@/lib/coach';
import { bestScore } from '@/lib/plan';
import { useApp } from '@/store/app';
import { Radius, Type, useTheme } from '@/theme';

type Filter = 'all' | 'favorites' | CategoryId;

const strip = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function Practice() {
  const { t, L } = useT();
  const theme = useTheme();
  const role = useApp((s) => s.profile.role);
  const favorites = useApp((s) => s.favorites);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  const pool = useMemo(() => questionsFor(role), [role]);
  const visible = useMemo(() => {
    const q = strip(query.trim());
    return pool.filter(
      (x) =>
        (filter === 'all' || (filter === 'favorites' ? favorites.includes(x.id) : x.category === filter)) &&
        (!q || strip(L(x.text)).includes(q) || x.keys.en.concat(x.keys.fr).some((k) => strip(k).includes(q))),
    );
  }, [pool, filter, favorites, query, L]);

  const groups = CATEGORIES.map((c) => ({ cat: c, items: visible.filter((q) => q.category === c.id) })).filter((g) => g.items.length);

  return (
    <TabScreen title={t.practice.title} search={{ placeholder: t.practice.search, onChange: setQuery }}>
      {Platform.OS !== 'ios' && (
        <View style={[styles.search, { backgroundColor: theme.fill }]}>
          <Icon ios="magnifyingglass" md="search" size={18} color={theme.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t.practice.search}
            placeholderTextColor={theme.textSecondary}
            style={[Type.body, { flex: 1, color: theme.text, paddingVertical: 0 }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
            returnKeyType="search"
          />
        </View>
      )}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll} contentContainerStyle={styles.chips}>
        <Chip label={t.practice.all} selected={filter === 'all'} onPress={() => setFilter('all')} />
        <Chip label={t.practice.favorites} emoji="❤️" selected={filter === 'favorites'} onPress={() => setFilter('favorites')} />
        {CATEGORIES.filter((c) => pool.some((q) => q.category === c.id)).map((c) => (
          <Chip key={c.id} label={L(c.title)} emoji={c.emoji} selected={filter === c.id} onPress={() => setFilter(c.id)} />
        ))}
      </ScrollView>

      {groups.length === 0 ? (
        <Animated.View entering={FadeIn} style={styles.empty}>
          <Bunny size={110} mood="think" />
          <T variant="callout" tone="secondary" center>
            {t.practice.noResults}
          </T>
        </Animated.View>
      ) : (
        groups.map((g) => (
          <Animated.View key={g.cat.id} layout={LinearTransition.springify().damping(20)} entering={FadeIn.duration(200)}>
            <ListSection inset={16} title={`${g.cat.emoji}  ${L(g.cat.title)}`}>
              {g.items.map((q) => (
                <QuestionRow key={q.id} question={q} />
              ))}
            </ListSection>
          </Animated.View>
        ))
      )}
    </TabScreen>
  );
}

function QuestionRow({ question }: { question: Question }) {
  const { t, L } = useT();
  const theme = useTheme();
  const best = useApp((s) => bestScore(s.answers, question.id));
  const mastered = useApp((s) => s.mastered.includes(question.id));
  const fav = useApp((s) => s.favorites.includes(question.id));
  const actions = useQuestionActions(question);
  return (
    <MenuLink href={{ pathname: '/practice/[id]', params: { id: question.id } }} actions={actions} title={L(question.text)} accessibilityLabel={L(question.text)}>
      <View style={[styles.row, { backgroundColor: theme.card }]}>
        <View style={{ flex: 1, gap: 4 }}>
          <T variant="body" numberOfLines={2}>
            {L(question.text)}
          </T>
          <View style={styles.meta}>
            <T variant="caption" tone="tertiary">
              {t.practice.level[question.level - 1]}
            </T>
            {mastered ? (
              <View style={[styles.badge, { backgroundColor: theme.successSoft }]}>
                <Icon ios="checkmark.seal.fill" md="verified" size={11} color={theme.success} />
                <T variant="caption" color={theme.success} style={{ fontWeight: '700' }}>
                  {t.practice.mastered}
                </T>
              </View>
            ) : best !== null ? (
              <CarrotRating value={carrotsFor(best)} size={12} gap={1} />
            ) : (
              <View style={[styles.badge, { backgroundColor: theme.accentSoft }]}>
                <T variant="caption" color={theme.accent} style={{ fontWeight: '700' }}>
                  {t.practice.new}
                </T>
              </View>
            )}
            {fav && <Icon ios="heart.fill" md="favorite" size={11} color="#FF4D6D" />}
          </View>
        </View>
        <Icon ios="chevron.right" md="chevron_right" size={13} color={theme.textTertiary} weight="semibold" />
      </View>
    </MenuLink>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 40, borderRadius: Radius.sm + 1, paddingHorizontal: 10, marginBottom: -10 },
  chipsScroll: { marginHorizontal: -18, flexGrow: 0 },
  chips: { gap: 8, paddingHorizontal: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 6, paddingVertical: 1.5, borderRadius: 6 },
  empty: { alignItems: 'center', gap: 12, paddingVertical: 40 },
});
