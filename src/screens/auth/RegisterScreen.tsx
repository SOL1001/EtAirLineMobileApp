import React, {useState} from 'react';
import {Pressable, StyleSheet, Text, TextInput, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Button, PageLayout} from '../../components';
import {ApiError} from '../../api/client';
import {useAuth} from '../../context/AuthContext';
import {colors, fonts, radius, spacing} from '../../theme';
import {RootStackParamList} from '../../types';
import {showToast} from '../../utils/toast';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export function RegisterScreen({navigation}: Props) {
  const {register} = useAuth();
  const [firstName, setFirstName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    if (
      !firstName.trim() ||
      !fatherName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password
    ) {
      showToast('Please fill in all fields.');
      return;
    }
    if (password !== confirm) {
      showToast('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        first_name: firstName.trim(),
        father_name: fatherName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      showToast('Account created.');
      navigation.reset({index: 0, routes: [{name: 'CareerSetup'}]});
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Unable to create account. Try again.';
      showToast(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageLayout
      title="Create account"
      subtitle="Start building your exam readiness today"
      showBack
      enableRefresh={false}
      keyboardAware>
      {[
        {
          label: 'First name',
          value: firstName,
          set: setFirstName,
          secure: false,
          autoCapitalize: 'words' as const,
          keyboardType: 'default' as const,
        },
        {
          label: 'Father name',
          value: fatherName,
          set: setFatherName,
          secure: false,
          autoCapitalize: 'words' as const,
          keyboardType: 'default' as const,
        },
        {
          label: 'Email',
          value: email,
          set: setEmail,
          secure: false,
          autoCapitalize: 'none' as const,
          keyboardType: 'email-address' as const,
        },
        {
          label: 'Phone number',
          value: phone,
          set: setPhone,
          secure: false,
          autoCapitalize: 'none' as const,
          keyboardType: 'phone-pad' as const,
        },
        {
          label: 'Password',
          value: password,
          set: setPassword,
          secure: true,
          autoCapitalize: 'none' as const,
          keyboardType: 'default' as const,
        },
        {
          label: 'Confirm password',
          value: confirm,
          set: setConfirm,
          secure: true,
          autoCapitalize: 'none' as const,
          keyboardType: 'default' as const,
        },
      ].map((field, index, list) => (
        <View key={field.label}>
          <Text style={styles.label}>{field.label}</Text>
          <TextInput
            value={field.value}
            onChangeText={field.set}
            secureTextEntry={field.secure}
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            autoCapitalize={field.autoCapitalize}
            keyboardType={field.keyboardType}
            editable={!submitting}
            returnKeyType={index === list.length - 1 ? 'done' : 'next'}
            blurOnSubmit={index === list.length - 1}
            onSubmitEditing={() => {
              if (index === list.length - 1) {
                void onSubmit();
              }
            }}
          />
        </View>
      ))}

      <Button
        title={submitting ? 'Creating…' : 'Create account'}
        onPress={onSubmit}
        disabled={submitting}
        loading={submitting}
        style={styles.cta}
      />
      <Pressable onPress={() => navigation.goBack()} disabled={submitting}>
        <Text style={styles.footer}>
          Already have an account? <Text style={styles.link}>Log in</Text>
        </Text>
      </Pressable>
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
  },
  cta: {marginTop: spacing.lg, marginBottom: spacing.md},
  footer: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  link: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.primary,
  },
});
