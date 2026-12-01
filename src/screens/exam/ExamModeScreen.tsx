import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {trackKeyToCategory} from '../../api/questions';
import {Icon, PageLayout} from '../../components';
import {colors, fonts, radius, spacing} from '../../theme';
import {RootStackParamList} from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'ExamMode'>;

export function ExamModeScreen({navigation, route}: Props) {
  const {trackKey, trackLabel} = route.params;

  return (
    <PageLayout
      showBack
      title="Choose mode"
      subtitle={`How do you want to prepare for ${trackLabel}?`}>
      <Pressable
        style={({pressed}) => [styles.option, pressed && styles.pressed]}
        onPress={() =>
          navigation.navigate('StudyQuestionType', {trackKey, trackLabel})
        }>
        <View style={styles.iconWrap}>
          <Icon name="learn" size={24} color={colors.primary} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.optionTitle}>Study Mode</Text>
          <Text style={styles.optionHint}>
            Practice with tips and review answers as you go
          </Text>
        </View>
        <Icon name="chevronRight" size={18} color={colors.textMuted} />
      </Pressable>

      <Pressable
        style={({pressed}) => [styles.option, pressed && styles.pressed]}
        onPress={() =>
          navigation.navigate('MockSetup', {
            category: trackKeyToCategory(trackKey),
            subCategory: 'written_exam',
            trackLabel,
          })
        }>
        <View style={styles.iconWrap}>
          <Icon name="timer" size={24} color={colors.primary} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.optionTitle}>Exam Mode</Text>
          <Text style={styles.optionHint}>
            Timed mock exam with scored results at the end
          </Text>
        </View>
        <Icon name="chevronRight" size={18} color={colors.textMuted} />
      </Pressable>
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
  optionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 17,
    color: colors.text,
  },
  optionHint: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
});
