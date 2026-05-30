import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ActionButton } from '../../components/ActionButton';
import { DateTimeField } from '../../components/DateTimeField';
import { FormInput } from '../../components/FormInput';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { ToggleChipGroup } from '../../components/ToggleChipGroup';
import { palette, radius, spacing, typography } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import type { MainTabParamList } from '../../navigation/types';

type PostRideScreenProps = BottomTabScreenProps<MainTabParamList, 'PostRide'>;

export const PostRideScreen = ({ navigation }: PostRideScreenProps) => {
  const { createRide } = useApp();
  const [fromLocation, setFromLocation] = useState('');
  const [toLocation, setToLocation] = useState('');
  const [rideDate, setRideDate] = useState(new Date(Date.now() + 24 * 60 * 60 * 1000));
  const [rideTime, setRideTime] = useState(new Date());
  const [seatsAvailable, setSeatsAvailable] = useState(2);
  const [hasBootSpace, setHasBootSpace] = useState<'yes' | 'no'>('yes');
  const [price, setPrice] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSeatChange = (direction: 'increase' | 'decrease') => {
    setSeatsAvailable((currentValue) => {
      if (direction === 'increase') {
        return Math.min(6, currentValue + 1);
      }

      return Math.max(1, currentValue - 1);
    });
  };

  const handleSubmit = async () => {
    if (!fromLocation.trim() || !toLocation.trim()) {
      Alert.alert('Missing route', 'Please add both a starting city and a destination.');
      return;
    }

    const departureAt = new Date(rideDate);
    departureAt.setHours(rideTime.getHours(), rideTime.getMinutes(), 0, 0);

    try {
      setIsSubmitting(true);
      await createRide({
        fromLocation: fromLocation.trim(),
        toLocation: toLocation.trim(),
        departureAt,
        seatsAvailable,
        hasBootSpace: hasBootSpace === 'yes',
        price: price.trim() ? Number(price) : null,
        notes: notes.trim() || undefined,
      });

      Alert.alert('Ride posted', 'Your ride is now visible in the feed.');
      setFromLocation('');
      setToLocation('');
      setRideDate(new Date(Date.now() + 24 * 60 * 60 * 1000));
      setRideTime(new Date());
      setSeatsAvailable(2);
      setHasBootSpace('yes');
      setPrice('');
      setNotes('');
      navigation.navigate('Home');
    } catch (error) {
      Alert.alert('Unable to post ride', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader
            subtitle="Share the route, seats, and a few quick notes so people can reach out with confidence."
            title="Post a ride"
          />

          <View style={styles.form}>
            <FormInput
              icon="location-outline"
              label="From location"
              onChangeText={setFromLocation}
              placeholder="Where are you leaving from?"
              value={fromLocation}
            />
            <FormInput
              icon="flag-outline"
              label="To location"
              onChangeText={setToLocation}
              placeholder="Where are you heading?"
              value={toLocation}
            />
            <DateTimeField label="Ride date" mode="date" onChange={setRideDate} value={rideDate} />
            <DateTimeField label="Ride time" mode="time" onChange={setRideTime} value={rideTime} />

            <View style={styles.stepperBlock}>
              <Text style={styles.stepperLabel}>Seats available</Text>
              <View style={styles.stepper}>
                <Pressable onPress={() => handleSeatChange('decrease')} style={styles.stepperButton}>
                  <Ionicons color={palette.primary} name="remove" size={20} />
                </Pressable>
                <Text style={styles.stepperValue}>{seatsAvailable}</Text>
                <Pressable onPress={() => handleSeatChange('increase')} style={styles.stepperButton}>
                  <Ionicons color={palette.primary} name="add" size={20} />
                </Pressable>
              </View>
            </View>

            <ToggleChipGroup
              label="Boot or trunk space available?"
              onChange={setHasBootSpace}
              options={[
                { label: 'Yes', value: 'yes' },
                { label: 'No', value: 'no' },
              ]}
              value={hasBootSpace}
            />

            <FormInput
              icon="cash-outline"
              keyboardType="numeric"
              label="Price per seat"
              onChangeText={setPrice}
              placeholder="Leave empty to discuss"
              value={price}
            />
            <FormInput
              icon="document-text-outline"
              label="Notes"
              multiline
              onChangeText={setNotes}
              placeholder="Pickup landmarks, comfort notes, or anything helpful."
              value={notes}
            />

            <ActionButton
              icon="send-outline"
              loading={isSubmitting}
              onPress={handleSubmit}
              title="Publish ride"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    paddingBottom: 140,
    paddingTop: spacing.md,
  },
  form: {
    gap: spacing.lg,
  },
  stepperBlock: {
    gap: spacing.sm,
  },
  stepperLabel: {
    color: palette.text,
    fontSize: 14,
    fontWeight: '700',
  },
  stepper: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 54,
    paddingHorizontal: spacing.md,
  },
  stepperButton: {
    alignItems: 'center',
    backgroundColor: palette.primarySoft,
    borderRadius: radius.pill,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  stepperValue: {
    color: palette.text,
    fontSize: typography.heading,
    fontWeight: '800',
  },
});
