import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {colors, fonts, radius, spacing} from '../theme';

type Tone = 'neutral' | 'success' | 'warning' | 'error' | 'accent' | 'primary';

const tones: Record<Tone, {bg: string; text: string}> = {
  neutral: {bg: colors.border, text: colors.textSecondary},
  success: {bg: colors.successSoft, text: colors.success},
  warning: {bg: colors.warningSoft, text: colors.warning},
  error: {bg: colors.errorSoft, text: colors.error},
  accent: {bg: colors.accentSoft, text: colors.accent},
  primary: {bg: colors.primarySoft, text: colors.primary},
};

type Props = {
  label: string;
  tone?: Tone;
};

export function Badge({label, tone = 'neutral'}: Props) {
  const t = tones[tone];
  return (
    <View style={[styles.badge, {backgroundColor: t.bg}]}>
      <Text style={[styles.text, {color: t.text}]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.full,
  },
  text: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
  },
});
