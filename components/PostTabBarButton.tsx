import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { palette, shadows, spacing } from '../constants/theme';

export const PostTabBarButton = ({ onPress }: BottomTabBarButtonProps) => (
  <View style={styles.wrapper}>
    <Pressable onPress={onPress} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Ionicons color={palette.surface} name="add" size={30} />
    </Pressable>
    <Text style={styles.label}>Post</Text>
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -26,
  },
  button: {
    ...shadows.floating,
    alignItems: 'center',
    backgroundColor: palette.primary,
    borderRadius: 34,
    height: 68,
    justifyContent: 'center',
    width: 68,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  label: {
    color: palette.textMuted,
    fontSize: 12,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
});
