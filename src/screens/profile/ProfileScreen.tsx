import React, {useCallback} from 'react';
import {Alert, Pressable, StyleSheet, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Button, Icon, PageLayout} from '../../components';
import {useAuth} from '../../context/AuthContext';
import {useQuestions} from '../../context/QuestionsContext';
import {disclaimer} from '../../data/constants';
import {formatStoredAt} from '../../storage/questionsStorage';
import {colors, fonts, radius, spacing, typography} from '../../theme';
import {displayInitial, displayName} from '../../types/auth';
import {RootStackParamList} from '../../types';
import {showToast} from '../../utils/toast';

const menu = [
  {label: 'Edit Profile', route: 'EditProfile' as const},
  {label: 'Bookmarks', route: 'Bookmarks' as const},
  {label: 'Notifications', route: 'Notifications' as const},
  {label: 'Interview Preparation', route: 'Interview' as const},
];

export function ProfileScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {user, isAuthenticated, logout} = useAuth();
  const {clearStoredQuestions, storedAt, questions} = useQuestions();

  const onClearStoredQuestions = useCallback(() => {
    if (!questions.length && !storedAt) {
      showToast('No stored questions to remove.');
      return;
    }

    Alert.alert(
      'Remove stored questions',
      'This deletes questions saved on this device. You will need internet to download them again.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              await clearStoredQuestions();
              showToast('Stored questions removed.');
            })();
          },
        },
      ],
    );
  }, [clearStoredQuestions, questions.length, storedAt]);

  const onLogout = useCallback(() => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            await logout();
            showToast('Logged out.');
          })();
        },
      },
    ]);
  }, [logout]);

  if (!isAuthenticated) {
    return (
      <PageLayout
        title="Profile"
        subtitle="Sign in to manage your account"
        headerExtra={
          <View style={styles.guestCard}>
            <Text style={styles.guestTitle}>You are not signed in</Text>
            <Text style={styles.guestCopy}>
              Log in to sync your profile and continue preparation across
              devices.
            </Text>
            <Button
              title="Log in"
              onPress={() => navigation.navigate('Login')}
              style={styles.guestCta}
            />
            <Pressable onPress={() => navigation.navigate('Register')}>
              <Text style={styles.guestLink}>
                New here? <Text style={styles.guestLinkAccent}>Create account</Text>
              </Text>
            </Pressable>
          </View>
        }>
        <Text style={styles.sectionLabel}>Storage</Text>
        <View style={styles.list}>
          <Pressable onPress={onClearStoredQuestions} style={styles.menuRow}>
            <View style={styles.storageCopy}>
              <Text style={styles.dangerLabel}>Remove stored questions</Text>
              <Text style={styles.storageHint}>
                {storedAt
                  ? `Saved ${formatStoredAt(storedAt)} · ${questions.length} questions`
                  : 'No questions saved on this device'}
              </Text>
            </View>
            <Icon name="chevronRight" size={18} color={colors.error} />
          </Pressable>
        </View>
        <Text style={styles.disclaimer}>{disclaimer}</Text>
      </PageLayout>
    );
  }

  const name = displayName(user);

  return (
    <PageLayout
      title="Profile"
      subtitle="Manage your account and preferences"
      headerExtra={
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{displayInitial(user)}</Text>
          </View>
          <View style={styles.profileCopy}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.email}>{user?.email}</Text>
            {user?.phone ? (
              <Text style={styles.track}>{user.phone}</Text>
            ) : null}
          </View>
        </View>
      }>
      <View style={styles.list}>
        {menu.map((item, index) => (
          <Pressable
            key={item.label}
            onPress={() => navigation.navigate(item.route)}
            style={[
              styles.menuRow,
              index < menu.length - 1 && styles.rowDivider,
            ]}>
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Icon name="chevronRight" size={18} color={colors.textMuted} />
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Storage</Text>
      <View style={styles.list}>
        <Pressable onPress={onClearStoredQuestions} style={styles.menuRow}>
          <View style={styles.storageCopy}>
            <Text style={styles.dangerLabel}>Remove stored questions</Text>
            <Text style={styles.storageHint}>
              {storedAt
                ? `Saved ${formatStoredAt(storedAt)} · ${questions.length} questions`
                : 'No questions saved on this device'}
            </Text>
          </View>
          <Icon name="chevronRight" size={18} color={colors.error} />
        </Pressable>
      </View>

      <Pressable onPress={onLogout} style={styles.logoutBtn}>
        <Text style={styles.logoutText}>Log out</Text>
      </Pressable>

      <Text style={styles.disclaimer}>{disclaimer}</Text>
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
    backgroundColor: 'rgba(0,0,0,0.14)',
    borderRadius: radius.md,
    padding: spacing.md,
  },
  guestCard: {
    marginTop: spacing.md,
    backgroundColor: 'rgba(0,0,0,0.14)',
    borderRadius: radius.md,
    padding: spacing.md,
  },
  guestTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.white,
  },
  guestCopy: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  guestCta: {marginBottom: spacing.sm},
  guestLink: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
  },
  guestLinkAccent: {
    fontFamily: fonts.semiBold,
    color: colors.white,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fonts.bold,
    color: colors.primary,
    fontSize: 22,
  },
  profileCopy: {flex: 1},
  name: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.white,
  },
  email: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  track: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
  },
  list: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  menuRow: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  menuLabel: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.text,
  },
  sectionLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  storageCopy: {flex: 1, paddingRight: spacing.sm},
  dangerLabel: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.error,
  },
  storageHint: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  logoutBtn: {
    marginTop: spacing.lg,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  logoutText: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.error,
  },
  disclaimer: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginVertical: spacing.lg,
  },
});
