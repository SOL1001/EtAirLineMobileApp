import React, {useEffect, useMemo, useState} from 'react';
import {ActivityIndicator, Pressable, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  Badge,
  Card,
  EmptyState,
  MathText,
  PageLayout,
  QuestionImages,
} from '../../components';
import {useQuestions} from '../../context/QuestionsContext';
import {getExamAttempt} from '../../storage/examAttemptsStorage';
import {colors, fonts, radius, spacing, typography} from '../../theme';
import {ExamAttempt, RootStackParamList} from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'AnswerReview'>;
type Filter = 'all' | 'correct' | 'incorrect' | 'unanswered';

export function AnswerReviewScreen({route}: Props) {
  const {questions} = useQuestions();
  const [filter, setFilter] = useState<Filter>('all');
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [loading, setLoading] = useState(true);
  const filters: Filter[] = ['all', 'correct', 'incorrect', 'unanswered'];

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

  const reviewQuestions = useMemo(() => {
    if (!attempt) {
      return [];
    }
    const byId = new Map(questions.map(q => [q.id, q]));
    return attempt.questionIds
      .map(id => byId.get(id))
      .filter((q): q is NonNullable<typeof q> => Boolean(q));
  }, [attempt, questions]);

  const list = reviewQuestions.filter(q => {
    const answer = attempt?.answers[q.id] ?? null;
    if (filter === 'all') {
      return true;
    }
    if (filter === 'unanswered') {
      return answer == null;
    }
    if (filter === 'correct') {
      return answer === q.correctIndex;
    }
    return answer != null && answer !== q.correctIndex;
  });

  if (loading) {
    return (
      <PageLayout
        showBack
        title="Answer review"
        subtitle="Loading your answers"
        enableRefresh={false}>
        <ActivityIndicator
          color={colors.primary}
          style={{marginTop: spacing.xl}}
        />
      </PageLayout>
    );
  }

  if (!attempt) {
    return (
      <PageLayout showBack title="Answer review" enableRefresh={false}>
        <EmptyState
          title="Attempt not found"
          description="Take a mock exam to review your answers here."
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      showBack
      enableRefresh={false}
      title="Answer review"
      subtitle={attempt.title}
      headerExtra={
        <View style={styles.filters}>
          {filters.map(item => (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              style={[styles.chip, filter === item && styles.chipActive]}>
              <Text
                style={[
                  styles.chipText,
                  filter === item && styles.chipTextActive,
                ]}>
                {item}
              </Text>
            </Pressable>
          ))}
        </View>
      }>
      {!reviewQuestions.length ? (
        <EmptyState
          title="No questions to review"
          description="The questions for this attempt are not available on this device."
        />
      ) : (
        list.map((q, idx) => {
          const openEnded =
            q.subCategory === 'interview' ||
            q.subCategory === 'language_proficiency';
          const answer = attempt.answers[q.id] ?? null;
          const correct = answer === q.correctIndex;
          return (
            <Card key={q.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.qLabel}>Question {idx + 1}</Text>
                <Badge
                  label={
                    openEnded
                      ? q.subCategory.replace(/_/g, ' ')
                      : answer == null
                        ? 'Unanswered'
                        : correct
                          ? 'Correct'
                          : 'Incorrect'
                  }
                  tone={
                    openEnded
                      ? 'accent'
                      : answer == null
                        ? 'neutral'
                        : correct
                          ? 'success'
                          : 'error'
                  }
                />
              </View>
              <MathText
                fontSize={15}
                color={colors.text}
                style={styles.stem}>
                {q.stem}
              </MathText>
              <QuestionImages images={q.images} compact />
              {openEnded ? (
                <MathText
                  fontSize={13}
                  color={colors.textMuted}
                  style={styles.explain}>
                  {q.explanation}
                </MathText>
              ) : (
                <>
                  {q.options.map((option, i) => {
                    const style =
                      i === q.correctIndex
                        ? styles.optionCorrect
                        : answer === i && i !== q.correctIndex
                          ? styles.optionWrong
                          : styles.option;
                    return (
                      <View
                        key={`${q.id}-${i}`}
                        style={[styles.optionBase, style]}>
                        <Text style={typography.caption}>
                          {String.fromCharCode(65 + i)}.{' '}
                        </Text>
                        <MathText
                          fontSize={14}
                          color={colors.text}
                          style={styles.optionText}>
                          {option}
                        </MathText>
                      </View>
                    );
                  })}
                  <MathText
                    fontSize={13}
                    color={colors.textMuted}
                    style={styles.explain}>
                    {q.explanation}
                  </MathText>
                </>
              )}
            </Card>
          );
        })
      )}
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  chipActive: {
    backgroundColor: colors.white,
  },
  chipText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    textTransform: 'capitalize',
  },
  chipTextActive: {
    color: colors.primary,
  },
  card: {marginBottom: spacing.md},
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.textSecondary,
  },
  stem: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.text,
    marginVertical: spacing.sm,
    lineHeight: 22,
  },
  optionBase: {
    padding: spacing.sm,
    borderRadius: radius.md,
    marginBottom: spacing.xs,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  option: {borderColor: colors.border, backgroundColor: '#FFFFFF'},
  optionCorrect: {
    borderColor: colors.success,
    backgroundColor: colors.successSoft,
  },
  optionWrong: {
    borderColor: colors.error,
    backgroundColor: colors.errorSoft,
  },
  optionText: {
    flex: 1,
  },
  explain: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: spacing.sm,
    lineHeight: 18,
  },
});
