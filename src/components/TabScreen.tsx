import { Stack } from 'expo-router';
import { forwardRef, type ReactNode } from 'react';
import { Platform, ScrollView, type ScrollViewInstance, type ScrollViewProps, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

import { T } from './Text';

type Props = ScrollViewProps & {
  title: string;
  /** Trailing header item (iOS native header) / next to the large title elsewhere. */
  headerRight?: () => ReactNode;
  /** iOS: native search field that lives in the navigation bar. */
  search?: { placeholder: string; onChange: (text: string) => void };
  children: ReactNode;
};

/**
 * A tab root screen with a large title.
 * iOS: the real UINavigationBar large title that collapses on scroll, with a blurred bar.
 * Android & web: an in-content large title (there is no native large title there).
 */
export const TabScreen = forwardRef<ScrollViewInstance, Props>(function TabScreen({ title, headerRight, search, children, contentContainerStyle, ...rest }, ref) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const ios = Platform.OS === 'ios';
  return (
    <>
      <Stack.Screen
        options={
          ios
            ? {
                title,
                headerShown: true,
                headerLargeTitle: true,
                headerTransparent: true,
                headerBlurEffect: theme.scheme === 'dark' ? 'systemChromeMaterialDark' : 'systemChromeMaterialLight',
                headerLargeStyle: { backgroundColor: 'transparent' },
                headerRight,
                headerSearchBarOptions: search
                  ? {
                      placeholder: search.placeholder,
                      onChangeText: (e) => search.onChange(e.nativeEvent.text),
                      hideWhenScrolling: true,
                      tintColor: theme.tint,
                    }
                  : undefined,
              }
            : { title, headerShown: false }
        }
      />
      <ScrollView
        ref={ref}
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        style={{ backgroundColor: theme.background }}
        contentContainerStyle={[styles.content, !ios && { paddingTop: insets.top + 12 }, { paddingBottom: insets.bottom + 110 }, contentContainerStyle]}
        {...rest}>
        {!ios && (
          <View style={styles.largeTitle}>
            <T variant="largeTitle" style={{ flex: 1 }} accessibilityRole="header">
              {title}
            </T>
            {headerRight?.()}
          </View>
        )}
        {children}
      </ScrollView>
    </>
  );
});

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, gap: 22 },
  largeTitle: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: -6 },
});
