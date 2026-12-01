import React from 'react';
import {StyleSheet, Text} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Button, Card, EmptyState, Screen} from '../components';
import {useQuestions} from '../context/QuestionsContext';
import {spacing, typography} from '../theme';
import {RootStackParamList} from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Bookmarks'>;

export function BookmarksScreen({navigation}: Props) {
  const {questions} = useQuestions();
  const saved = questions.filter(q => q.bookmarked);

  if (!saved.length) {
    return (
      <Screen>
        <EmptyState
          title="No bookmarks yet"
          description="Save questions while practicing to review them later."
          actionLabel="Start practicing"
          onAction={() => navigation.navigate('PracticeSession', {})}
        />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={[typography.h1, styles.title]}>Bookmarks</Text>
      {saved.map(q => (
        <Card key={q.id} style={styles.card}>
          <Text style={typography.bodyMedium}>{q.stem}</Text>
          <Button
            title="Practice"
            variant="outline"
            style={{marginTop: spacing.sm}}
            onPress={() =>
              navigation.navigate('PracticeSession', {
                category: q.category,
              })
            }
          />
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {marginTop: spacing.sm, marginBottom: spacing.md},
  card: {marginBottom: spacing.sm},
});
