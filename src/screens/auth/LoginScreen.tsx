import React, {useState} from 'react';
import {Pressable, StyleSheet, Text, TextInput, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Button, PageLayout} from '../../components';
import {ApiError} from '../../api/client';
import {useAuth} from '../../context/AuthContext';
import {disclaimer} from '../../data/constants';
import {colors, fonts, radius, spacing, typography} from '../../theme';
import {RootStackParamList} from '../../types';
import {showToast} from '../../utils/toast';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({navigation}: Props) {
  const {login} = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    if (!identifier.trim() || !password) {
      showToast('Enter your phone/email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(identifier, password);
      showToast('Welcome back.');
      navigation.reset({index: 0, routes: [{name: 'MainTabs'}]});
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Unable to log in. Check your connection and try again.';
      showToast(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageLayout
      title="Welcome back"
      subtitle="Sign in to continue your preparation"
      showBack
      enableRefresh={false}
      keyboardAware>
      <Text style={styles.label}>Phone or email</Text>
      <TextInput
        value={identifier}
        onChangeText={setIdentifier}
        placeholder="name@email.com or +251..."
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        autoCapitalize="none"
        editable={!submitting}
        returnKeyType="next"
        blurOnSubmit={false}
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        value={password}
        onChangeText={setPassword}
        placeholder="Enter your password"
        placeholderTextColor={colors.textMuted}
        secureTextEntry
        style={styles.input}
        editable={!submitting}
        returnKeyType="done"
        onSubmitEditing={() => {
          void onSubmit();
        }}
      />

      <View style={styles.row}>
        <Pressable
          style={styles.remember}
          onPress={() => setRemember(v => !v)}
          accessibilityRole="checkbox"
          accessibilityState={{checked: remember}}>
          <View style={[styles.checkbox, remember && styles.checkboxOn]} />
          <Text style={styles.rememberText}>Remember me</Text>
        </Pressable>
        <Pressable onPress={() => navigation.navigate('ForgotPassword')}>
          <Text style={styles.link}>Forgot password?</Text>
        </Pressable>
      </View>

      <Button
        title={submitting ? 'Signing in…' : 'Log in'}
        onPress={onSubmit}
        disabled={submitting}
        loading={submitting}
        style={styles.cta}
      />

      <Pressable
        onPress={() => navigation.navigate('Register')}
        disabled={submitting}>
        <Text style={styles.footerText}>
          New here? <Text style={styles.link}>Create account</Text>
        </Text>
      </Pressable>

      <Text style={styles.disclaimer}>{disclaimer}</Text>
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.text,
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
    marginTop: spacing.xs,
  },
  remember: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  rememberText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textSecondary,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  checkboxOn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  link: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.primary,
  },
  cta: {
    marginBottom: spacing.lg,
  },
  footerText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  disclaimer: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xxl,
  },
});
