import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {
  EmptyState,
  Icon,
  IconBadge,
  PageLayout,
  ProgressBar,
  SectionHeader,
} from '../../components';
import {useProgress} from '../../context/ProgressContext';
import {useQuestions} from '../../context/QuestionsContext';
import {QUESTION_CATEGORIES} from '../../data/constants';
import {colors, fonts, radius, spacing} from '../../theme';
import {RootStackParamList} from '../../types';
import {showToast} from '../../utils/toast';

export function LearnScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {questions, revision, isOffline} = useQuestions();
  const {getProgress} = useProgress();

  const rows = useMemo(
    () =>
      QUESTION_CATEGORIES.map(cat => {
        const progress = getProgress(questions, {category: cat.id});
        return {...cat, ...progress};
      }),
    [getProgress, questions, revision],
  );

  const requireQuestions = () => {
    if (isOffline && questions.length === 0) {
      showToast('You are offline. Open the internet to load questions.');
      return false;
    }
    return true;
  };

  return (
    <PageLayout
      title="Learn"
      subtitle="Study by career track using your approved questions">
      <SectionHeader title="Tracks" />
      {questions.length === 0 ? (
        <EmptyState
          title="No study material yet"
          description="Pull to refresh when you are online to download approved questions."
        />
      ) : (
        <View style={styles.list}>
          {rows.map((row, index) => (
            <Pressable
              key={row.id}
              style={[
                styles.row,
                index < rows.length - 1 && styles.rowDivider,
              ]}
              onPress={() => {
                if (!requireQuestions()) {
                  return;
                }
                if (row.total === 0) {
                  showToast(`No questions for ${row.name} yet.`);
                  return;
                }
                navigation.navigate('StudyQuestionType', {
                  trackKey: row.id,
                  trackLabel: row.name,
                });
              }}>
              <IconBadge
                name={row.icon}
                color={colors.primary}
                backgroundColor={colors.primarySoft}
                size={18}
              />
              <View style={styles.copy}>
                <View style={styles.top}>
                  <Text style={styles.name} numberOfLines={1}>
                    {row.name}
                  </Text>
                  <Text style={styles.pct}>{row.percent}%</Text>
                </View>
                <Text style={styles.meta} numberOfLines={1}>
                  {row.description} · {row.total} questions
                </Text>
                <ProgressBar
                  progress={row.percent}
                  color={colors.primary}
                  height={4}
                />
              </View>
              <Icon name="chevronRight" size={16} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>
      )}
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  list: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  copy: {flex: 1, gap: 5},
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  name: {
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
  meta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
});
