import React, {useState} from 'react';
import {StyleSheet, Text, TextInput} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Button, Screen} from '../../components';
import {useAuth} from '../../context/AuthContext';
import {displayName} from '../../types/auth';
import {colors, radius, spacing, typography} from '../../theme';
import {RootStackParamList} from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'EditProfile'>;

export function EditProfileScreen({navigation}: Props) {
  const {user} = useAuth();
  const [name, setName] = useState(displayName(user));
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');

  return (
    <Screen scroll>
      <Text style={[typography.h1, styles.title]}>Edit profile</Text>
      <Text style={styles.label}>Full name</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} />
      <Text style={styles.label}>Email</Text>
      <TextInput style={styles.input} value={email} onChangeText={setEmail} />
      <Text style={styles.label}>Phone</Text>
      <TextInput style={styles.input} value={phone} onChangeText={setPhone} />
      <Button title="Save changes" onPress={() => navigation.goBack()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {marginTop: spacing.sm, marginBottom: spacing.lg},
  label: {...typography.captionMedium, color: colors.text, marginBottom: spacing.xs},
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...typography.body,
    marginBottom: spacing.md,
  },
});
