import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet, View, ViewStyle} from 'react-native';
import {colors, radius, spacing} from '../theme';

type BoneProps = {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
};

export function SkeletonBone({
  width = '100%',
  height = 12,
  borderRadius = radius.sm,
  style,
}: BoneProps) {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.bone,
        {
          width,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
}

type ExamCardSkeletonProps = {
  count?: number;
};

/** Matches Home exam card layout. */
export function ExamCardSkeletonList({count = 4}: ExamCardSkeletonProps) {
  return (
    <View style={styles.examGrid}>
      {Array.from({length: count}).map((_, i) => (
        <View key={`exam-skel-${i}`} style={styles.examCard}>
          <SkeletonBone width={56} height={56} borderRadius={14} />
          <View style={styles.examCopy}>
            <SkeletonBone width="55%" height={14} />
            <SkeletonBone width="40%" height={11} style={styles.gapSm} />
            <SkeletonBone width="90%" height={10} style={styles.gapSm} />
            <SkeletonBone width="70%" height={10} style={styles.gapXs} />
          </View>
          <SkeletonBone width={14} height={14} borderRadius={7} />
        </View>
      ))}
    </View>
  );
}

type RowSkeletonProps = {
  count?: number;
};

/** Matches Practice hub / list row layout. */
export function ListRowSkeleton({count = 4}: RowSkeletonProps) {
  return (
    <View style={styles.list}>
      {Array.from({length: count}).map((_, i) => (
        <View
          key={`row-skel-${i}`}
          style={[styles.row, i < count - 1 && styles.rowDivider]}>
          <SkeletonBone width={36} height={36} borderRadius={10} />
          <View style={styles.rowCopy}>
            <SkeletonBone width="45%" height={13} />
            <SkeletonBone width="60%" height={11} style={styles.gapXs} />
          </View>
          <SkeletonBone width={14} height={14} borderRadius={7} />
        </View>
      ))}
    </View>
  );
}

export function CardSkeletonList({count = 2}: RowSkeletonProps) {
  return (
    <View>
      {Array.from({length: count}).map((_, i) => (
        <View key={`card-skel-${i}`} style={styles.mockCard}>
          <SkeletonBone width="65%" height={14} />
          <SkeletonBone width="50%" height={11} style={styles.gapSm} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bone: {
    backgroundColor: colors.border,
  },
  examGrid: {
    gap: 12,
    marginBottom: spacing.lg,
  },
  examCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 14,
    backgroundColor: '#FFFFFF',
    shadowColor: '#0B1F33',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  examCopy: {
    flex: 1,
  },
  gapSm: {marginTop: spacing.sm},
  gapXs: {marginTop: spacing.xs},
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
  mockCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
});
