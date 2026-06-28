import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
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
import { LocationSearchField } from '../../components/LocationSearchField';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { ToggleChipGroup } from '../../components/ToggleChipGroup';
import { palette, radius, spacing, typography } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import type { LocationSelection } from '../../types';
import type { MainTabParamList } from '../../navigation/types';
import { mapsApi } from '../../api/maps';

type PostRideScreenProps = BottomTabScreenProps<MainTabParamList, 'PostRide'>;

const keyboardBehavior = Platform.OS === 'ios' ? 'padding' : 'height';

export const PostRideScreen = ({ navigation }: PostRideScreenProps) => {
  const { createRide } = useApp();
  const [fromLocation, setFromLocation] = useState<LocationSelection>({ text: '' });
  const [toLocation, setToLocation] = useState<LocationSelection>({ text: '' });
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

  const openGoogleMapsSearch = async (query: string) => {
    const normalizedQuery = query.trim();
    const mapsUrl = normalizedQuery
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(normalizedQuery)}`
      : 'https://www.google.com/maps/search/?api=1';

    try {
      await Linking.openURL(mapsUrl);
    } catch {
      Alert.alert('Unable to open Google Maps', 'Please try again.');
    }
  };

  const resolveSelection = async (location: LocationSelection) => {
    if (typeof location.latitude === 'number' && typeof location.longitude === 'number') {
      return location;
    }

    const trimmedLocation = location.text.trim();
    if (!trimmedLocation) {
      throw new Error('Please add both a starting city and a destination.');
    }

    const resolvedLocation = await mapsApi.resolveLocation({ query: trimmedLocation });
    return {
      text: resolvedLocation.label,
      latitude: resolvedLocation.latitude,
      longitude: resolvedLocation.longitude,
      placeId: resolvedLocation.placeId,
      source: location.source ?? 'manual',
    } satisfies LocationSelection;
  };

  const handleSubmit = async () => {
    if (!fromLocation.text.trim() || !toLocation.text.trim()) {
      Alert.alert('Missing route', 'Please add both a starting city and a destination.');
      return;
    }

    const departureAt = new Date(rideDate);
    departureAt.setHours(rideTime.getHours(), rideTime.getMinutes(), 0, 0);

    if (departureAt <= new Date()) {
      Alert.alert('Invalid departure time', 'Please choose a future date and time.');
      return;
    }

    const priceValue = price.trim() ? Number(price) : null;
    if (priceValue !== null && (!Number.isFinite(priceValue) || priceValue < 0)) {
      Alert.alert('Invalid price', 'Please enter a valid non-negative price.');
      return;
    }

    try {
      setIsSubmitting(true);
      let origin = fromLocation;
      let destination = toLocation;

      try {
        [origin, destination] = await Promise.all([resolveSelection(fromLocation), resolveSelection(toLocation)]);
      } catch {
        const routeHints = await mapsApi.routeHints(fromLocation.text.trim(), toLocation.text.trim());
        origin = {
          text: routeHints.originAddress ?? fromLocation.text.trim(),
          latitude: routeHints.originLatitude,
          longitude: routeHints.originLongitude,
          source: fromLocation.source ?? 'manual',
        };
        destination = {
          text: routeHints.destinationAddress ?? toLocation.text.trim(),
          latitude: routeHints.destinationLatitude,
          longitude: routeHints.destinationLongitude,
          source: toLocation.source ?? 'manual',
        };
      }

      await createRide({
        fromLocation: origin.text.trim(),
        toLocation: destination.text.trim(),
        originLatitude: origin.latitude,
        originLongitude: origin.longitude,
        destinationLatitude: destination.latitude,
        destinationLongitude: destination.longitude,
        originAddress: origin.text.trim(),
        destinationAddress: destination.text.trim(),
        departureAt,
        seatsAvailable,
        hasBootSpace: hasBootSpace === 'yes',
        price: priceValue,
        notes: notes.trim() || undefined,
      });

      Alert.alert('Ride posted', 'Your ride is now visible in the feed.');
      setFromLocation({ text: '' });
      setToLocation({ text: '' });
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
      <KeyboardAvoidingView behavior={keyboardBehavior} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader
            subtitle="Share the route, seats, and a few quick notes so people can reach out with confidence."
            title="Post a ride"
          />

          <View style={styles.form}>
            <LocationSearchField
              icon="location-outline"
              iconAccessibilityLabel="Open Google Maps for from location"
              helperText="Pick a city, landmark, or press the location button."
              label="From location"
              onChange={setFromLocation}
              onIconPress={() => void openGoogleMapsSearch(fromLocation.text)}
              placeholder="Where are you leaving from?"
              value={fromLocation}
            />
            <LocationSearchField
              icon="flag-outline"
              iconAccessibilityLabel="Open Google Maps for to location"
              helperText="Type a famous place, area, or city in Pakistan."
              label="To location"
              onChange={setToLocation}
              onIconPress={() => void openGoogleMapsSearch(toLocation.text)}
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
