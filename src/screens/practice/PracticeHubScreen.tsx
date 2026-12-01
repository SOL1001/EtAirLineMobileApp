import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {
  Card,
  CardSkeletonList,
  Icon,
  IconBadge,
  ListRowSkeleton,
  PageLayout,
  SectionHeader,
} from '../../components';
import {useQuestions} from '../../context/QuestionsContext';
import {QUESTION_CATEGORIES} from '../../data/constants';
import {colors, fonts, radius, spacing} from '../../theme';
import {RootStackParamList} from '../../types';
import {showToast} from '../../utils/toast';

export function PracticeHubScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {questions, getByCategory, getFiltered, loading, loaded, isOffline, revision} =
    useQuestions();
  const showSkeletons = (!loaded || loading) && questions.length === 0;

  const requireQuestions = () => {
    if (isOffline && questions.length === 0) {
      showToast('You are offline. Open the internet to load questions.');
      return false;
    }
    return true;
  };

  const categoryRows = useMemo(
    () =>
      QUESTION_CATEGORIES.map(cat => ({
        ...cat,
        count: getByCategory(cat.id).length,
      })),
    [getByCategory, questions, revision],
  );

  const mockRows = useMemo(
    () =>
      QUESTION_CATEGORIES.map(cat => {
        const count = getFiltered({
          category: cat.id,
          subCategory: 'written_exam',
        }).length;
        return {...cat, count};
      }).filter(row => row.count > 0),
    [getFiltered, questions, revision],
  );

  return (
    <PageLayout
      title="Practice"
      subtitle="Build accuracy with focused drills or full mock exams">
      <Pressable
        style={({pressed}) => [styles.hero, pressed && styles.pressed]}
        onPress={() => {
          if (!requireQuestions()) {
            return;
          }
          navigation.navigate('MockSetup', {});
        }}>
        <View style={styles.heroIcon}>
          <Icon name="timer" size={22} color={colors.primary} />
        </View>
        <View style={styles.heroCopy}>
          <Text style={styles.heroTitle}>Timed CBT experience</Text>
          <Text style={styles.heroHint}>
            Simulate exam conditions with countdown and scored results
          </Text>
        </View>
        <Icon name="chevronRight" size={18} color={colors.primary} />
      </Pressable>

      <SectionHeader title="Practice by category" />
      {showSkeletons ? (
        <ListRowSkeleton count={4} />
      ) : (
        <View style={styles.list}>
          {categoryRows.map((category, index) => (
            <Pressable
              key={category.id}
              style={[
                styles.row,
                index < categoryRows.length - 1 && styles.rowDivider,
              ]}
              onPress={() => {
                if (!requireQuestions()) {
                  return;
                }
                navigation.navigate('PracticeSession', {
                  category: category.id,
                });
              }}>
              <IconBadge
                name={category.icon}
                color={colors.primary}
                backgroundColor={colors.primarySoft}
                size={18}
              />
              <View style={styles.rowCopy}>
                <Text style={styles.rowTitle}>{category.name}</Text>
                <Text style={styles.rowHint}>
                  {category.count} questions available
                </Text>
              </View>
              <Icon name="chevronRight" size={16} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>
      )}

      <SectionHeader title="Available mock exams" />
      {showSkeletons ? (
        <CardSkeletonList count={2} />
      ) : mockRows.length === 0 ? (
        <Text style={styles.emptyHint}>
          No written-exam questions available for mocks yet.
        </Text>
      ) : (
        mockRows.map(exam => (
          <Card
            key={exam.id}
            style={styles.mockCard}
            onPress={() => {
              if (!requireQuestions()) {
                return;
              }
              navigation.navigate('MockSetup', {
                category: exam.id,
                subCategory: 'written_exam',
                trackLabel: exam.name,
              });
            }}>
            <Text style={styles.rowTitle}>{exam.name} mock exam</Text>
            <Text style={styles.rowHint}>
              {exam.count} written questions · 2 min each
            </Text>
          </Card>
        ))
      )}
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
    backgroundColor: '#FFFFFF',
  },
  pressed: {opacity: 0.9},
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCopy: {flex: 1},
  heroTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.text,
  },
  heroHint: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
    lineHeight: 17,
  },
  list: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.lg,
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
  rowCopy: {flex: 1},
  rowTitle: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.text,
  },
  rowHint: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  mockCard: {marginBottom: spacing.sm},
  emptyHint: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
  },
});
