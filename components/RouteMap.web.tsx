import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { palette, radius, spacing, typography } from '../constants/theme';
import type { RidePost } from '../types';

type RouteMapProps = {
  ride: RidePost;
};

const hasCoordinates = (ride: RidePost) =>
  typeof ride.originLatitude === 'number' &&
  typeof ride.originLongitude === 'number' &&
  typeof ride.destinationLatitude === 'number' &&
  typeof ride.destinationLongitude === 'number';

export const RouteMap = ({ ride }: RouteMapProps) => {
  const coordsAvailable = hasCoordinates(ride);
  const routeLabel = `${ride.originAddress ?? ride.fromLocation} to ${ride.destinationAddress ?? ride.toLocation}`;

  return (
    <View style={styles.mapShell}>
      <View style={styles.mapFallback}>
        <Ionicons color={palette.primary} name="map-outline" size={32} />
        <Text style={styles.mapFallbackTitle}>Route map preview</Text>
        <Text style={styles.mapFallbackText}>{routeLabel}</Text>
        <Text style={styles.mapFallbackNote}>
          {coordsAvailable
            ? 'Open the ride on a phone to see the live route map.'
            : 'Route coordinates are not available yet for this ride.'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  mapShell: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  mapFallback: {
    alignItems: 'center',
    gap: spacing.sm,
    height: 240,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  mapFallbackTitle: {
    color: palette.text,
    fontSize: typography.subheading,
    fontWeight: '800',
  },
  mapFallbackText: {
    color: palette.textMuted,
    fontSize: typography.body,
    textAlign: 'center',
  },
  mapFallbackNote: {
    color: palette.textMuted,
    fontSize: typography.caption,
    textAlign: 'center',
  },
});
