import { Platform, type TextStyle } from 'react-native';

/**
 * Typography mirrors Apple's Dynamic Type scale. Display styles use SF Pro Rounded on iOS
 * (the friendliest Apple face) and Nunito on Android / web, which shares its soft geometry.
 */
const rounded = (weight: '700' | '800' | '900'): TextStyle =>
  Platform.select<TextStyle>({
    ios: { fontFamily: 'ui-rounded', fontWeight: weight },
    default: {
      fontFamily: weight === '700' ? 'Nunito_700Bold' : weight === '800' ? 'Nunito_800ExtraBold' : 'Nunito_900Black',
    },
  })!;

const roundedRegular: TextStyle = Platform.select<TextStyle>({
  ios: { fontFamily: 'ui-rounded', fontWeight: '600' },
  default: { fontFamily: 'Nunito_600SemiBold' },
})!;

const sans = (weight: TextStyle['fontWeight']): TextStyle =>
  Platform.select<TextStyle>({
    web: { fontFamily: 'Nunito_600SemiBold', fontWeight: weight },
    default: { fontWeight: weight },
  })!;

export const Type = {
  hero: { ...rounded('900'), fontSize: 40, lineHeight: 44, letterSpacing: -0.6 },
  largeTitle: { ...rounded('800'), fontSize: 34, lineHeight: 40, letterSpacing: -0.4 },
  title1: { ...rounded('800'), fontSize: 28, lineHeight: 33, letterSpacing: -0.3 },
  title2: { ...rounded('800'), fontSize: 22, lineHeight: 27, letterSpacing: -0.2 },
  title3: { ...rounded('700'), fontSize: 20, lineHeight: 25, letterSpacing: -0.1 },
  headline: { ...sans('600'), fontSize: 17, lineHeight: 22, letterSpacing: -0.3 },
  headlineRounded: { ...rounded('700'), fontSize: 17, lineHeight: 22 },
  body: { ...sans('400'), fontSize: 17, lineHeight: 23, letterSpacing: -0.3 },
  bodyRounded: { ...roundedRegular, fontSize: 17, lineHeight: 23 },
  callout: { ...sans('400'), fontSize: 16, lineHeight: 21, letterSpacing: -0.2 },
  subhead: { ...sans('400'), fontSize: 15, lineHeight: 20, letterSpacing: -0.2 },
  subheadBold: { ...sans('600'), fontSize: 15, lineHeight: 20, letterSpacing: -0.2 },
  footnote: { ...sans('400'), fontSize: 13, lineHeight: 18, letterSpacing: -0.1 },
  footnoteBold: { ...sans('600'), fontSize: 13, lineHeight: 18, letterSpacing: -0.1 },
  caption: { ...sans('500'), fontSize: 12, lineHeight: 16 },
  captionCaps: { ...rounded('800'), fontSize: 12, lineHeight: 16, letterSpacing: 0.8, textTransform: 'uppercase' },
  number: { ...rounded('900'), fontVariant: ['tabular-nums'] },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof Type;
