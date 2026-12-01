import React, {useEffect, useState} from 'react';
import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  Badge,
  Button,
  Card,
  CircularProgress,
  EmptyState,
  PageLayout,
  ProgressBar,
} from '../../components';
import {getExamAttempt} from '../../storage/examAttemptsStorage';
import {colors, fonts, radius, spacing, typography} from '../../theme';
import {ExamAttempt, RootStackParamList} from '../../types';
import {formatDuration} from '../../utils/greeting';

type Props = NativeStackScreenProps<RootStackParamList, 'ExamResults'>;

export function ExamResultsScreen({navigation, route}: Props) {
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const found = await getExamAttempt(route.params.attemptId);
      if (mounted) {
        setAttempt(found);
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [route.params.attemptId]);

  if (loading) {
    return (
      <PageLayout showBack title="Results" subtitle="Loading your score" enableRefresh={false}>
        <ActivityIndicator color={colors.primary} style={{marginTop: spacing.xl}} />
      </PageLayout>
    );
  }

  if (!attempt) {
    return (
      <PageLayout showBack title="Results" enableRefresh={false}>
        <EmptyState
          title="Result not found"
          description="This exam attempt is no longer available on this device."
          actionLabel="Back to dashboard"
          onAction={() => navigation.navigate('MainTabs')}
        />
      </PageLayout>
    );
  }

  const passed = attempt.scorePercent >= 70;
  const dateLabel = new Date(attempt.date).toLocaleString();

  return (
    <PageLayout
      showBack
      enableRefresh={false}
      title="Results"
      subtitle={
        passed ? 'Strong performance — keep going' : 'Keep improving with practice'
      }
      headerExtra={
        <View style={styles.scoreWrap}>
          <CircularProgress
            size={110}
            stroke={10}
            progress={attempt.scorePercent}
            color={colors.white}
            trackColor="rgba(255,255,255,0.28)"
            textColor={colors.white}
            labelColor="rgba(255,255,255,0.8)"
            label="Score"
          />
        </View>
      }>
      <Text style={styles.examTitle}>{attempt.title}</Text>

      <View style={styles.stats}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{attempt.correct}</Text>
          <Text style={styles.statLabel}>Correct</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, {color: colors.error}]}>
            {attempt.incorrect}
          </Text>
          <Text style={styles.statLabel}>Incorrect</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{attempt.unanswered}</Text>
          <Text style={styles.statLabel}>Unanswered</Text>
        </View>
      </View>

      <Card style={styles.metaCard}>
        <Text style={typography.caption}>
          Time spent: {formatDuration(attempt.timeSpentSeconds)}
        </Text>
        <Text style={typography.caption}>Date: {dateLabel}</Text>
        <Badge
          label={passed ? 'Pass range' : 'Improve'}
          tone={passed ? 'success' : 'warning'}
        />
      </Card>

      {attempt.categoryBreakdown.length > 0 ? (
        <>
          <Text style={styles.section}>Performance breakdown</Text>
          <View style={styles.list}>
            {attempt.categoryBreakdown.map((item, index) => (
              <View
                key={item.key}
                style={[
                  styles.subjectRow,
                  index < attempt.categoryBreakdown.length - 1 &&
                    styles.rowDivider,
                ]}>
                <View style={styles.subjectHeader}>
                  <Text style={styles.subjectName}>{item.label}</Text>
                  <Text style={styles.pct}>{item.percent}%</Text>
                </View>
                <ProgressBar
                  progress={item.percent}
                  color={colors.primary}
                  height={4}
                />
              </View>
            ))}
          </View>
        </>
      ) : null}

      <Button
        title="Review Answers"
        onPress={() =>
          navigation.navigate('AnswerReview', {attemptId: attempt.id})
        }
        style={{marginTop: spacing.lg}}
      />
      <Button
        title="Retake Examination"
        variant="outline"
        onPress={() =>
          navigation.replace('MockSetup', {
            examId: attempt.examId,
            category: attempt.category,
            subCategory: attempt.subCategory,
            trackLabel: attempt.title,
          })
        }
        style={{marginTop: spacing.sm}}
      />
      <Button
        title="Back to Dashboard"
        variant="ghost"
        onPress={() => navigation.navigate('MainTabs')}
      />
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  scoreWrap: {
    alignItems: 'center',
    marginTop: spacing.md,
  },
  examTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.text,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
    paddingVertical: spacing.md,
  },
  statValue: {
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.primary,
  },
  statLabel: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  metaCard: {
    gap: spacing.xs,
    marginBottom: spacing.md,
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
  pct: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.primary,
  },
});
