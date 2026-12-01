import React, {useCallback} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  questionTypeToSubCategory,
  trackKeyToCategory,
} from '../../api/questions';
import {AppIconName, Icon, PageLayout, ProgressBar} from '../../components';
import {useProgress} from '../../context/ProgressContext';
import {useQuestions} from '../../context/QuestionsContext';
import {colors, fonts, radius, spacing} from '../../theme';
import {RootStackParamList} from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'StudyQuestionType'>;

const questionTypes: {
  key: 'written' | 'interview' | 'language';
  title: string;
  hint: string;
  icon: AppIconName;
}[] = [
  {
    key: 'written',
    title: 'Written Exam',
    hint: 'Multiple-choice questions for the written test',
    icon: 'practice',
  },
  {
    key: 'interview',
    title: 'Interview Questions',
    hint: 'Common interview prompts and how to answer them',
    icon: 'mic',
  },
  {
    key: 'language',
    title: 'Language Proficiency Questions',
    hint: 'English grammar, vocabulary and comprehension',
    icon: 'book',
  },
];

export function StudyQuestionTypeScreen({navigation, route}: Props) {
  const {trackKey, trackLabel} = route.params;
  const category = trackKeyToCategory(trackKey);
  const {questions, revision} = useQuestions();
  const {getProgress, reload} = useProgress();

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  const onSelect = (key: (typeof questionTypes)[number]['key']) => {
    navigation.navigate('PracticeSession', {
      mode: 'practice',
      category,
      subCategory: questionTypeToSubCategory(key),
    });
  };

  return (
    <PageLayout
      showBack
      title="Question type"
      subtitle={`What kind of questions do you want for ${trackLabel} Study Mode?`}>
      {questionTypes.map(item => {
        const progress = getProgress(questions, {
          category,
          subCategory: questionTypeToSubCategory(item.key),
        });

        return (
          <Pressable
            key={`${item.key}-${revision}`}
            style={({pressed}) => [styles.option, pressed && styles.pressed]}
            onPress={() => onSelect(item.key)}>
            <View style={styles.iconWrap}>
              <Icon name={item.icon} size={24} color={colors.primary} />
            </View>
            <View style={styles.copy}>
              <View style={styles.titleRow}>
                <Text style={styles.optionTitle}>{item.title}</Text>
                <Text style={styles.progressCount}>
                  {progress.done}/{progress.total}
                </Text>
              </View>
              <Text style={styles.optionHint}>{item.hint}</Text>
              <View style={styles.progressBlock}>
                <ProgressBar
                  progress={progress.percent}
                  color={colors.primary}
                  height={5}
                />
                <Text style={styles.progressLabel}>
                  {progress.total === 0
                    ? 'No questions yet'
                    : `${progress.done} of ${progress.total} done · ${progress.percent}%`}
                </Text>
              </View>
            </View>
            <Icon name="chevronRight" size={18} color={colors.textMuted} />
          </Pressable>
        );
      })}
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: '#FFFFFF',
  },
  pressed: {
    opacity: 0.9,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  optionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.text,
    flex: 1,
  },
  progressCount: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.primary,
  },
  optionHint: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  progressBlock: {
    marginTop: spacing.sm,
    gap: 6,
  },
  progressLabel: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.textMuted,
  },
});
