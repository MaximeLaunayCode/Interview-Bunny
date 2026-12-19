import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Platform, type StyleProp, StyleSheet, type ViewStyle } from 'react-native';

import { showActionSheet, type SheetAction } from './ActionSheet';
import { PressableScale } from './PressableScale';

type Props = {
  href: Href;
  actions: SheetAction[];
  title?: string;
  /** iOS: show a live "peek" of the destination on long press. */
  preview?: boolean;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

/**
 * A tappable card that navigates on tap and opens a context menu on long press.
 * iOS gets the real UIKit context menu with a live preview (peek & pop); Android and web get
 * a bottom action sheet with the same actions.
 */
export function MenuLink({ href, actions, title, preview = true, children, style, accessibilityLabel }: Props) {
  if (Platform.OS === 'ios') {
    return (
      <Link href={href} asChild>
        <Link.Trigger>
          <PressableScale style={StyleSheet.flatten(style)} scaleTo={0.98} accessibilityLabel={accessibilityLabel} accessibilityRole="link">
            {children}
          </PressableScale>
        </Link.Trigger>
        {preview ? <Link.Preview /> : null}
        <Link.Menu title={title}>
          {actions.map((a) => (
            <Link.MenuAction key={a.title} icon={a.ios} destructive={a.destructive} onPress={a.onPress}>
              {a.title}
            </Link.MenuAction>
          ))}
        </Link.Menu>
      </Link>
    );
  }
  return (
    <Link href={href} asChild>
      <PressableScale
        style={StyleSheet.flatten(style)}
        scaleTo={0.98}
        delayLongPress={350}
        onLongPress={() => showActionSheet({ title, actions })}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="link">
        {children}
      </PressableScale>
    </Link>
  );
}
