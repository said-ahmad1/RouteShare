import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { palette, radius, spacing } from '../constants/theme';

type ToggleOption<T extends string> = {
  label: string;
  value: T;
};

type ToggleChipGroupProps<T extends string> = {
  label: string;
  options: ToggleOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

export const ToggleChipGroup = <T extends string>({
  label,
  options,
  value,
  onChange,
}: ToggleChipGroupProps<T>) => (
  <View style={styles.wrapper}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.row}>
      {options.map((option) => {
        const isActive = option.value === value;

        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[styles.chip, isActive && styles.activeChip]}>
            <Text style={[styles.chipText, isActive && styles.activeChipText]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm,
  },
  label: {
    color: palette.text,
    fontSize: 14,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    flex: 1,
    paddingVertical: spacing.md,
  },
  activeChip: {
    backgroundColor: palette.primarySoft,
    borderColor: palette.primary,
  },
  chipText: {
    color: palette.textMuted,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  activeChipText: {
    color: palette.primaryDark,
  },
});
