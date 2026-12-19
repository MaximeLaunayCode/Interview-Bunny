import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { Radius, useTheme } from '@/theme';

import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { T } from './Text';

function useSelectAnim(selected: boolean) {
  const v = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    v.value = withTiming(selected ? 1 : 0, { duration: 180 });
  }, [selected, v]);
  return v;
}

export function OptionRow({
  emoji,
  label,
  sub,
  selected,
  onPress,
  multi,
}: {
  emoji?: string;
  label: string;
  sub?: string;
  selected: boolean;
  onPress: () => void;
  multi?: boolean;
}) {
  const theme = useTheme();
  const v = useSelectAnim(selected);
  const box = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(v.value, [0, 1], [theme.card, theme.tintSoft]),
    borderColor: interpolateColor(v.value, [0, 1], [theme.separator, theme.tint]),
  }));
  const check = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    check.value = withSpring(selected ? 1 : 0, { damping: 12, stiffness: 300 });
  }, [selected, check]);
  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: check.value }], opacity: check.value }));
  return (
    <PressableScale onPress={onPress} feedback="selection" scaleTo={0.98} accessibilityRole={multi ? 'checkbox' : 'radio'} accessibilityState={{ checked: selected }}>
      <Animated.View style={[styles.row, box]}>
        {emoji ? <T style={styles.emoji}>{emoji}</T> : null}
        <View style={{ flex: 1 }}>
          <T variant="headline">{label}</T>
          {sub ? (
            <T variant="footnote" tone="secondary">
              {sub}
            </T>
          ) : null}
        </View>
        <View style={[styles.check, multi ? styles.square : styles.circle, { borderColor: selected ? theme.tint : theme.fillStrong }]}>
          <Animated.View style={[StyleSheet.absoluteFill, styles.checkFill, multi ? styles.square : styles.circle, { backgroundColor: theme.tint }, checkStyle]}>
            <Icon ios="checkmark" md="check" size={13} color="#fff" weight="bold" />
          </Animated.View>
        </View>
      </Animated.View>
    </PressableScale>
  );
}

export function OptionTile({ emoji, label, selected, onPress }: { emoji: string; label: string; selected: boolean; onPress: () => void }) {
  const theme = useTheme();
  const v = useSelectAnim(selected);
  const box = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(v.value, [0, 1], [theme.card, theme.tintSoft]),
    borderColor: interpolateColor(v.value, [0, 1], [theme.separator, theme.tint]),
    transform: [{ scale: 1 + v.value * 0.02 }],
  }));
  return (
    <PressableScale onPress={onPress} feedback="selection" scaleTo={0.95} style={styles.tileWrap} accessibilityRole="radio" accessibilityState={{ checked: selected }}>
      <Animated.View style={[styles.tile, box]}>
        <T style={styles.tileEmoji}>{emoji}</T>
        <T variant="subheadBold" center numberOfLines={2}>
          {label}
        </T>
      </Animated.View>
    </PressableScale>
  );
}

export function ProgressBar({ progress }: { progress: number }) {
  const theme = useTheme();
  const p = useSharedValue(progress);
  useEffect(() => {
    p.value = withSpring(progress, { damping: 20, stiffness: 120 });
  }, [progress, p]);
  const fill = useAnimatedStyle(() => ({ width: `${Math.max(4, p.value * 100)}%` }));
  return (
    <View style={[styles.track, { backgroundColor: theme.fill }]} accessibilityRole="progressbar" accessibilityValue={{ now: Math.round(progress * 100), min: 0, max: 100 }}>
      <Animated.View style={[styles.fill, { backgroundColor: theme.tint }, fill]} />
    </View>
  );
}

export function Chip({ label, selected, onPress, emoji }: { label: string; selected?: boolean; onPress?: () => void; emoji?: string }) {
  const theme = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      feedback="selection"
      scaleTo={0.94}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, { backgroundColor: selected ? theme.text : theme.card, borderColor: selected ? theme.text : theme.separator }]}>
      {emoji ? <T variant="subhead">{emoji}</T> : null}
      <T variant="subheadBold" color={selected ? theme.background : theme.text}>
        {label}
      </T>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderRadius: Radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1.5,
  },
  emoji: { fontSize: 26, lineHeight: 32 },
  check: { width: 24, height: 24, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  checkFill: { alignItems: 'center', justifyContent: 'center', margin: -2 },
  circle: { borderRadius: 12 },
  square: { borderRadius: 7 },
  tileWrap: { width: '100%' },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 18,
    paddingHorizontal: 10,
    borderRadius: Radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    minHeight: 104,
  },
  tileEmoji: { fontSize: 32, lineHeight: 40 },
  track: { height: 6, borderRadius: 3, overflow: 'hidden', flex: 1 },
  fill: { height: '100%', borderRadius: 3 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
