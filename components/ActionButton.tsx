import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type GestureResponderEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { palette, radius, spacing } from '../constants/theme';

type ActionButtonProps = {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: (event: GestureResponderEvent) => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
};

export const ActionButton = ({
  title,
  icon,
  onPress,
  variant = 'primary',
  loading = false,
  style,
  compact = false,
}: ActionButtonProps) => {
  const paletteByVariant = {
    primary: {
      backgroundColor: palette.primary,
      borderColor: palette.primary,
      color: palette.surface,
    },
    secondary: {
      backgroundColor: palette.primarySoft,
      borderColor: palette.primarySoft,
      color: palette.primaryDark,
    },
    ghost: {
      backgroundColor: palette.surface,
      borderColor: palette.border,
      color: palette.text,
    },
    danger: {
      backgroundColor: '#FFF0F0',
      borderColor: '#FFD9D9',
      color: palette.danger,
    },
  }[variant];

  return (
    <Pressable
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        compact && styles.compactButton,
        {
          backgroundColor: paletteByVariant.backgroundColor,
          borderColor: paletteByVariant.borderColor,
          opacity: pressed ? 0.88 : 1,
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={paletteByVariant.color} />
      ) : (
        <>
          <Ionicons color={paletteByVariant.color} name={icon} size={18} />
          <Text style={[styles.label, { color: paletteByVariant.color }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: spacing.xl,
  },
  compactButton: {
    minHeight: 42,
    paddingHorizontal: spacing.lg,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
  },
});
