import React, {useState} from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {colors, fonts, radius, spacing} from '../theme';
import {QuestionImage} from '../types';

type Props = {
  images?: QuestionImage[];
  compact?: boolean;
};

export function QuestionImages({images, compact = false}: Props) {
  const list = images?.filter(image => Boolean(image.url)) ?? [];
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  if (!list.length) {
    return null;
  }

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <Text style={styles.label}>
        {list.length === 1 ? 'Image' : `${list.length} images`}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}>
        {list.map((image, index) => {
          const key = `${image.publicId || image.url}-${index}`;
          const isFailed = failed[key];
          const isLoading = loading[key] === true;
          return (
            <View key={key} style={styles.card}>
              {isFailed ? (
                <View style={styles.fallback}>
                  <Text style={styles.fallbackText}>Image unavailable</Text>
                </View>
              ) : (
                <View>
                  <Image
                    source={{uri: image.url}}
                    style={styles.image}
                    resizeMode="cover"
                    onLoadStart={() =>
                      setLoading(prev => ({...prev, [key]: true}))
                    }
                    onLoadEnd={() =>
                      setLoading(prev => ({...prev, [key]: false}))
                    }
                    onError={() => {
                      setLoading(prev => ({...prev, [key]: false}));
                      setFailed(prev => ({...prev, [key]: true}));
                    }}
                  />
                  {isLoading ? (
                    <View style={styles.loading}>
                      <ActivityIndicator color={colors.primary} />
                    </View>
                  ) : null}
                </View>
              )}
              <Text style={styles.caption}>Fig. {index + 1}</Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  wrapCompact: {
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  row: {
    gap: spacing.sm,
    paddingRight: spacing.sm,
  },
  card: {
    width: 220,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  image: {
    width: '100%',
    height: 140,
    backgroundColor: colors.primarySoft,
  },
  loading: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.45)',
    height: 140,
  },
  fallback: {
    width: '100%',
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.sm,
  },
  fallbackText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  caption: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.textMuted,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
});
