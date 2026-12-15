import { StyleSheet } from 'react-native';
import { fonts as Fonts } from './fonts';

export const Typography = {
  heading: StyleSheet.create({
    h1: {
      fontFamily: Fonts.semibold,
      fontSize: 40,
    },
    h2: {
      fontFamily: Fonts.bold,
      fontSize: 32,
    },
    h3: {
      fontFamily: Fonts.bold,
      fontSize: 24,
    },
    h4: {
      fontFamily: Fonts.bold,
      fontSize: 20,
    },
    h5: {
      fontFamily: Fonts.medium,
      fontSize: 16,
    },
    h6: {
      fontFamily: Fonts.medium,
      fontSize: 14,
    },
  }),
  body: StyleSheet.create({
    p1Reg: {
      fontFamily: Fonts.regular,
      fontSize: 14,
      // Line Height for P1 is 175%
      lineHeight: 14 * 1.75,
    },
    p1Med: {
      fontFamily: Fonts.medium,
      fontSize: 14,
      // Line Height for P1 is 175%
      lineHeight: 14 * 1.75,
    },
    p2Reg: {
      fontFamily: Fonts.regular,
      fontSize: 12,
    },
    p2Med: {
      fontFamily: Fonts.medium,
      fontSize: 12,
    },
  }),
  label: StyleSheet.create({
    l1Reg: {
      fontFamily: Fonts.regular,
      fontSize: 12,
    },
    l1Med: {
      fontFamily: Fonts.medium,
      fontSize: 12,
    },
  }),
};
