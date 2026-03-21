export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeColors {
  accent: string;
  accentBg: string;
  positive: string;
  positiveBg: string;
  negative: string;
  negativeBg: string;
  bg: string;
  cardBg: string;
  border: string;
  text: string;
  textH: string;
  errorRed: string;
  inputBg: string;
  headerBg: string;
  safeAreaBg: string;
}

export const LIGHT_THEME: ThemeColors = {
  accent: '#6366F1',
  accentBg: '#EEF2FF',
  positive: '#10B981',
  positiveBg: '#F0FDF9',
  negative: '#EF4444',
  negativeBg: '#FFF5F5',
  bg: '#F1F5F9',
  cardBg: '#FFFFFF',
  border: '#E2E8F0',
  text: '#64748B',
  textH: '#1E293B',
  errorRed: '#EF4444',
  inputBg: '#F8FAFC',
  headerBg: '#FFFFFF',
  safeAreaBg: '#F1F5F9',
};

export const DARK_THEME: ThemeColors = {
  accent: '#818CF8',
  accentBg: '#312E81',
  positive: '#34D399',
  positiveBg: '#064E3B',
  negative: '#F87171',
  negativeBg: '#7F1D1D',
  bg: '#0F172A',
  cardBg: '#1E293B',
  border: '#334155',
  text: '#94A3B8',
  textH: '#F1F5F9',
  errorRed: '#F87171',
  inputBg: '#334155',
  headerBg: '#1E293B',
  safeAreaBg: '#0F172A',
};
