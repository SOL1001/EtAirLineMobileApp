import React, {useState} from 'react';
import {StyleSheet, Text, TextInput} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Button, Screen} from '../../components';
import {colors, radius, spacing, typography} from '../../theme';
import {RootStackParamList} from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen({navigation}: Props) {
  const [value, setValue] = useState('');

  return (
    <Screen contentStyle={styles.content}>
      <Text style={typography.h1}>Reset password</Text>
      <Text style={styles.sub}>
        Enter your email or phone number and we will send reset instructions.
      </Text>
      <Text style={styles.label}>Phone or email</Text>
      <TextInput
        value={value}
        onChangeText={setValue}
        style={styles.input}
        placeholderTextColor={colors.textMuted}
        placeholder="name@email.com or +251..."
        autoCapitalize="none"
      />
      <Button title="Send reset link" onPress={() => navigation.goBack()} />
      <Button
        title="Back to login"
        variant="ghost"
        onPress={() => navigation.goBack()}
        style={styles.back}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {paddingTop: spacing.xxl},
  sub: {...typography.caption, marginVertical: spacing.md},
  label: {
    ...typography.captionMedium,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    ...typography.body,
    marginBottom: spacing.lg,
  },
  back: {marginTop: spacing.sm},
});
