import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

import { T } from './Text';

const INSETS = { top: 54, bottom: 30, left: 0, right: 0 };

/** In a desktop browser, present the app inside an iPhone-sized frame so it reads like the real thing. */
export function WebFrame({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const theme = useTheme();
  const framed = width > 600 && height > 700;
  if (!framed) return <View style={{ flex: 1 }}>{children}</View>;
  return (
    <View style={[styles.backdrop, { backgroundColor: theme.scheme === 'dark' ? '#121018' : '#E9E6F5' }]}>
      <View style={[styles.phone, { height: Math.min(852, height - 40), backgroundColor: theme.background }]}>
        <SafeAreaInsetsContext.Provider value={INSETS}>{children}</SafeAreaInsetsContext.Provider>
        <View
          pointerEvents="none"
          style={[styles.scrim, { backgroundImage: `linear-gradient(${theme.background} 55%, ${theme.background}00)` } as object]}
        />
        <View pointerEvents="none" style={styles.statusBar}>
          <T variant="subheadBold" style={{ width: 80, textAlign: 'center' }}>
            9:41
          </T>
          <View style={styles.island} />
          <View style={{ width: 80, flexDirection: 'row', gap: 4, justifyContent: 'center', alignItems: 'center' }}>
            <View style={[styles.bars, { backgroundColor: theme.text }]} />
            <View style={[styles.battery, { borderColor: theme.text }]}>
              <View style={{ flex: 1, backgroundColor: theme.text, borderRadius: 1.5 }} />
            </View>
          </View>
        </View>
        <View pointerEvents="none" style={[styles.home, { backgroundColor: theme.text }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  phone: {
    width: 393,
    borderRadius: 54,
    overflow: 'hidden',
    borderWidth: 11,
    borderColor: '#17141F',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 20 },
  },
  scrim: { position: 'absolute', top: 0, left: 0, right: 0, height: 60 },
  statusBar: { position: 'absolute', top: 0, left: 0, right: 0, height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingTop: 6 },
  island: { width: 120, height: 34, borderRadius: 20, backgroundColor: '#000' },
  bars: { width: 17, height: 11, borderRadius: 2, opacity: 0.9 },
  battery: { width: 25, height: 12, borderRadius: 4, borderWidth: 1.2, padding: 1.5, opacity: 0.9 },
  home: { position: 'absolute', bottom: 8, alignSelf: 'center', width: 134, height: 5, borderRadius: 3, opacity: 0.85 },
});
