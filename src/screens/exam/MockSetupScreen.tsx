import React, {useMemo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Button, PageLayout} from '../../components';
import {useQuestions} from '../../context/QuestionsContext';
import {disclaimer} from '../../data/constants';
import {colors, fonts, radius, spacing, typography} from '../../theme';
import {RootStackParamList} from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'MockSetup'>;

const MINUTES_PER_QUESTION = 2;

function categoryLabel(category?: string, trackLabel?: string) {
  if (trackLabel) {
    return trackLabel;
  }
  if (!category) {
    return 'Exam';
  }
  return category
    .split('_')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function MockSetupScreen({navigation, route}: Props) {
  const {getFiltered, revision} = useQuestions();
  const category = route.params.category;
  const subCategory = route.params.subCategory ?? 'written_exam';
  const trackName = categoryLabel(category, route.params.trackLabel);

  const available = useMemo(
    () => getFiltered({category, subCategory}),
    [category, getFiltered, revision, subCategory],
  );
  const questionCount = available.length;
  const durationMinutes = questionCount * MINUTES_PER_QUESTION;

  const instructions = useMemo(
    () => [
      `This is an unofficial ${trackName} practice examination for preparation only.`,
      `You will answer ${questionCount} ${trackName.toLowerCase()} written-exam questions.`,
      `Each question has ${MINUTES_PER_QUESTION} minutes. Total time is ${durationMinutes} minutes.`,
      'Each question has one correct answer.',
      'You may flag questions for review before submitting.',
      'When time expires, the exam is aborted automatically.',
    ],
    [durationMinutes, questionCount, trackName],
  );

  return (
    <PageLayout
      showBack
      title="Instructions"
      subtitle={`${trackName} examination`}>
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{questionCount}</Text>
          <Text style={styles.statLabel}>Questions</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{durationMinutes}</Text>
          <Text style={styles.statLabel}>Minutes</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>2</Text>
          <Text style={styles.statLabel}>Min / Q</Text>
        </View>
      </View>

      <Text style={styles.section}>Before you start</Text>
      <View style={styles.list}>
        {instructions.map((item, index) => (
          <View
            key={item}
            style={[
              styles.bulletRow,
              index < instructions.length - 1 && styles.rowDivider,
            ]}>
            <Text style={styles.bulletDot}>•</Text>
            <Text style={styles.bullet}>{item}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.disclaimer}>{disclaimer}</Text>

      <Button
        title="Start Examination"
        disabled={questionCount === 0}
        onPress={() =>
          navigation.navigate('MockExam', {
            category,
            subCategory,
            durationMinutes,
          })
        }
        style={{marginTop: spacing.lg}}
      />
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
    paddingVertical: spacing.md,
    marginBottom: spacing.lg,
  },
  stat: {flex: 1, alignItems: 'center'},
  statValue: {
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.primary,
    textTransform: 'capitalize',
  },
  statLabel: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  section: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  list: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  bulletRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  bulletDot: {
    fontFamily: fonts.bold,
    color: colors.primary,
  },
  bullet: {
    ...typography.body,
    flex: 1,
    fontSize: 14,
  },
  disclaimer: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.lg,
  },
});
