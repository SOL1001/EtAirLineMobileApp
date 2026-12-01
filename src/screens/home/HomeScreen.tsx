import React, {useCallback, useMemo, useState} from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  CompositeNavigationProp,
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native';
import {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {
  Badge,
  ExamCardSkeletonList,
  Icon,
  IconBadge,
  ListRowSkeleton,
  PageLayout,
  ProgressBar,
  SectionHeader,
} from '../../components';
import {useAuth} from '../../context/AuthContext';
import {useProgress} from '../../context/ProgressContext';
import {useQuestions} from '../../context/QuestionsContext';
import {QUESTION_CATEGORIES} from '../../data/constants';
import {loadExamAttempts} from '../../storage/examAttemptsStorage';
import {formatStoredAt} from '../../storage/questionsStorage';
import {colors, fonts, radius, spacing, typography} from '../../theme';
import {displayInitial, displayName} from '../../types/auth';
import {
  ExamAttempt,
  MainTabParamList,
  RootStackParamList,
} from '../../types';
import {getGreeting} from '../../utils/greeting';
import {showToast} from '../../utils/toast';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const exams: {
  key: string;
  label: string;
  hint: string;
  about: string;
  image: ImageSourcePropType;
  iconBg: string;
}[] = [
  {
    key: 'pilot',
    label: 'Pilot',
    hint: 'Flight path',
    about: 'Aptitude, aviation basics and safety practice tests.',
    image: require('../../../assets/pilot.png'),
    iconBg: '#F3E7D8',
  },
  {
    key: 'cabin',
    label: 'Cabin Crew',
    hint: 'Service & safety',
    about: 'Customer service, emergency drills and interviews.',
    image: require('../../../assets/caben.png'),
    iconBg: '#DCEFE6',
  },
  {
    key: 'marketing',
    label: 'Marketing',
    hint: 'Brand & sales',
    about: 'Communication, market sense and role-based quizzes.',
    image: require('../../../assets/Marketing.png'),
    iconBg: '#DCE8F5',
  },
  {
    key: 'amt',
    label: 'AMT',
    hint: 'Maintenance',
    about: 'Aircraft systems, tools and technical procedures.',
    image: require('../../../assets/AMT.png'),
    iconBg: '#E2E4F5',
  },
];

export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const {user, isAuthenticated} = useAuth();
  const {loading, loaded, storedAt, questions, isOffline, revision} =
    useQuestions();
  const {getProgress} = useProgress();
  const [latestAttempt, setLatestAttempt] = useState<ExamAttempt | null>(null);
  const fullName = displayName(user);
  const firstName = isAuthenticated
    ? fullName.split(' ')[0] || 'there'
    : 'there';
  const readiness = useMemo(
    () => getProgress(questions),
    [getProgress, questions, revision],
  );
  const readinessPercent = readiness.percent;
  const showSkeletons = (!loaded || loading) && questions.length === 0;

  const recommended = useMemo(
    () =>
      QUESTION_CATEGORIES.map(cat => {
        const progress = getProgress(questions, {category: cat.id});
        return {...cat, ...progress};
      })
        .filter(row => row.total > 0)
        .sort((a, b) => a.percent - b.percent)
        .slice(0, 3),
    [getProgress, questions, revision],
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        const attempts = await loadExamAttempts();
        if (active) {
          setLatestAttempt(attempts[0] ?? null);
        }
      })();
      return () => {
        active = false;
      };
    }, []),
  );

  const openProfile = useCallback(() => {
    if (!isAuthenticated) {
      navigation.navigate('Login');
      return;
    }
    navigation.navigate('Profile');
  }, [isAuthenticated, navigation]);

  const requireQuestions = useCallback(() => {
    if (isOffline && questions.length === 0) {
      showToast('You are offline. Open the internet to load questions.');
      return false;
    }
    return true;
  }, [isOffline, questions.length]);

  const openExam = useCallback(
    (trackKey: string, trackLabel: string) => {
      if (!requireQuestions()) {
        return;
      }
      navigation.navigate('ExamMode', {trackKey, trackLabel});
    },
    [navigation, requireQuestions],
  );

  const greeting = getGreeting();
  const headerTitle = isAuthenticated ? `${greeting}, ${firstName}` : greeting;
  const headerSubtitle = isAuthenticated
    ? user?.email ?? 'Keep preparing'
    : 'Guest mode · progress stays on this device';

  return (
    <PageLayout
      title={headerTitle}
      subtitle={headerSubtitle}
      headerRight={
        <Pressable
          style={styles.avatar}
          onPress={openProfile}
          accessibilityLabel="Profile">
          <Text style={styles.avatarText}>
            {isAuthenticated ? displayInitial(user) : '?'}
          </Text>
        </Pressable>
      }
      headerExtra={
        <View style={styles.headerExtras}>
          {!isAuthenticated ? (
            <Pressable
              style={({pressed}) => [
                styles.signInChip,
                pressed && styles.pressed,
              ]}
              onPress={() => navigation.navigate('Login')}>
              <Text style={styles.signInChipText}>Sign in to sync</Text>
              <Icon name="chevronRight" size={16} color={colors.primary} />
            </Pressable>
          ) : null}

          <Pressable
            style={({pressed}) => [
              styles.readinessBar,
              pressed && styles.pressed,
            ]}
            onPress={() => navigation.navigate('Practice')}>
            <View style={styles.readinessScore}>
              <Text style={styles.readinessLabel}>Readiness</Text>
              <Text style={styles.readinessValue}>{readinessPercent}%</Text>
            </View>
            <View style={styles.readinessCenter}>
              <View style={styles.readinessMetaRow}>
                <Text style={styles.readinessHint}>Your prep progress</Text>
                <Text style={styles.readinessCount}>
                  {readiness.done}/{readiness.total}
                </Text>
              </View>
              <ProgressBar
                progress={readinessPercent}
                color={colors.white}
                trackColor="rgba(255,255,255,0.22)"
                height={8}
              />
              <Text style={styles.readinessCta}>Continue practice →</Text>
            </View>
          </Pressable>
        </View>
      }>
      <Text style={styles.chooseTitle}>Choose the exam</Text>
      <Text style={styles.chooseSubtitle}>Select a career track to begin</Text>

      {showSkeletons ? (
        <ExamCardSkeletonList count={4} />
      ) : (
        <View style={styles.examGrid}>
          {exams.map(exam => (
            <Pressable
              key={exam.key}
              style={({pressed}) => [
                styles.examCard,
                pressed && styles.pressed,
              ]}
              onPress={() => openExam(exam.key, exam.label)}>
              <View
                style={[styles.examIconWrap, {backgroundColor: exam.iconBg}]}>
                <Image
                  source={exam.image}
                  style={styles.examImage}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.examCopy}>
                <View style={styles.examTitleRow}>
                  <Text style={styles.examLabel}>{exam.label}</Text>
                  <Text style={styles.examHint}>{exam.hint}</Text>
                </View>
                <Text style={styles.examAbout} numberOfLines={2}>
                  {exam.about}
                </Text>
              </View>
              <Icon name="chevronRight" size={18} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>
      )}

      <SectionHeader
        title="Recommended learning"
        actionLabel="See all"
        onAction={() => navigation.navigate('Learn')}
      />
      {showSkeletons ? (
        <ListRowSkeleton count={3} />
      ) : recommended.length === 0 ? (
        <Text style={styles.emptyHint}>
          Recommended tracks appear once questions are loaded.
        </Text>
      ) : (
        <View style={styles.learnList}>
          {recommended.map((subject, index) => (
            <Pressable
              key={subject.id}
              style={[
                styles.subjectRow,
                index < recommended.length - 1 && styles.subjectDivider,
              ]}
              onPress={() =>
                navigation.navigate('StudyQuestionType', {
                  trackKey: subject.id,
                  trackLabel: subject.name,
                })
              }>
              <IconBadge
                name={subject.icon}
                color={colors.primary}
                backgroundColor={colors.primarySoft}
                size={16}
              />
              <View style={styles.subjectCopy}>
                <View style={styles.subjectTop}>
                  <Text style={styles.subjectName} numberOfLines={1}>
                    {subject.name}
                  </Text>
                  <Text style={styles.pct}>{subject.percent}%</Text>
                </View>
                <ProgressBar
                  progress={subject.percent}
                  color={colors.primary}
                  height={4}
                />
              </View>
              <Icon name="chevronRight" size={16} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>
      )}

      <SectionHeader title="Recent performance" />
      {latestAttempt ? (
        <Pressable
          style={({pressed}) => [styles.perfCard, pressed && styles.pressed]}
          onPress={() =>
            navigation.navigate('ExamResults', {
              attemptId: latestAttempt.id,
            })
          }>
          <View style={styles.perfRow}>
            <View style={{flex: 1}}>
              <Text style={styles.perfLabel}>{latestAttempt.title}</Text>
              <Text style={styles.score}>{latestAttempt.scorePercent}%</Text>
              <Text style={styles.perfMeta}>
                {latestAttempt.correct} correct ·{' '}
                {new Date(latestAttempt.date).toLocaleDateString()}
              </Text>
            </View>
            <Badge
              label={latestAttempt.scorePercent >= 70 ? 'Strong' : 'Improve'}
              tone={latestAttempt.scorePercent >= 70 ? 'success' : 'warning'}
            />
          </View>
          <Text style={styles.reviewLink}>Review answers</Text>
        </Pressable>
      ) : (
        <Text style={styles.emptyHint}>
          Complete a mock exam to see your latest score here.
        </Text>
      )}

      <Pressable
        style={({pressed}) => [styles.challenge, pressed && styles.pressed]}
        onPress={() => {
          if (!requireQuestions()) {
            return;
          }
          navigation.navigate('PracticeSession', {mode: 'challenge'});
        }}>
        <View style={styles.challengeTop}>
          <Badge label="Practice" tone="accent" />
          <Text style={styles.challengeMeta}>
            {Math.min(5, questions.length)} Qs
          </Text>
        </View>
        <Text style={styles.challengeTitle}>Quick challenge</Text>
        <Text style={styles.challengeCaption}>
          Mixed questions from your downloaded set
        </Text>
        <Text style={styles.challengeCta}>Start Challenge →</Text>
      </Pressable>

      <Text style={styles.storedAt}>
        {isOffline ? 'Offline · Showing saved data' : 'Online · Latest data'}
        {'\n'}
        Stored data: {storedAt ? formatStoredAt(storedAt) : 'Not saved yet'}
      </Text>
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fonts.bold,
    color: colors.primary,
    fontSize: 14,
  },
  headerExtras: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  signInChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    borderRadius: radius.full,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  signInChipText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.primary,
  },
  readinessBar: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing.md,
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  readinessScore: {
    minWidth: 72,
    justifyContent: 'center',
    paddingRight: spacing.sm,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: 'rgba(255,255,255,0.22)',
  },
  readinessLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.7)',
  },
  readinessValue: {
    fontFamily: fonts.bold,
    fontSize: 28,
    color: colors.white,
    letterSpacing: -0.6,
    marginTop: 2,
  },
  readinessCenter: {
    flex: 1,
    justifyContent: 'center',
    gap: 8,
  },
  readinessMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  readinessHint: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.92)',
  },
  readinessCount: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.white,
  },
  readinessCta: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
  },
  pressed: {
    opacity: 0.88,
  },
  chooseTitle: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.text,
    marginBottom: 2,
  },
  chooseSubtitle: {
    ...typography.caption,
    marginBottom: spacing.md,
  },
  examGrid: {
    gap: 12,
  },
  examCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#0B1F33',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  examIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  examImage: {
    width: 36,
    height: 36,
  },
  examCopy: {
    flex: 1,
  },
  examTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  examLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.text,
  },
  examHint: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.primary,
  },
  examAbout: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  learnList: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  subjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
  },
  subjectDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  subjectCopy: {
    flex: 1,
    gap: 5,
  },
  subjectTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  subjectName: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.text,
    flex: 1,
  },
  pct: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.primary,
  },
  perfCard: {
    marginBottom: spacing.sm,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  perfRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  perfLabel: {
    ...typography.label,
  },
  score: {
    fontFamily: fonts.bold,
    fontSize: 28,
    color: colors.primary,
    marginVertical: 2,
    letterSpacing: -0.6,
  },
  perfMeta: {
    ...typography.caption,
  },
  reviewLink: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.primary,
    marginTop: spacing.sm,
  },
  challenge: {
    marginTop: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  emptyHint: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: spacing.md,
    lineHeight: 18,
  },
  storedAt: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  challengeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  challengeMeta: {
    ...typography.captionMedium,
    color: colors.primary,
  },
  challengeTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.text,
    marginTop: spacing.sm,
  },
  challengeCaption: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
  },
  challengeCta: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.primary,
    marginTop: spacing.sm,
  },
});
