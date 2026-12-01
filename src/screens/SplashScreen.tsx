import React, {useEffect} from 'react';
import {Image, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {disclaimer} from '../data/constants';
import {colors, spacing, typography} from '../theme';
import {RootStackParamList} from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export function SplashScreen({navigation}: Props) {
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('MainTabs');
    }, 1200);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.orbOne} />
      <View style={styles.orbTwo} />
      <View style={styles.brandMark}>
        <Image
          source={require('../../assets/image.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>
      <Text style={styles.title}>Ethio Exam Prep</Text>
      <Text style={styles.tagline}>Prepare Today. Fly Tomorrow.</Text>
      <Text style={styles.disclaimer}>{disclaimer}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  orbOne: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    top: -40,
    right: -60,
  },
  orbTwo: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    bottom: 80,
    left: -40,
  },
  brandMark: {
    width: 120,
    height: 120,
    borderRadius: 28,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    overflow: 'hidden',
    padding: 10,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  title: {
    ...typography.h1,
    color: colors.white,
    marginBottom: spacing.xs,
  },
  tagline: {
    ...typography.body,
    color: 'rgba(255,255,255,0.75)',
  },
  disclaimer: {
    position: 'absolute',
    bottom: spacing.xxxl,
    ...typography.caption,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },
});
