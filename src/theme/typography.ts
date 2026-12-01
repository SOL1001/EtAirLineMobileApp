import {TextStyle} from 'react-native';
import {colors} from './colors';
import {fonts} from './fonts';

export const typography = {
  display: {
    fontFamily: fonts.bold,
    fontSize: 32,
    color: colors.text,
    letterSpacing: -0.5,
  } satisfies TextStyle,
  h1: {
    fontFamily: fonts.bold,
    fontSize: 28,
    color: colors.text,
    letterSpacing: -0.3,
  } satisfies TextStyle,
  h2: {
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.text,
  } satisfies TextStyle,
  h3: {
    fontFamily: fonts.semiBold,
    fontSize: 18,
    color: colors.text,
  } satisfies TextStyle,
  body: {
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
  } satisfies TextStyle,
  bodyMedium: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
  } satisfies TextStyle,
  caption: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  } satisfies TextStyle,
  captionMedium: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  } satisfies TextStyle,
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.textSecondary,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  } satisfies TextStyle,
  button: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.white,
  } satisfies TextStyle,
} as const;
