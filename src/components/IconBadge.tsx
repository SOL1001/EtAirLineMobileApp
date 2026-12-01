import React from 'react';
import {StyleSheet, View, ViewStyle} from 'react-native';
import {colors, radius} from '../theme';
import {AppIconName, Icon} from './Icon';

type Props = {
  name: AppIconName;
  color?: string;
  backgroundColor?: string;
  size?: number;
  style?: ViewStyle;
};

export function IconBadge({
  name,
  color = colors.primary,
  backgroundColor = colors.primarySoft,
  size = 22,
  style,
}: Props) {
  return (
    <View style={[styles.wrap, {backgroundColor}, style]}>
      <Icon name={name} size={size} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
