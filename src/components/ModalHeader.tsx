import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT } from '@/i18n';

import { GlassIconButton } from './Glass';
import { T } from './Text';

/** Floating header for full-screen modals: glass close button, centered title, optional trailing slot. */
export function ModalHeader({ title, onClose, right, children }: { title?: string; onClose: () => void; right?: ReactNode; children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  const { t } = useT();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
      <GlassIconButton ios="xmark" md="close" label={t.common.close} onPress={onClose} size={40} />
      <View style={styles.center}>
        {children ?? (
          <T variant="headlineRounded" numberOfLines={1}>
            {title}
          </T>
        )}
      </View>
      <View style={styles.side}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 8, gap: 12 },
  center: { flex: 1, alignItems: 'center' },
  side: { width: 40, alignItems: 'flex-end' },
});
