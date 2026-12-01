import React from 'react';
import {StyleSheet, Text} from 'react-native';
import {EmptyState, PageLayout} from '../components';
import {disclaimer} from '../data/constants';
import {colors, spacing, typography} from '../theme';

export function NotificationsScreen() {
  return (
    <PageLayout
      showBack
      enableRefresh={false}
      title="Notifications"
      subtitle="Updates about your preparation">
      <EmptyState
        title="No notifications"
        description="You will see study reminders and updates here when they are available."
      />
      <Text style={styles.note}>{disclaimer}</Text>
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  note: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.md,
    textAlign: 'center',
  },
});
