import React, {useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Button, Icon, PageLayout} from '../components';
import {jobCategories} from '../data/constants';
import {saveCareer} from '../storage/careerStorage';
import {colors, fonts, radius, spacing} from '../theme';
import {JobCategory, RootStackParamList} from '../types';
import {showToast} from '../utils/toast';

type Props = NativeStackScreenProps<RootStackParamList, 'CareerSetup'>;

export function CareerSetupScreen({navigation}: Props) {
  const [selected, setSelected] = useState<JobCategory>('cabin_crew');
  const [saving, setSaving] = useState(false);
  const selectedJob = jobCategories.find(j => j.id === selected);

  const onContinue = async () => {
    setSaving(true);
    try {
      await saveCareer(selected);
      navigation.replace('MainTabs');
    } catch {
      showToast('Could not save your career path.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageLayout
      title="Choose your path"
      subtitle="Select the role you are preparing for. You can change this later."
      enableRefresh={false}>
      <View style={styles.grid}>
        {jobCategories.map(job => {
          const active = selected === job.id;
          return (
            <Pressable
              key={job.id}
              onPress={() => setSelected(job.id)}
              style={styles.gridItem}>
              <View style={[styles.card, active && styles.cardActive]}>
                <Icon
                  name={job.icon}
                  size={26}
                  color={active ? colors.primary : colors.secondary}
                />
                <Text style={styles.cardTitle}>{job.title}</Text>
                <Text style={styles.cardDesc}>{job.description}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {selectedJob ? (
        <View style={styles.meta}>
          <Text style={styles.metaLabel}>Selected path</Text>
          <Text style={styles.metaValue}>{selectedJob.title}</Text>
          <Text style={styles.metaHint}>{selectedJob.description}</Text>
        </View>
      ) : null}

      <Button
        title={saving ? 'Saving…' : 'Continue to dashboard'}
        loading={saving}
        onPress={() => {
          void onContinue();
        }}
      />
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  gridItem: {
    width: '48%',
    flexGrow: 1,
  },
  card: {
    minHeight: 132,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
    padding: spacing.md,
  },
  cardActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  cardTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
    marginTop: spacing.xs,
  },
  cardDesc: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 17,
  },
  meta: {
    marginBottom: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  metaLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: spacing.xs,
  },
  metaValue: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.text,
  },
  metaHint: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
});
