import React, {useMemo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Button, EmptyState, PageLayout, QuestionImages} from '../../components';
import {useQuestions} from '../../context/QuestionsContext';
import {QUESTION_CATEGORIES, categoryDisplayName} from '../../data/constants';
import {colors, fonts, radius, spacing} from '../../theme';
import {QuestionCategory, RootStackParamList} from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'InterviewCategory'>;

export function InterviewCategoryScreen({navigation, route}: Props) {
  const {getFiltered, revision} = useQuestions();
  const categoryId = route.params.categoryId as QuestionCategory;
  const meta = QUESTION_CATEGORIES.find(c => c.id === categoryId);
  const title = meta?.name ?? categoryDisplayName(categoryId);

  const questions = useMemo(
    () =>
      getFiltered({
        category: categoryId,
        subCategory: 'interview',
      }),
    [categoryId, getFiltered, revision],
  );

  return (
    <PageLayout
      showBack
      title={title}
      subtitle={meta?.description ?? 'Interview practice'}>
      {questions.length === 0 ? (
        <EmptyState
          title="No questions"
          description="There are no interview questions for this track yet."
        />
      ) : (
        <>
          <Button
            title="Practice interview questions"
            onPress={() =>
              navigation.navigate('PracticeSession', {
                category: categoryId,
                subCategory: 'interview',
              })
            }
            style={{marginBottom: spacing.lg}}
          />
          {questions.map((q, index) => (
            <View key={q.id} style={styles.block}>
              <Text style={styles.label}>Question {index + 1}</Text>
              <Text style={styles.body}>{q.stem}</Text>
              <QuestionImages images={q.images} compact />
              {q.explanation ? (
                <Text style={styles.hint}>{q.explanation}</Text>
              ) : null}
            </View>
          ))}
        </>
      )}
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  block: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.textSecondary,
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
    marginTop: spacing.sm,
    lineHeight: 22,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: spacing.sm,
    lineHeight: 20,
  },
});
