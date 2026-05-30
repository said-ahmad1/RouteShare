import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { palette, radius, spacing, typography } from '../constants/theme';

type EmptyStateProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
};

export const EmptyState = ({ icon, title, description }: EmptyStateProps) => (
  <View style={styles.wrapper}>
    <View style={styles.iconBubble}>
      <Ionicons color={palette.primary} name={icon} size={28} />
    </View>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.description}>{description}</Text>
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    gap: spacing.md,
    marginTop: spacing.xl,
    padding: spacing.xxxl,
  },
  iconBubble: {
    alignItems: 'center',
    backgroundColor: palette.primarySoft,
    borderRadius: radius.pill,
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
  title: {
    color: palette.text,
    fontSize: typography.heading,
    fontWeight: '800',
    textAlign: 'center',
  },
  description: {
    color: palette.textMuted,
    fontSize: typography.body,
    lineHeight: 22,
    textAlign: 'center',
  },
});
