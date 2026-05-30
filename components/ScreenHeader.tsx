import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { palette, spacing, typography } from '../constants/theme';

type ScreenHeaderProps = {
  title: string;
  subtitle: string;
};

export const ScreenHeader = ({ title, subtitle }: ScreenHeaderProps) => (
  <View style={styles.wrapper}>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.subtitle}>{subtitle}</Text>
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.xs,
    marginBottom: spacing.xl,
    marginTop: spacing.md,
  },
  title: {
    color: palette.text,
    fontSize: typography.title,
    fontWeight: '800',
  },
  subtitle: {
    color: palette.textMuted,
    fontSize: typography.body,
    lineHeight: 22,
  },
});
