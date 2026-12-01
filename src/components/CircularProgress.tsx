import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Svg, {Circle} from 'react-native-svg';
import {colors, typography} from '../theme';

type Props = {
  size?: number;
  stroke?: number;
  progress: number;
  label?: string;
  color?: string;
  trackColor?: string;
  textColor?: string;
  labelColor?: string;
};

export function CircularProgress({
  size = 88,
  stroke = 8,
  progress,
  label,
  color = colors.primary,
  trackColor = colors.border,
  textColor = colors.text,
  labelColor = colors.textSecondary,
}: Props) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, progress));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <View style={{width: size, height: size, alignItems: 'center', justifyContent: 'center'}}>
      <Svg width={size} height={size}>
        <Circle
          stroke={trackColor}
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
        />
        <Circle
          stroke={color}
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={StyleSheet.absoluteFill}>
        <View style={styles.center}>
          <Text style={[styles.value, {color: textColor}]}>
            {Math.round(clamped)}%
          </Text>
          {label ? (
            <Text style={[styles.label, {color: labelColor}]}>{label}</Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  label: {
    fontSize: 10,
  },
});
