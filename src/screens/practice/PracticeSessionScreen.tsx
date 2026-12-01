import React, {useMemo, useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  MathText,
  PageLayout,
  QuestionImages,
} from '../../components';
import {useProgress} from '../../context/ProgressContext';
import {useQuestions} from '../../context/QuestionsContext';
import {colors, fonts, radius, spacing, typography} from '../../theme';
import {RootStackParamList} from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'PracticeSession'>;

function isOpenEnded(subCategory: string) {
  return (
    subCategory === 'interview' || subCategory === 'language_proficiency'
  );
}

export function PracticeSessionScreen({navigation, route}: Props) {
  const {getFiltered} = useQuestions();
  const {markCompleted} = useProgress();

  const pool = useMemo(
    () =>
      getFiltered({
        category: route.params.category,
        subCategory: route.params.subCategory,
      }),
    [getFiltered, route.params.category, route.params.subCategory],
  );

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  if (!pool.length) {
    return (
      <PageLayout
        showBack
        enableRefresh={false}
        title="Study practice"
        subtitle="No approved questions available yet">
        <EmptyState
          title="No questions yet"
          description="Approved questions will appear here once they are published."
          actionLabel="Go back"
          onAction={() => navigation.goBack()}
        />
      </PageLayout>
    );
  }

  const safeIndex = Math.min(index, pool.length - 1);
  const question = pool[safeIndex];
  const openEnded = isOpenEnded(question.subCategory);
  const isCorrect = selected === question.correctIndex;

  const resetState = () => {
    setSelected(null);
    setSubmitted(false);
    setRevealed(false);
    setBookmarked(false);
  };

  const submit = () => {
    if (selected === null) {
      return;
    }
    setSubmitted(true);
    void markCompleted(question.id);
  };

  const revealAnswer = () => {
    setRevealed(true);
    void markCompleted(question.id);
  };

  const next = () => {
    if (safeIndex < pool.length - 1) {
      setIndex(i => i + 1);
      resetState();
    } else {
      navigation.goBack();
    }
  };

  const goPrevious = () => {
    setIndex(i => Math.max(0, i - 1));
    resetState();
  };

  return (
    <PageLayout
      showBack
      enableRefresh={false}
      title="Study practice"
      subtitle={`${question.fieldOfStudy} · Question ${safeIndex + 1} of ${pool.length}`}
      headerExtra={
        <View style={styles.headerMeta}>
          <Badge label={question.category.replace('_', ' ')} tone="primary" />
          <Badge
            label={question.subCategory.replace(/_/g, ' ')}
            tone="accent"
          />
        </View>
      }>
      <Card style={styles.questionCard}>
        <Text style={styles.questionLabel}>Question</Text>
        <MathText fontSize={16} color={colors.text} style={styles.stem}>
          {question.stem}
        </MathText>
        <QuestionImages images={question.images} />
      </Card>

      {openEnded ? (
        <>
          {revealed ? (
            <Card style={styles.answerCard}>
              <Text style={styles.answerLabel}>Answer</Text>
              <MathText
                fontSize={15}
                color={colors.text}
                style={styles.answerBody}>
                {question.explanation}
              </MathText>
            </Card>
          ) : null}

          <View style={styles.actions}>
            <Button
              title={bookmarked ? 'Bookmarked' : 'Bookmark'}
              variant="ghost"
              onPress={() => setBookmarked(v => !v)}
              style={styles.flex}
            />
            <Button title="Report" variant="ghost" style={styles.flex} />
          </View>

          {!revealed ? (
            <Button title="Show Answer" onPress={revealAnswer} />
          ) : (
            <View style={styles.nav}>
              <Button
                title="Previous"
                variant="outline"
                style={styles.flex}
                disabled={safeIndex === 0}
                onPress={goPrevious}
              />
              <Button
                title={safeIndex === pool.length - 1 ? 'Finish' : 'Next'}
                style={styles.flex}
                onPress={next}
              />
            </View>
          )}
        </>
      ) : (
        <>
          {question.options.map((option, i) => {
            const isSelected = selected === i;
            const toneStyle = submitted
              ? i === question.correctIndex
                ? styles.optionCorrect
                : isSelected && !isCorrect
                  ? styles.optionWrong
                  : styles.option
              : isSelected
                ? styles.optionSelected
                : styles.option;

            return (
              <Pressable
                key={`${question.id}-${i}`}
                disabled={submitted}
                onPress={() => setSelected(i)}
                style={[styles.optionBase, toneStyle]}>
                <Text style={styles.optionLetter}>
                  {String.fromCharCode(65 + i)}
                </Text>
                <MathText
                  fontSize={15}
                  color={colors.text}
                  style={styles.optionText}>
                  {option}
                </MathText>
              </Pressable>
            );
          })}

          {submitted ? (
            <Card style={styles.feedback}>
              <Text
                style={[
                  styles.feedbackTitle,
                  {color: isCorrect ? colors.success : colors.error},
                ]}>
                {isCorrect ? 'Correct' : 'Incorrect'}
              </Text>
              <Text style={styles.correctAnswer}>
                Correct answer:{' '}
                {String.fromCharCode(65 + question.correctIndex)}.{' '}
                {question.options[question.correctIndex]}
              </Text>
              <Text style={styles.explainLabel}>Why this is the answer</Text>
              <MathText
                fontSize={13}
                color={colors.textSecondary}
                style={styles.feedbackBody}>
                {question.explanation}
              </MathText>
            </Card>
          ) : null}

          <View style={styles.actions}>
            <Button
              title={bookmarked ? 'Bookmarked' : 'Bookmark'}
              variant="ghost"
              onPress={() => setBookmarked(v => !v)}
              style={styles.flex}
            />
            <Button title="Report" variant="ghost" style={styles.flex} />
          </View>

          {!submitted ? (
            <Button
              title="Submit Answer"
              onPress={submit}
              disabled={selected === null}
            />
          ) : (
            <View style={styles.nav}>
              <Button
                title="Previous"
                variant="outline"
                style={styles.flex}
                disabled={safeIndex === 0}
                onPress={goPrevious}
              />
              <Button
                title={safeIndex === pool.length - 1 ? 'Finish' : 'Next'}
                style={styles.flex}
                onPress={next}
              />
            </View>
          )}
        </>
      )}
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  headerMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  questionCard: {marginBottom: spacing.md},
  questionLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  stem: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
  },
  answerCard: {
    marginBottom: spacing.md,
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  answerLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  answerBody: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
    lineHeight: 22,
  },
  optionBase: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    marginBottom: spacing.sm,
    backgroundColor: '#FFFFFF',
  },
  option: {borderColor: colors.border},
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  optionCorrect: {
    borderColor: colors.success,
    backgroundColor: colors.successSoft,
  },
  optionWrong: {
    borderColor: colors.error,
    backgroundColor: colors.errorSoft,
  },
  optionLetter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    textAlign: 'center',
    textAlignVertical: 'center',
    fontFamily: fonts.bold,
    color: colors.text,
    backgroundColor: colors.primarySoft,
    overflow: 'hidden',
    lineHeight: 28,
  },
  optionText: {
    ...typography.body,
    flex: 1,
    fontSize: 15,
  },
  feedback: {marginBottom: spacing.md},
  feedbackTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
  },
  correctAnswer: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.primary,
    marginTop: spacing.sm,
    lineHeight: 20,
  },
  explainLabel: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
  feedbackBody: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
    lineHeight: 20,
  },
  actions: {flexDirection: 'row', marginBottom: spacing.sm},
  nav: {flexDirection: 'row', gap: spacing.sm},
  flex: {flex: 1},
});
