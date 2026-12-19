import { darkColors, lightColors, type ThemeColors } from './colors';
import {
  borderRadius,
  spacing,
  type BorderRadius,
  type Spacing,
} from './spacing';
import { typography, type Typography } from './typography';

export type ThemeMode = 'light' | 'dark';

export interface Theme {
  mode: ThemeMode;
  colors: ThemeColors;
  spacing: Spacing;
  borderRadius: BorderRadius;
  typography: Typography;
}

export const lightTheme: Theme = {
  mode: 'light',
  colors: lightColors,
  spacing,
  borderRadius,
  typography,
};

export const darkTheme: Theme = {
  mode: 'dark',
  colors: darkColors,
  spacing,
  borderRadius,
  typography,
};

export { darkColors, lightColors, type ThemeColors } from './colors';
export {
  borderRadius,
  spacing,
  type BorderRadius,
  type Spacing,
} from './spacing';
export {
  typography,
  type Typography,
  type TypographyVariant,
} from './typography';
