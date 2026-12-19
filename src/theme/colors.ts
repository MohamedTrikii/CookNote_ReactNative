export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  primary: string;
  primaryLight: string;
  secondary: string;
  secondaryLight: string;
  border: string;
  error: string;
  errorLight: string;
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  star: string;
  overlay: string;
}

export const lightColors: ThemeColors = {
  background: '#FAF8F5',
  surface: '#FFFFFF',
  surfaceElevated: '#F3EFEA',
  text: '#1F2421',
  textSecondary: '#5A615D',
  textMuted: '#8B928E',
  textInverse: '#FFFFFF',
  primary: '#E05A2B',
  primaryLight: '#FDECE6',
  secondary: '#2D7D5E',
  secondaryLight: '#E6F4EE',
  border: '#E5DFD7',
  error: '#D64045',
  errorLight: '#FBEAEA',
  success: '#2D7D5E',
  successLight: '#E6F4EE',
  warning: '#D9822B',
  warningLight: '#FDF1E4',
  star: '#F5A623',
  overlay: 'rgba(31, 36, 33, 0.45)',
};

export const darkColors: ThemeColors = {
  background: '#141615',
  surface: '#1E2220',
  surfaceElevated: '#272C29',
  text: '#F4F4F2',
  textSecondary: '#B3B8B5',
  textMuted: '#7E8581',
  textInverse: '#141615',
  primary: '#F07348',
  primaryLight: '#3B231B',
  secondary: '#4AA982',
  secondaryLight: '#1B362B',
  border: '#2F3532',
  error: '#EF6468',
  errorLight: '#3A1E20',
  success: '#4AA982',
  successLight: '#1B362B',
  warning: '#F0A24B',
  warningLight: '#3A2B18',
  star: '#F5B642',
  overlay: 'rgba(0, 0, 0, 0.65)',
};
