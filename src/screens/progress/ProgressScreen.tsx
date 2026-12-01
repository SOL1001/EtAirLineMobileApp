import React, {useCallback, useMemo, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {
  Badge,
  Card,
  EmptyState,
  PageLayout,
  ProgressBar,
  SectionHeader,
} from '../../components';
import {useProgress} from '../../context/ProgressContext';
import {useQuestions} from '../../context/QuestionsContext';
import {QUESTION_CATEGORIES} from '../../data/constants';
import {loadExamAttempts} from '../../storage/examAttemptsStorage';
import {colors, fonts, radius, spacing, typography} from '../../theme';
import {ExamAttempt, RootStackParamList} from '../../types';

export function ProgressScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {questions, revision} = useQuestions();
  const {getProgress} = useProgress();
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        const list = await loadExamAttempts();
        if (active) {
          setAttempts(list);
        }
      })();
      return () => {
        active = false;
      };
    }, []),
  );

  const overall = useMemo(
    () => getProgress(questions),
    [getProgress, questions, revision],
  );

  const categoryRows = useMemo(
    () =>
      QUESTION_CATEGORIES.map(cat => {
        const progress = getProgress(questions, {category: cat.id});
        return {...cat, ...progress};
      }).filter(row => row.total > 0),
    [getProgress, questions, revision],
  );

  const strongest = useMemo(
    () =>
      [...categoryRows].sort((a, b) => b.percent - a.percent)[0] ?? null,
    [categoryRows],
  );
  const weakest = useMemo(
    () =>
      [...categoryRows].sort((a, b) => a.percent - b.percent)[0] ?? null,
    [categoryRows],
  );

  const recommendation = useMemo(() => {
    if (!weakest || weakest.total === 0) {
      return 'Practice across categories to build your readiness score.';
    }
    return `Focus on ${weakest.name} — you have completed ${weakest.done} of ${weakest.total} questions (${weakest.percent}%).`;
  }, [weakest]);

  return (
    <PageLayout
      title="Progress"
      subtitle="Your readiness and performance insights"
      headerExtra={
        <View style={styles.readinessBar}>
          <View>
            <Text style={styles.readinessLabel}>Readiness</Text>
            <Text style={styles.readinessValue}>{overall.percent}%</Text>
          </View>
          <View style={styles.readinessTrackWrap}>
            <ProgressBar
              progress={overall.percent}
              color={colors.white}
              trackColor="rgba(255,255,255,0.25)"
              height={6}
            />
            <Text style={styles.readinessHint}>
              {overall.done} of {overall.total} questions completed
            </Text>
          </View>
        </View>
      }>
      <SectionHeader title="Category performance" />
      {categoryRows.length === 0 ? (
        <EmptyState
          title="No progress yet"
          description="Load questions and start practicing to see performance by category."
        />
      ) : (
        <View style={styles.list}>
          {categoryRows.map((row, index) => (
            <View
              key={row.id}
              style={[
                styles.subjectRow,
                index < categoryRows.length - 1 && styles.rowDivider,
              ]}>
              <View style={styles.subjectHeader}>
                <Text style={styles.subjectName}>{row.name}</Text>
                <Text style={styles.pct}>{row.percent}%</Text>
              </View>
              <Text style={styles.meta}>
                {row.done}/{row.total} completed
              </Text>
              <ProgressBar
                progress={row.percent}
                color={colors.primary}
                height={4}
              />
            </View>
          ))}
        </View>
      )}

      {strongest && weakest ? (
        <View style={styles.split}>
          <Card style={styles.half}>
            <Badge label="Strongest" tone="success" />
            <Text style={[typography.bodyMedium, {marginTop: spacing.sm}]}>
              {strongest.name}
            </Text>
          </Card>
          <Card style={styles.half}>
            <Badge label="Focus area" tone="warning" />
            <Text style={[typography.bodyMedium, {marginTop: spacing.sm}]}>
              {weakest.name}
            </Text>
          </Card>
        </View>
      ) : null}

      <Card style={styles.reco}>
        <Text style={styles.subjectName}>Personalized recommendation</Text>
        <Text style={[typography.caption, {marginTop: spacing.xs}]}>
          {recommendation}
        </Text>
      </Card>

      <SectionHeader title="Mock exam history" />
      {attempts.length === 0 ? (
        <EmptyState
          title="No mock exams yet"
          description="Finish a timed mock exam to see your scores here."
        />
      ) : (
        attempts.map(attempt => (
          <Card
            key={attempt.id}
            style={styles.historyCard}
            onPress={() =>
              navigation.navigate('ExamResults', {attemptId: attempt.id})
            }>
            <View style={styles.historyRow}>
              <View style={{flex: 1}}>
                <Text style={styles.subjectName}>{attempt.title}</Text>
                <Text style={typography.caption}>
                  {attempt.scorePercent}% ·{' '}
                  {new Date(attempt.date).toLocaleDateString()}
                </Text>
              </View>
              <Badge
                label={attempt.scorePercent >= 70 ? 'Pass range' : 'Improve'}
                tone={attempt.scorePercent >= 70 ? 'success' : 'warning'}
              />
            </View>
          </Card>
        ))
      )}
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  readinessBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.14)',
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginTop: spacing.md,
  },
  readinessLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 10,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.65)',
  },
  readinessValue: {
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.white,
  },
  readinessTrackWrap: {flex: 1, gap: 6},
  readinessHint: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
  },
  list: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  subjectRow: {
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    gap: 6,
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subjectName: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.text,
  },
  meta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
  pct: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.primary,
  },
  split: {flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm},
  half: {flex: 1},
  reco: {
    marginTop: spacing.md,
    backgroundColor: '#FFFFFF',
  },
  historyCard: {marginBottom: spacing.sm},
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
