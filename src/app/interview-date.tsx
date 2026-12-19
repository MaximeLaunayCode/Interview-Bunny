import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BunnySays } from '@/components/BunnySays';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ModalHeader } from '@/components/ModalHeader';
import { MonthCalendar } from '@/components/MonthCalendar';
import { Chip } from '@/components/Options';
import { T } from '@/components/Text';
import { formatDate, useT } from '@/i18n';
import { addDays, dayKey, daysUntil, parseDay } from '@/lib/dates';
import { haptic } from '@/lib/haptics';
import { scheduleReminders } from '@/lib/notifications';
import { getApp, useApp } from '@/store/app';
import { useTheme } from '@/theme';

/** Form sheet (grabber + detents on iOS) to set or change the interview date. */
export default function InterviewDateSheet() {
  const { t, lang } = useT();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const saved = useApp((s) => s.profile.interviewDate);
  const updateProfile = useApp((s) => s.updateProfile);
  const [value, setValue] = useState<string | null>(saved ?? dayKey(addDays(new Date(), 7)));
  const [androidOpen, setAndroidOpen] = useState(false);
  const days = daysUntil(value);

  const save = (v: string | null) => {
    updateProfile({ interviewDate: v });
    const { settings } = getApp();
    if (settings.reminders) scheduleReminders({ hour: settings.reminderHour, interviewDate: v, lang }).catch(() => {});
    haptic.success();
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      {Platform.OS === 'web' && <ModalHeader title={t.dateSheet.title} onClose={() => router.back()} />}
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        {Platform.OS === 'android' && <View style={[styles.grabber, { backgroundColor: theme.fillStrong }]} />}
        {Platform.OS !== 'web' && (
          <T variant="title2" center>
            {t.dateSheet.title}
          </T>
        )}
        <BunnySays text={days !== null && days > 0 ? `${t.dateSheet.bubble} (${t.common.days(days)})` : t.dateSheet.bubble} mood="calm" size={72} />
        <View style={styles.quick}>
          {[3, 7, 14, 30].map((n) => {
            const k = dayKey(addDays(new Date(), n));
            return <Chip key={n} label={`+${t.common.days(n)}`} selected={value === k} onPress={() => setValue(k)} />;
          })}
        </View>
        <Card>
          {Platform.OS === 'ios' ? (
            <DateTimePicker
              value={value ? parseDay(value) : new Date()}
              mode="date"
              display="inline"
              minimumDate={new Date()}
              accentColor={theme.tint}
              themeVariant={theme.scheme}
              onChange={(_, d) => {
                if (d) {
                  haptic.selection();
                  setValue(dayKey(d));
                }
              }}
            />
          ) : Platform.OS === 'android' ? (
            <>
              <Button
                title={value ? formatDate(value, lang, { weekday: 'long', day: 'numeric', month: 'long' }) : t.today.setDate}
                variant="tinted"
                onPress={() => setAndroidOpen(true)}
              />
              {androidOpen && (
                <DateTimePicker
                  value={value ? parseDay(value) : new Date()}
                  mode="date"
                  minimumDate={new Date()}
                  onChange={(e, d) => {
                    setAndroidOpen(false);
                    if (d && e.type !== 'dismissed') setValue(dayKey(d));
                  }}
                />
              )}
            </>
          ) : (
            <MonthCalendar value={value} onChange={setValue} lang={lang} />
          )}
        </Card>
        <Button title={t.dateSheet.save} onPress={() => save(value)} disabled={!value} icon={{ ios: 'checkmark', md: 'check' }} />
        {saved ? <Button title={t.dateSheet.clear} variant="plain" onPress={() => save(null)} /> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingTop: 22, gap: 18 },
  grabber: { alignSelf: 'center', width: 36, height: 5, borderRadius: 3, marginTop: -12, marginBottom: 2 },
  quick: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
});
