import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { OptionRow, OptionTile } from '@/components/Options';
import { PressableScale } from '@/components/PressableScale';
import { T } from '@/components/Text';
import type { Goal, Level, Pain, Role } from '@/content/types';
import { formatDate, useT } from '@/i18n';
import { addDays, dayKey } from '@/lib/dates';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/store/app';
import { Radius, Type, useTheme } from '@/theme';

const stagger = (i: number) => FadeInDown.delay(60 + i * 45).springify().damping(18).stiffness(180);

export function StepTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <View style={{ marginBottom: 16, gap: 4 }}>
      <T variant="title1">{title}</T>
      {sub ? (
        <T variant="subhead" tone="secondary">
          {sub}
        </T>
      ) : null}
    </View>
  );
}

export function NameStep({ onSubmit }: { onSubmit: () => void }) {
  const { t } = useT();
  const theme = useTheme();
  const name = useApp((s) => s.profile.name);
  const update = useApp((s) => s.updateProfile);
  return (
    <Animated.View entering={stagger(0)}>
      <TextInput
        value={name}
        onChangeText={(v) => update({ name: v.replace(/\s+/g, ' ').slice(0, 24) })}
        placeholder={t.onboarding.namePlaceholder}
        placeholderTextColor={theme.textTertiary}
        autoFocus
        autoCapitalize="words"
        autoComplete="given-name"
        textContentType="givenName"
        returnKeyType="next"
        onSubmitEditing={() => name.trim() && onSubmit()}
        style={[
          Type.title1,
          styles.nameInput,
          { color: theme.text, backgroundColor: theme.card, borderColor: name ? theme.tint : theme.separator },
        ]}
        selectionColor={theme.tint}
        accessibilityLabel={t.onboarding.namePlaceholder}
      />
    </Animated.View>
  );
}

function useAutoAdvance(onNext: () => void) {
  return () => setTimeout(onNext, 380);
}

export function GoalStep({ onNext }: { onNext: () => void }) {
  const { t } = useT();
  const goal = useApp((s) => s.profile.goal);
  const update = useApp((s) => s.updateProfile);
  const advance = useAutoAdvance(onNext);
  const entries = Object.entries(t.options.goals) as [Goal, { emoji: string; label: string }][];
  return (
    <View>
      <StepTitle title={t.onboarding.goalTitle} />
      <View style={styles.list}>
        {entries.map(([id, o], i) => (
          <Animated.View key={id} entering={stagger(i)}>
            <OptionRow
              emoji={o.emoji}
              label={o.label}
              selected={goal === id}
              onPress={() => {
                update({ goal: id });
                advance();
              }}
            />
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

export function RoleStep({ onNext }: { onNext: () => void }) {
  const { t } = useT();
  const role = useApp((s) => s.profile.role);
  const update = useApp((s) => s.updateProfile);
  const advance = useAutoAdvance(onNext);
  const entries = Object.entries(t.options.roles) as [Role, { emoji: string; label: string }][];
  return (
    <View>
      <StepTitle title={t.onboarding.roleTitle} />
      <View style={styles.grid}>
        {entries.map(([id, o], i) => (
          <Animated.View key={id} entering={stagger(i)} style={styles.gridCell}>
            <OptionTile
              emoji={o.emoji}
              label={o.label}
              selected={role === id}
              onPress={() => {
                update({ role: id });
                advance();
              }}
            />
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

export function LevelStep({ onNext }: { onNext: () => void }) {
  const { t } = useT();
  const level = useApp((s) => s.profile.level);
  const update = useApp((s) => s.updateProfile);
  const advance = useAutoAdvance(onNext);
  const entries = Object.entries(t.options.levels) as [Level, { emoji: string; label: string; sub?: string }][];
  return (
    <View>
      <StepTitle title={t.onboarding.levelTitle} />
      <View style={styles.list}>
        {entries.map(([id, o], i) => (
          <Animated.View key={id} entering={stagger(i)}>
            <OptionRow
              emoji={o.emoji}
              label={o.label}
              sub={o.sub}
              selected={level === id}
              onPress={() => {
                update({ level: id });
                advance();
              }}
            />
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

type DateChoice = 'week' | 'twoWeeks' | 'month' | 'none';
const OFFSETS: Record<Exclude<DateChoice, 'none'>, number> = { week: 4, twoWeeks: 10, month: 21 };
const DATE_EMOJI: Record<DateChoice, string> = { week: '🔥', twoWeeks: '⏳', month: '🗓️', none: '🌱' };

export function DateStep({ onNext }: { onNext: () => void }) {
  const { t, lang } = useT();
  const theme = useTheme();
  const date = useApp((s) => s.profile.interviewDate);
  const update = useApp((s) => s.updateProfile);
  const [choice, setChoice] = useState<DateChoice | 'exact' | null>(null);
  const [picker, setPicker] = useState(false);
  const advance = useAutoAdvance(onNext);
  const choose = (c: DateChoice) => {
    setChoice(c);
    update({ interviewDate: c === 'none' ? null : dayKey(addDays(new Date(), OFFSETS[c])) });
    advance();
  };
  const current = date ? new Date(`${date}T12:00:00`) : addDays(new Date(), 7);
  return (
    <View>
      <StepTitle title={t.onboarding.dateTitle} />
      <View style={styles.list}>
        {(['week', 'twoWeeks', 'month', 'none'] as DateChoice[]).map((c, i) => (
          <Animated.View key={c} entering={stagger(i)}>
            <OptionRow emoji={DATE_EMOJI[c]} label={t.onboarding.dateOptions[c]} selected={choice === c} onPress={() => choose(c)} />
          </Animated.View>
        ))}
        {Platform.OS !== 'web' && (
          <Animated.View entering={stagger(4)}>
            <PressableScale
              feedback="selection"
              onPress={() => {
                setPicker((p) => !p);
                setChoice('exact');
                if (!date) update({ interviewDate: dayKey(current) });
              }}
              style={[styles.exact, { borderColor: choice === 'exact' ? theme.tint : theme.separator }]}>
              <T variant="headline" tone="tint">
                📌 {choice === 'exact' && date ? formatDate(date, lang, { weekday: 'long', day: 'numeric', month: 'long' }) : t.onboarding.pickExact}
              </T>
            </PressableScale>
          </Animated.View>
        )}
        {picker && Platform.OS !== 'web' && (
          <View style={[styles.pickerCard, { backgroundColor: theme.card }]}>
            <DateTimePicker
              value={current}
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              minimumDate={new Date()}
              accentColor={theme.tint}
              themeVariant={theme.scheme}
              onChange={(e, d) => {
                if (Platform.OS === 'android') setPicker(false);
                if (d && e.type !== 'dismissed') {
                  haptic.selection();
                  update({ interviewDate: dayKey(d) });
                }
              }}
            />
          </View>
        )}
      </View>
    </View>
  );
}

export function PainsStep() {
  const { t } = useT();
  const pains = useApp((s) => s.profile.pains);
  const update = useApp((s) => s.updateProfile);
  const entries = Object.entries(t.options.pains) as [Pain, { emoji: string; label: string }][];
  return (
    <View>
      <StepTitle title={t.onboarding.painsTitle} sub={t.onboarding.painsSub} />
      <View style={styles.list}>
        {entries.map(([id, o], i) => (
          <Animated.View key={id} entering={stagger(i)}>
            <OptionRow
              multi
              emoji={o.emoji}
              label={o.label}
              selected={pains.includes(id)}
              onPress={() => update({ pains: pains.includes(id) ? pains.filter((p) => p !== id) : [...pains, id] })}
            />
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridCell: { flexBasis: '40%', flexGrow: 1 },
  nameInput: {
    height: 68,
    borderRadius: Radius.lg,
    borderCurve: 'continuous',
    borderWidth: 2,
    paddingHorizontal: 20,
  },
  exact: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: Radius.lg,
    paddingVertical: 15,
    alignItems: 'center',
  },
  pickerCard: { borderRadius: Radius.lg, padding: 8, overflow: 'hidden' },
});
