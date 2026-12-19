import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { dayKey, parseDay } from '@/lib/dates';
import { haptic } from '@/lib/haptics';
import { useTheme } from '@/theme';

import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { T } from './Text';

/** A compact calendar styled like the iOS inline date picker (used on web, where there is no native one). */
export function MonthCalendar({ value, onChange, lang }: { value: string | null; onChange: (key: string) => void; lang: string }) {
  const theme = useTheme();
  const start = value ? parseDay(value) : new Date();
  const [month, setMonth] = useState(new Date(start.getFullYear(), start.getMonth(), 1));
  const minKey = dayKey(new Date());
  const locale = lang === 'fr' ? 'fr-FR' : 'en-US';
  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(new Date(2024, 0, 1 + i))), [locale]);
  const cells = useMemo(() => {
    const first = (month.getDay() + 6) % 7;
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array<null>(first).fill(null), ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  }, [month]);
  const shift = (n: number) => {
    haptic.selection();
    setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  };
  const title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(month);
  return (
    <View style={{ gap: 10 }}>
      <View style={styles.head}>
        <T variant="headline" style={{ textTransform: 'capitalize' }}>
          {title}
        </T>
        <View style={{ flexDirection: 'row', gap: 22 }}>
          <PressableScale onPress={() => shift(-1)} hitSlop={10} accessibilityLabel="Previous month">
            <Icon ios="chevron.left" md="chevron_left" size={20} color={theme.tint} weight="semibold" />
          </PressableScale>
          <PressableScale onPress={() => shift(1)} hitSlop={10} accessibilityLabel="Next month">
            <Icon ios="chevron.right" md="chevron_right" size={20} color={theme.tint} weight="semibold" />
          </PressableScale>
        </View>
      </View>
      <View style={styles.grid}>
        {weekdays.map((w, i) => (
          <View key={`w${i}`} style={[styles.cell, { aspectRatio: 2 }]}>
            <T variant="caption" tone="tertiary" style={{ fontWeight: '700' }}>
              {w.toUpperCase()}
            </T>
          </View>
        ))}
        {cells.map((d, i) => {
          if (!d) return <View key={`e${i}`} style={styles.cell} />;
          const key = dayKey(d);
          const selected = key === value;
          const disabled = key < minKey;
          return (
            <View key={key} style={styles.cell}>
              <PressableScale
                disabled={disabled}
                onPress={() => {
                  haptic.selection();
                  onChange(key);
                }}
                scaleTo={0.85}
                accessibilityRole="button"
                accessibilityState={{ selected, disabled }}
                style={[styles.day, selected && { backgroundColor: theme.tint }]}>
                <T variant="body" color={selected ? '#fff' : disabled ? theme.textTertiary : key === minKey ? theme.tint : theme.text} style={(selected || key === minKey) && { fontWeight: '700' }}>
                  {d.getDate()}
                </T>
              </PressableScale>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, aspectRatio: 1.1, alignItems: 'center', justifyContent: 'center' },
  day: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
});
