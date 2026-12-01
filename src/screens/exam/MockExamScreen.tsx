import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Button, MathText, QuestionImages} from '../../components';
import {useQuestions} from '../../context/QuestionsContext';
import {categoryDisplayName} from '../../data/constants';
import {saveExamAttempt} from '../../storage/examAttemptsStorage';
import {colors, fonts, radius, spacing} from '../../theme';
import {ExamAttempt, RootStackParamList} from '../../types';
import {formatDuration} from '../../utils/greeting';
import {showToast} from '../../utils/toast';

type Props = NativeStackScreenProps<RootStackParamList, 'MockExam'>;

export function MockExamScreen({navigation, route}: Props) {
  const insets = useSafeAreaInsets();
  const {getFiltered} = useQuestions();
  const paper = useMemo(
    () =>
      getFiltered({
        category: route.params.category,
        subCategory: route.params.subCategory ?? 'written_exam',
      }),
    [getFiltered, route.params.category, route.params.subCategory],
  );
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const durationMinutes = route.params.durationMinutes ?? paper.length * 2;
  const [secondsLeft, setSecondsLeft] = useState(() => durationMinutes * 60);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [abortOpen, setAbortOpen] = useState(false);
  const [timeUpOpen, setTimeUpOpen] = useState(false);
  const [gridOpen, setGridOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submitAttempt = useCallback(async () => {
    if (submitting) {
      return;
    }
    setSubmitting(true);
    try {
      let correct = 0;
      let incorrect = 0;
      let unanswered = 0;
      const answerMap: Record<string, number | null> = {};

      paper.forEach(q => {
        const selected = answers[q.id] ?? null;
        answerMap[q.id] = selected;
        if (selected == null) {
          unanswered += 1;
        } else if (selected === q.correctIndex) {
          correct += 1;
        } else {
          incorrect += 1;
        }
      });

      const total = paper.length;
      const scorePercent =
        total === 0 ? 0 : Math.round((correct / total) * 100);
      const timeSpentSeconds = Math.max(
        0,
        durationMinutes * 60 - secondsLeft,
      );
      const label = categoryDisplayName(route.params.category);
      const attempt: ExamAttempt = {
        id: `att-${Date.now()}`,
        examId: route.params.examId,
        title: `${label} mock exam`,
        category: route.params.category,
        subCategory: route.params.subCategory ?? 'written_exam',
        scorePercent,
        correct,
        incorrect,
        unanswered,
        timeSpentSeconds,
        date: new Date().toISOString(),
        questionIds: paper.map(q => q.id),
        answers: answerMap,
        categoryBreakdown: [
          {
            key: route.params.category ?? 'all',
            label,
            percent: scorePercent,
          },
        ],
      };

      await saveExamAttempt(attempt);
      setConfirmOpen(false);
      navigation.replace('ExamResults', {attemptId: attempt.id});
    } catch {
      showToast('Could not save exam results.');
    } finally {
      setSubmitting(false);
    }
  }, [
    answers,
    durationMinutes,
    navigation,
    paper,
    route.params.category,
    route.params.examId,
    route.params.subCategory,
    secondsLeft,
    submitting,
  ]);

  useEffect(() => {
    if (!paper.length || timeUpOpen) {
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft(s => {
        if (s <= 1) {
          clearInterval(timer);
          setConfirmOpen(false);
          setAbortOpen(false);
          setGridOpen(false);
          setTimeUpOpen(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [paper.length, timeUpOpen]);

  if (!paper.length) {
    return (
      <View style={[styles.root, styles.emptyRoot]}>
        <StatusBar
          barStyle="light-content"
          backgroundColor={colors.primary}
          translucent={false}
        />
        <Text style={styles.emptyTitle}>No questions available</Text>
        <Button title="Go back" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const safeIndex = Math.min(index, paper.length - 1);
  const question = paper[safeIndex];
  const answeredCount = paper.filter(q => answers[q.id] != null).length;
  const progressPercent = Math.round(((safeIndex + 1) / paper.length) * 100);
  const timeUrgent = secondsLeft <= 60;

  const select = (optionIndex: number) => {
    setAnswers(prev => ({...prev, [question.id]: optionIndex}));
  };

  return (
    <View style={styles.root}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={colors.primary}
        translucent={false}
      />

      <View style={[styles.header, {paddingTop: insets.top + spacing.sm}]}>
        <View style={styles.headerTop}>
          <View style={[styles.timerChip, timeUrgent && styles.timerChipUrgent]}>
            <Text style={[styles.timer, timeUrgent && styles.timerUrgent]}>
              {formatDuration(secondsLeft)}
            </Text>
          </View>
          <View style={styles.headerCenter}>
            <Text style={styles.progressTitle}>
              Q{safeIndex + 1}/{paper.length}
            </Text>
            <Text style={styles.progressMeta}>
              {answeredCount} done · {progressPercent}%
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => setGridOpen(true)}
              style={styles.gridBtn}>
              <Text style={styles.gridBtnText}>Grid</Text>
            </Pressable>
            <Pressable
              onPress={() => setAbortOpen(true)}
              style={styles.exitBtn}
              accessibilityLabel="Abort exam">
              <Text style={styles.exitBtnText}>Exit</Text>
            </Pressable>
          </View>
        </View>
        <View style={styles.progressTrack}>
          <View
            style={[styles.progressFill, {width: `${progressPercent}%`}]}
          />
        </View>
      </View>

      <View style={styles.sheet}>
        <ScrollView
          style={styles.body}
          contentContainerStyle={styles.bodyContent}
          showsVerticalScrollIndicator={false}
          bounces={false}>
          <View style={styles.questionCard}>
            <Text style={styles.questionLabel}>QUESTION</Text>
            <MathText fontSize={17} color={colors.text} style={styles.stem}>
              {question.stem}
            </MathText>
            <QuestionImages images={question.images} />
          </View>

          <Text style={styles.choicesLabel}>Choose an answer</Text>
          {question.options.map((option, i) => {
            const selected = answers[question.id] === i;
            return (
              <Pressable
                key={`${question.id}-${i}`}
                onPress={() => select(i)}
                style={({pressed}) => [
                  styles.option,
                  selected && styles.optionSelected,
                  pressed && styles.optionPressed,
                ]}>
                <View
                  style={[
                    styles.letterWrap,
                    selected && styles.letterWrapSelected,
                  ]}>
                  <Text
                    style={[styles.letter, selected && styles.letterSelected]}>
                    {String.fromCharCode(65 + i)}
                  </Text>
                </View>
                <MathText
                  fontSize={15}
                  color={colors.text}
                  style={styles.optionText}>
                  {option}
                </MathText>
              </Pressable>
            );
          })}
        </ScrollView>

        <View
          style={[
            styles.footer,
            {paddingBottom: Math.max(insets.bottom, spacing.md)},
          ]}>
          <Pressable
            onPress={() =>
              setFlagged(prev => ({
                ...prev,
                [question.id]: !prev[question.id],
              }))
            }
            style={[
              styles.flagBtn,
              flagged[question.id] && styles.flagBtnActive,
            ]}>
            <Text
              style={[
                styles.flagText,
                flagged[question.id] && styles.flagTextActive,
              ]}>
              {flagged[question.id] ? 'Flagged' : 'Flag for review'}
            </Text>
          </Pressable>

          <View style={styles.nav}>
            <Pressable
              disabled={safeIndex === 0}
              onPress={() => setIndex(i => i - 1)}
              style={[
                styles.navBtn,
                styles.navBtnOutline,
                safeIndex === 0 && styles.navBtnDisabled,
              ]}>
              <Text style={styles.navBtnOutlineText}>Previous</Text>
            </Pressable>

            {safeIndex < paper.length - 1 ? (
              <Pressable
                onPress={() => setIndex(i => i + 1)}
                style={[styles.navBtn, styles.navBtnPrimary]}>
                <Text style={styles.navBtnPrimaryText}>Next</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => setConfirmOpen(true)}
                style={[styles.navBtn, styles.navBtnPrimary]}>
                <Text style={styles.navBtnPrimaryText}>Submit</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>

      <Modal visible={confirmOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Submit examination?</Text>
            <Text style={styles.modalHint}>
              You answered {answeredCount} of {paper.length} questions. You
              won’t be able to change answers after submitting.
            </Text>
            <Button
              title={submitting ? 'Submitting…' : 'Submit now'}
              loading={submitting}
              onPress={() => {
                void submitAttempt();
              }}
            />
            <Button
              title="Continue exam"
              variant="ghost"
              onPress={() => setConfirmOpen(false)}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={abortOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Abort examination?</Text>
            <Text style={styles.modalHint}>
              Your current answers will not be saved. You can start the exam
              again later.
            </Text>
            <Button
              title="Abort exam"
              variant="danger"
              onPress={() => {
                setAbortOpen(false);
                navigation.goBack();
              }}
            />
            <Button
              title="Keep answering"
              variant="ghost"
              onPress={() => setAbortOpen(false)}
            />
          </View>
        </View>
      </Modal>

      <Modal
        visible={timeUpOpen}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setTimeUpOpen(false);
          navigation.goBack();
        }}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Time is up</Text>
            <Text style={styles.modalHint}>
              The exam time has ended, so this attempt was aborted. Your
              answers were not saved. You can start again from the
              instructions page.
            </Text>
            <Button
              title="OK"
              onPress={() => {
                setTimeUpOpen(false);
                navigation.goBack();
              }}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={gridOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Question navigator</Text>
            <Text style={styles.modalHint}>
              Green = answered · Orange border = flagged
            </Text>
            <View style={styles.grid}>
              {paper.map((q, i) => {
                const answered = answers[q.id] != null;
                const isFlagged = flagged[q.id];
                return (
                  <Pressable
                    key={q.id}
                    onPress={() => {
                      setIndex(i);
                      setGridOpen(false);
                    }}
                    style={[
                      styles.gridItem,
                      answered && styles.gridAnswered,
                      isFlagged && styles.gridFlagged,
                      i === safeIndex && styles.gridCurrent,
                    ]}>
                    <Text
                      style={[
                        styles.gridText,
                        answered && styles.gridTextAnswered,
                      ]}>
                      {i + 1}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Button
              title="Close"
              variant="outline"
              onPress={() => setGridOpen(false)}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  emptyRoot: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    backgroundColor: '#FFFFFF',
  },
  emptyTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.text,
  },
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: 10,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  timerChip: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 72,
    alignItems: 'center',
  },
  timerChipUrgent: {
    backgroundColor: '#FFFFFF',
  },
  timer: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.white,
    fontVariant: ['tabular-nums'],
  },
  timerUrgent: {
    color: colors.error,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  progressTitle: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.white,
  },
  progressMeta: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  gridBtn: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  gridBtnText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.white,
  },
  exitBtn: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  exitBtnText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.white,
  },
  progressTrack: {
    height: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  sheet: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    marginTop: -14,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  body: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  bodyContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  questionLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    letterSpacing: 0.6,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  stem: {
    fontFamily: fonts.semiBold,
    fontSize: 17,
    color: colors.text,
    lineHeight: 26,
  },
  choicesLabel: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  option: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  optionPressed: {
    opacity: 0.92,
  },
  letterWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2F0',
  },
  letterWrapSelected: {
    backgroundColor: colors.primary,
  },
  letter: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.text,
  },
  letterSelected: {
    color: colors.white,
  },
  optionText: {
    fontFamily: fonts.regular,
    flex: 1,
    fontSize: 15,
    color: colors.text,
    lineHeight: 22,
  },
  optionTextSelected: {
    fontFamily: fonts.medium,
    color: colors.text,
  },
  footer: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  flagBtn: {
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: '#FFFFFF',
  },
  flagBtnActive: {
    borderColor: colors.warning,
    backgroundColor: colors.warningSoft,
  },
  flagText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.textSecondary,
  },
  flagTextActive: {
    color: colors.warning,
  },
  nav: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  navBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnOutline: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  navBtnPrimary: {
    backgroundColor: colors.primary,
  },
  navBtnDisabled: {
    opacity: 0.4,
  },
  navBtnOutlineText: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.primary,
  },
  navBtnPrimaryText: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.white,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  modalTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 18,
    color: colors.text,
  },
  modalHint: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textSecondary,
    marginVertical: spacing.md,
    lineHeight: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  gridItem: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  gridAnswered: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  gridFlagged: {borderColor: colors.warning},
  gridCurrent: {borderWidth: 2, borderColor: colors.secondary},
  gridText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.text,
  },
  gridTextAnswered: {
    color: colors.primary,
    fontFamily: fonts.semiBold,
  },
});
