import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { palette, radius, spacing } from '../constants/theme';

type FormInputProps = TextInputProps & {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  hint?: string;
  onIconPress?: () => void;
  iconAccessibilityLabel?: string;
  onToggleSecure?: () => void;
  secureVisible?: boolean;
};

export const FormInput = ({
  label,
  icon,
  hint,
  onIconPress,
  iconAccessibilityLabel,
  onToggleSecure,
  secureVisible,
  multiline,
  style,
  ...rest
}: FormInputProps) => (
  <View style={styles.wrapper}>
    <Text style={styles.label}>{label}</Text>
    <View style={[styles.field, multiline && styles.multilineField]}>
      {onIconPress ? (
        <Pressable
          accessibilityLabel={iconAccessibilityLabel ?? label}
          accessibilityRole="button"
          hitSlop={8}
          onPress={onIconPress}
          style={({ pressed }) => [styles.iconButton, pressed && styles.iconPressed]}>
          <Ionicons color={palette.textMuted} name={icon} size={20} />
        </Pressable>
      ) : (
        <Ionicons color={palette.textMuted} name={icon} size={20} />
      )}
      <TextInput
        placeholderTextColor={palette.textMuted}
        style={[styles.input, multiline && styles.multilineInput, style]}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        {...rest}
      />
      {onToggleSecure ? (
        <Pressable hitSlop={8} onPress={onToggleSecure}>
          <Ionicons
            color={palette.textMuted}
            name={secureVisible ? 'eye-off-outline' : 'eye-outline'}
            size={20}
          />
        </Pressable>
      ) : null}
    </View>
    {hint ? <Text style={styles.hint}>{hint}</Text> : null}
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
  field: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 54,
    paddingHorizontal: spacing.lg,
  },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPressed: {
    opacity: 0.7,
  },
  multilineField: {
    alignItems: 'flex-start',
    minHeight: 120,
    paddingVertical: spacing.lg,
  },
  input: {
    color: palette.text,
    flex: 1,
    fontSize: 15,
  },
  multilineInput: {
    minHeight: 88,
  },
  hint: {
    color: palette.textMuted,
    fontSize: 12,
  },
});
