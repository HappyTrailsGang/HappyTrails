import { StyleSheet, Text, type TextProps } from 'react-native';
import { fonts } from '@/constants/fonts';

// Drop-in replacement for react-native's Text that applies the app's default font.
// A fontFamily in `style` still overrides it.
export function AppText({ style, ...rest }: TextProps) {
  return <Text style={[styles.base, style]} {...rest} />;
}

const styles = StyleSheet.create({
  base: { fontFamily: fonts.regular },
});
