import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { palette, radius, spacing } from '../constants/theme';
import { formatMessageTime, formatSearchDate } from '../utils/format';
import { ActionButton } from './ActionButton';

type DateTimeFieldProps = {
  label: string;
  mode: 'date' | 'time';
  value?: Date | null;
  placeholder?: string;
  onChange: (date: Date) => void;
};

const formatDisplayValue = (mode: 'date' | 'time', value?: Date | null) => {
  if (!value) {
    return mode === 'date' ? 'Pick a date' : 'Pick a time';
  }

  return mode === 'date' ? formatSearchDate(value) : formatMessageTime(value);
};

export const DateTimeField = ({
  label,
  mode,
  value,
  placeholder,
  onChange,
}: DateTimeFieldProps) => {
  const [isPickerVisible, setIsPickerVisible] = useState(false);

  const handleChange = (event: DateTimePickerEvent, selectedValue?: Date) => {
    if (event.type === 'dismissed') {
      setIsPickerVisible(false);
      return;
    }

    if (selectedValue) {
      onChange(selectedValue);
    }

    if (Platform.OS !== 'ios') {
      setIsPickerVisible(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <Pressable onPress={() => setIsPickerVisible((currentState) => !currentState)} style={styles.field}>
        <Ionicons
          color={palette.textMuted}
          name={mode === 'date' ? 'calendar-outline' : 'time-outline'}
          size={20}
        />
        <Text style={styles.value}>
          {value ? formatDisplayValue(mode, value) : placeholder ?? formatDisplayValue(mode, value)}
        </Text>
      </Pressable>

      {isPickerVisible ? (
        <View style={styles.pickerCard}>
          <DateTimePicker mode={mode} onChange={handleChange} value={value ?? new Date()} />
          {Platform.OS === 'ios' ? (
            <ActionButton
              compact
              icon="checkmark-circle-outline"
              onPress={() => setIsPickerVisible(false)}
              title="Done"
              variant="ghost"
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
};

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
  value: {
    color: palette.text,
    fontSize: 15,
  },
  pickerCard: {
    alignItems: 'flex-start',
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.md,
  },
});
