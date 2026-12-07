import { Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';

// Font assets loaded once in the root layout.
export const fontAssets = { Inter_400Regular, Inter_600SemiBold, Inter_700Bold };

// Use these instead of fontWeight: each weight is its own font family,
// and fontWeight alone won't pick the right file on Android.
export const fonts = {
  regular: 'Inter_400Regular',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;
