import { useColorScheme } from 'react-native';

import { Palette, type Theme } from './colors';

export * from './colors';
export * from './type';

export const Radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 } as const;
export const Space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 } as const;

export function useTheme(): Theme {
  const scheme = useColorScheme();
  return scheme === 'dark' ? Palette.dark : Palette.light;
}
