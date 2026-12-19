import { View, type ViewProps } from 'react-native';

import { Radius, useTheme } from '@/theme';

export function Card({ style, padded = true, ...rest }: ViewProps & { padded?: boolean }) {
  const theme = useTheme();
  return (
    <View
      {...rest}
      style={[
        {
          backgroundColor: theme.card,
          borderRadius: Radius.lg,
          borderCurve: 'continuous',
          padding: padded ? 16 : 0,
          shadowColor: theme.shadow,
          shadowOpacity: theme.scheme === 'dark' ? 0 : 0.06,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 4 },
          elevation: theme.scheme === 'dark' ? 0 : 1,
        },
        style,
      ]}
    />
  );
}
