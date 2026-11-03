import { colors } from './colors';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface SemanticThemeTokens {
  background: string;
  surface: string;
  surfaceSubtle: string;
  border: string;
  borderSubtle: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryHover: string;
  secondary: string;
  accent: string;
  success: string;
  error: string;
  warning: string;
  caret: string;
  charPending: string;
  charCorrect: string;
  charIncorrect: string;
  charIncorrectBg: string;
}

export const lightTheme: SemanticThemeTokens = {
  background: colors.neutral[50], // #F8FAFC
  surface: '#FFFFFF',
  surfaceSubtle: colors.neutral[100], // #F1F5F9
  border: colors.neutral[200], // #E2E8F0
  borderSubtle: colors.neutral[100],
  textPrimary: colors.neutral[900], // #0F172A
  textSecondary: colors.neutral[700],
  textMuted: colors.neutral[400],
  primary: colors.primary[600], // #4F46E5
  primaryHover: colors.primary[700],
  secondary: colors.secondary[500], // #8B5CF6
  accent: colors.accent.blue,
  success: colors.success[500],
  error: colors.error[500],
  warning: colors.accent.amber,
  caret: colors.primary[600],
  charPending: colors.neutral[400],
  charCorrect: colors.success[600],
  charIncorrect: colors.error[600],
  charIncorrectBg: colors.error[50],
};

export const darkTheme: SemanticThemeTokens = {
  background: colors.neutral[950], // #0B0F19
  surface: '#151E2E',
  surfaceSubtle: colors.neutral[900], // #0F172A
  border: colors.neutral[800], // #1E293B
  borderSubtle: colors.neutral[900],
  textPrimary: colors.neutral[50], // #F8FAFC
  textSecondary: colors.neutral[300],
  textMuted: colors.neutral[500],
  primary: colors.primary[500], // #6366F1
  primaryHover: colors.primary[400],
  secondary: colors.secondary[400],
  accent: colors.accent.blue,
  success: colors.success[400],
  error: colors.error[400],
  warning: colors.accent.amber,
  caret: colors.primary[400],
  charPending: colors.neutral[600],
  charCorrect: colors.success[400],
  charIncorrect: colors.error[400],
  charIncorrectBg: 'rgba(239, 68, 68, 0.15)',
};
