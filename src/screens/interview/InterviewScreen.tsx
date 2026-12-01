import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  EmptyState,
  Icon,
  IconBadge,
  PageLayout,
  SectionHeader,
} from '../../components';
import {useQuestions} from '../../context/QuestionsContext';
import {QUESTION_CATEGORIES} from '../../data/constants';
import {colors, fonts, radius, spacing} from '../../theme';
import {RootStackParamList} from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Interview'>;

export function InterviewScreen({navigation}: Props) {
  const {questions, getFiltered, revision} = useQuestions();

  const categories = useMemo(
    () =>
      QUESTION_CATEGORIES.map(cat => {
        const count = getFiltered({
          category: cat.id,
          subCategory: 'interview',
        }).length;
        return {...cat, count};
      }).filter(cat => cat.count > 0),
    [getFiltered, questions, revision],
  );

  return (
    <PageLayout
      showBack
      title="Interview prep"
      subtitle="Practice with approved interview questions">
      <SectionHeader title="Categories" />
      {categories.length === 0 ? (
        <EmptyState
          title="No interview questions"
          description="Interview questions will appear here once they are approved."
        />
      ) : (
        <View style={styles.list}>
          {categories.map((category, index) => (
            <Pressable
              key={category.id}
              style={[
                styles.row,
                index < categories.length - 1 && styles.rowDivider,
              ]}
              onPress={() =>
                navigation.navigate('InterviewCategory', {
                  categoryId: category.id,
                })
              }>
              <IconBadge
                name={category.icon}
                color={colors.primary}
                backgroundColor={colors.primarySoft}
                size={18}
              />
              <View style={styles.copy}>
                <Text style={styles.name}>{category.name}</Text>
                <Text style={styles.hint} numberOfLines={1}>
                  {category.description}
                </Text>
                <Text style={styles.meta}>
                  {category.count} questions
                </Text>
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
  copy: {flex: 1},
  name: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.text,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  meta: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.primary,
    marginTop: 4,
  },
});
