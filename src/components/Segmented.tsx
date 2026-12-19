import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import type { SFSymbol } from 'sf-symbols-typescript';

import { haptic } from '@/lib/haptics';
import { useTheme } from '@/theme';

import { Icon } from './Icon';
import { T } from './Text';

type Option<V extends string> = { value: V; label: string; icon?: { ios: SFSymbol; md: string } };

/** iOS-style segmented control with a springy sliding thumb. */
export function Segmented<V extends string>({ options, value, onChange }: { options: Option<V>[]; value: V; onChange: (v: V) => void }) {
  const theme = useTheme();
  const [w, setW] = useState(0);
  const idx = Math.max(0, options.findIndex((o) => o.value === value));
  const x = useSharedValue(0);
  const seg = w / options.length;
  useEffect(() => {
    x.value = withSpring(idx * seg, { damping: 20, stiffness: 260, mass: 0.7 });
  }, [idx, seg, x]);
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <View style={[styles.track, { backgroundColor: theme.fill }]} onLayout={(e) => setW(e.nativeEvent.layout.width - 4)} accessibilityRole="tablist">
      {w > 0 && <Animated.View style={[styles.thumb, { width: seg, backgroundColor: theme.scheme === 'dark' ? theme.cardElevated : '#fff', shadowColor: theme.shadow }, thumb]} />}
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            style={styles.item}
            onPress={() => {
              if (!on) {
                haptic.selection();
                onChange(o.value);
              }
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}>
            {o.icon ? <Icon ios={o.icon.ios} md={o.icon.md as never} size={14} color={on ? theme.text : theme.textSecondary} weight="semibold" /> : null}
            <T variant="subheadBold" color={on ? theme.text : theme.textSecondary}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', borderRadius: 12, padding: 2, height: 38, borderCurve: 'continuous' },
  thumb: {
    position: 'absolute',
    top: 2,
    left: 2,
    bottom: 2,
    borderRadius: 10,
    borderCurve: 'continuous',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  item: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
});
