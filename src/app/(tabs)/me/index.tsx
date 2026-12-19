import Constants from 'expo-constants';
import { Link, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { showActionSheet } from '@/components/ActionSheet';
import { Bunny } from '@/components/bunny/Bunny';
import { TIES, type TieName } from '@/components/bunny/parts';
import { Card } from '@/components/Card';
import { CarrotRating } from '@/components/Carrot';
import { Icon } from '@/components/Icon';
import { IconBadge, ListRow, ListSection } from '@/components/List';
import { PressableScale } from '@/components/PressableScale';
import { TabScreen } from '@/components/TabScreen';
import { T } from '@/components/Text';
import { QUESTION_BY_ID } from '@/content/questions';
import type { Level, Role } from '@/content/types';
import { formatDate, useT } from '@/i18n';
import { carrotsFor } from '@/lib/coach';
import { dayKey, daysUntil, lastNDays, streak } from '@/lib/dates';
import { haptic } from '@/lib/haptics';
import { cancelReminders, requestNotificationPermission, scheduleReminders } from '@/lib/notifications';
import { type Answer, getApp, useApp } from '@/store/app';
import { Brand, useTheme } from '@/theme';

const HOURS = [7, 8, 9, 12, 18, 20];

export default function Me() {
  const { t, lang } = useT();
  const theme = useTheme();
  const s = useApp();
  const [hop, setHop] = useState(0);
  const { profile, settings, answers } = s;
  const locale = lang === 'fr' ? 'fr-FR' : 'en-US';

  const avg = answers.length ? Math.round(answers.reduce((x, a) => x + a.score, 0) / answers.length) : 0;
  const week = useMemo(() => {
    const days = lastNDays(7);
    const counts = days.map((d) => answers.filter((a) => dayKey(new Date(a.createdAt)) === dayKey(d)).length);
    return { days, counts, max: Math.max(3, ...counts) };
  }, [answers]);
  const dl = daysUntil(profile.interviewDate);
  const hourLabel = (h: number) => new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(new Date(2024, 0, 1, h));

  const setReminders = async (on: boolean) => {
    if (on) {
      const ok = await requestNotificationPermission();
      if (!ok) return;
      s.updateSettings({ reminders: true });
      scheduleReminders({ hour: settings.reminderHour, interviewDate: profile.interviewDate, lang }).catch(() => {});
    } else {
      s.updateSettings({ reminders: false });
      cancelReminders().catch(() => {});
    }
  };

  const pickRole = () =>
    showActionSheet({
      title: t.me.role,
      cancel: t.common.cancel,
      actions: (Object.keys(t.options.roles) as Role[]).map((r) => ({
        title: `${t.options.roles[r].emoji}  ${t.options.roles[r].label}`,
        checked: profile.role === r,
        onPress: () => s.updateProfile({ role: r }),
      })),
    });
  const pickLevel = () =>
    showActionSheet({
      title: t.me.level,
      cancel: t.common.cancel,
      actions: (Object.keys(t.options.levels) as Level[]).map((l) => ({
        title: `${t.options.levels[l].emoji}  ${t.options.levels[l].label}`,
        checked: profile.level === l,
        onPress: () => s.updateProfile({ level: l }),
      })),
    });
  const pickHour = () =>
    showActionSheet({
      title: t.me.reminderTime,
      cancel: t.common.cancel,
      actions: HOURS.map((h) => ({
        title: hourLabel(h),
        checked: settings.reminderHour === h,
        onPress: () => {
          s.updateSettings({ reminderHour: h });
          if (getApp().settings.reminders) scheduleReminders({ hour: h, interviewDate: profile.interviewDate, lang }).catch(() => {});
        },
      })),
    });
  const pickLang = () =>
    showActionSheet({
      title: t.me.language,
      cancel: t.common.cancel,
      actions: (
        [
          ['system', t.me.langSystem],
          ['en', 'English'],
          ['fr', 'Français'],
        ] as const
      ).map(([v, label]) => ({ title: label, checked: settings.language === v, onPress: () => s.updateSettings({ language: v }) })),
    });
  const reset = () =>
    showActionSheet({
      title: `${t.me.resetTitle}\n${t.me.resetBody}`,
      cancel: t.common.cancel,
      actions: [
        {
          title: t.me.reset,
          ios: 'trash',
          md: 'delete',
          destructive: true,
          onPress: () => {
            haptic.warning();
            s.resetProgress();
          },
        },
      ],
    });

  const langValue = settings.language === 'system' ? t.me.langSystem : settings.language === 'fr' ? 'Français' : 'English';

  return (
    <TabScreen title={t.me.title}>
      <Animated.View entering={FadeInDown.springify().damping(18)}>
        <Card style={styles.profile}>
          <View style={[styles.avatar, { backgroundColor: theme.accentSoft }]}>
            <Bunny
              size={84}
              mood={s.isPro ? 'proud' : 'happy'}
              tie={settings.tie}
              hop={hop}
              onPress={() => {
                haptic.soft();
                setHop((h) => h + 1);
              }}
            />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <T variant="title2" numberOfLines={1} style={{ flexShrink: 1 }}>
                {profile.name || '🐰'}
              </T>
              {s.isPro && (
                <View style={[styles.pro, { backgroundColor: theme.tint }]}>
                  <T variant="caption" color="#fff" style={{ fontWeight: '900' }}>
                    PRO
                  </T>
                </View>
              )}
            </View>
            <T variant="subhead" tone="secondary">
              {[profile.role && t.options.roles[profile.role].label, profile.level && t.options.levels[profile.level].label].filter(Boolean).join(' · ')}
            </T>
          </View>
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(60).springify().damping(18)} style={styles.grid}>
        <Stat value={answers.length} label={t.me.answers} color={Brand.indigo} />
        <Stat value={avg || '–'} label={t.me.avgScore} color={Brand.carrot} />
        <Stat value={`${streak(s.activeDays)}🔥`} label={t.me.streak} color={Brand.sun} />
        <Stat value={s.mastered.length} label={t.me.mastered} color={Brand.mint} />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(120).springify().damping(18)}>
        <Card style={{ gap: 12 }}>
          <T variant="headlineRounded">{t.me.thisWeek}</T>
          <View style={styles.bars} accessibilityLabel={`${t.me.thisWeek}: ${week.counts.join(', ')}`}>
            {week.days.map((d, i) => {
              const isToday = i === 6;
              const c = week.counts[i];
              return (
                <View key={i} style={styles.barCol}>
                  <T variant="caption" tone="secondary" style={{ opacity: c ? 1 : 0 }}>
                    {c}
                  </T>
                  <View style={[styles.barTrack, { backgroundColor: theme.fill }]}>
                    <View style={[styles.bar, { height: `${c ? Math.max(12, (c / week.max) * 100) : 0}%`, backgroundColor: isToday ? theme.tint : theme.accent }]} />
                  </View>
                  <T variant="caption" color={isToday ? theme.tint : theme.textSecondary} style={{ fontWeight: isToday ? '800' : '500' }}>
                    {new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(d)}
                  </T>
                </View>
              );
            })}
          </View>
        </Card>
      </Animated.View>

      <ListSection title={t.me.interview}>
        <ListRow
          left={<IconBadge ios="calendar" md="event" color={Brand.indigo} />}
          title={t.me.interviewDate}
          value={profile.interviewDate ? `${formatDate(profile.interviewDate, lang)}${dl !== null && dl >= 0 ? ` · ${t.common.days(dl)}` : ''}` : t.me.notSet}
          onPress={() => router.push('/interview-date')}
        />
      </ListSection>

      <ListSection title={t.me.profile}>
        <ListRow left={<IconBadge emoji={profile.role ? t.options.roles[profile.role].emoji : '✨'} color={theme.fill} />} title={t.me.role} value={profile.role ? t.options.roles[profile.role].label : t.me.notSet} onPress={pickRole} />
        <ListRow left={<IconBadge emoji={profile.level ? t.options.levels[profile.level].emoji : '🌱'} color={theme.fill} />} title={t.me.level} value={profile.level ? t.options.levels[profile.level].label : t.me.notSet} onPress={pickLevel} />
        <ListRow left={<IconBadge emoji={profile.goal ? t.options.goals[profile.goal].emoji : '🎯'} color={theme.fill} />} title={t.me.goal} value={profile.goal ? t.options.goals[profile.goal].label : t.me.notSet} />
      </ListSection>

      <ListSection title={t.me.history}>
        {answers.length === 0 ? <ListRow title={t.me.noHistory} left={<IconBadge emoji="🥕" color={theme.tintSoft} />} /> : answers.slice(0, 5).map((a) => <HistoryRow key={a.id} answer={a} />)}
      </ListSection>

      <ListSection title={t.me.tie}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.ties}>
          {(Object.keys(TIES) as TieName[]).map((tie) => {
            const on = settings.tie === tie;
            return (
              <PressableScale
                key={tie}
                feedback="selection"
                scaleTo={0.9}
                onPress={() => s.updateSettings({ tie })}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityLabel={tie}
                style={[styles.tie, { borderColor: on ? TIES[tie].main : 'transparent', backgroundColor: on ? `${TIES[tie].main}1A` : theme.fill }]}>
                <Bunny size={58} tie={tie} idle={false} mood={on ? 'joy' : 'happy'} />
                <View style={[styles.swatch, { backgroundColor: TIES[tie].main, borderColor: theme.card }]}>{on && <Icon ios="checkmark" md="check" size={9} color="#fff" weight="bold" />}</View>
              </PressableScale>
            );
          })}
        </ScrollView>
      </ListSection>

      <ListSection title={t.me.preferences}>
        <ListRow left={<IconBadge ios="bell.badge.fill" md="notifications" color="#FF3B30" />} title={t.me.reminders} right={<Toggle value={settings.reminders} onChange={setReminders} />} />
        {settings.reminders ? <ListRow left={<IconBadge ios="clock.fill" md="schedule" color="#FF9500" />} title={t.me.reminderTime} value={hourLabel(settings.reminderHour)} onPress={pickHour} /> : null}
        <ListRow left={<IconBadge ios="speaker.wave.2.fill" md="volume_up" color={Brand.indigo} />} title={t.me.voice} right={<Toggle value={settings.voice} onChange={(v) => s.updateSettings({ voice: v })} />} />
        <ListRow left={<IconBadge ios="hand.tap.fill" md="vibration" color="#34C759" />} title={t.me.haptics} right={<Toggle value={settings.haptics} onChange={(v) => s.updateSettings({ haptics: v })} />} />
        <ListRow left={<IconBadge ios="globe" md="language" color="#0A84FF" />} title={t.me.language} value={langValue} onPress={pickLang} />
      </ListSection>

      <ListSection>
        <ListRow
          left={<IconBadge emoji="👑" color={theme.tintSoft} />}
          title={t.me.pro}
          value={s.isPro ? t.me.proActive : undefined}
          right={
            !s.isPro ? (
              <T variant="subheadBold" color={theme.tint}>
                {t.me.proUpgrade}
              </T>
            ) : undefined
          }
          onPress={s.isPro ? undefined : () => router.push('/paywall')}
        />
      </ListSection>

      <ListSection title={t.me.data}>
        <ListRow left={<IconBadge ios="arrow.counterclockwise" md="replay" color="#8E8E93" />} title={t.me.replayOnboarding} onPress={() => s.restartOnboarding()} />
        <ListRow left={<IconBadge ios="trash.fill" md="delete" color="#FF3B30" />} title={t.me.reset} destructive onPress={reset} chevron={false} />
      </ListSection>

      <View style={{ alignItems: 'center', gap: 4, marginTop: -4 }}>
        <T variant="footnote" tone="tertiary">
          {t.me.about}
        </T>
        <T variant="caption" tone="tertiary">
          {t.me.version} {Constants.expoConfig?.version ?? '1.0.0'}
        </T>
      </View>
    </TabScreen>
  );
}

function HistoryRow({ answer }: { answer: Answer }) {
  const { t, lang, L } = useT();
  const theme = useTheme();
  const deleteAnswer = useApp((s) => s.deleteAnswer);
  const q = QUESTION_BY_ID[answer.questionId];
  return (
    <Link href={{ pathname: '/answer/[id]', params: { id: answer.id } }} asChild>
      <PressableScale
        feedback="selection"
        scaleTo={0.985}
        delayLongPress={350}
        onLongPress={() =>
          showActionSheet({
            title: q ? L(q.text) : undefined,
            cancel: t.common.cancel,
            actions: [{ title: t.me.deleteAnswer, ios: 'trash', md: 'delete', destructive: true, onPress: () => deleteAnswer(answer.id) }],
          })
        }
        style={styles.hRow}>
        <IconBadge ios={answer.mode === 'voice' ? 'waveform' : 'text.alignleft'} md={answer.mode === 'voice' ? 'graphic_eq' : 'notes'} color={answer.mode === 'voice' ? Brand.carrot : Brand.indigo} />
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="subheadBold" numberOfLines={1}>
            {q ? L(q.text) : '—'}
          </T>
          <T variant="caption" tone="secondary">
            {new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(answer.createdAt)}
          </T>
        </View>
        <CarrotRating value={carrotsFor(answer.score)} size={12} gap={1} />
        <Icon ios="chevron.right" md="chevron_right" size={13} color={theme.textTertiary} weight="semibold" />
      </PressableScale>
    </Link>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  const theme = useTheme();
  return (
    <Switch
      value={value}
      onValueChange={(v) => {
        haptic.selection();
        onChange(v);
      }}
      trackColor={{ true: theme.success, false: theme.fillStrong }}
      thumbColor="#fff"
      ios_backgroundColor={theme.fillStrong}
    />
  );
}

function Stat({ value, label, color }: { value: string | number; label: string; color: string }) {
  return (
    <Card style={styles.stat}>
      <View style={[styles.statDot, { backgroundColor: color }]} />
      <T variant="title1">{value}</T>
      <T variant="footnote" tone="secondary">
        {label}
      </T>
    </Card>
  );
}

const styles = StyleSheet.create({
  profile: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatar: { width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  pro: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { flexBasis: '40%', flexGrow: 1, paddingVertical: 14 },
  statDot: { width: 8, height: 8, borderRadius: 4, marginBottom: 6 },
  bars: { flexDirection: 'row', justifyContent: 'space-between', height: 120, gap: 8 },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  barTrack: { flex: 1, width: '70%', maxWidth: 26, borderRadius: 8, justifyContent: 'flex-end', overflow: 'hidden' },
  bar: { width: '100%', borderRadius: 8 },
  ties: { gap: 10, padding: 12 },
  tie: { width: 76, height: 84, borderRadius: 18, borderCurve: 'continuous', borderWidth: 2, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  swatch: { position: 'absolute', top: 6, right: 6, width: 18, height: 18, borderRadius: 9, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  hRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 11 },
});
