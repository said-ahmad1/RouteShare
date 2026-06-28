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
        <View style={styles.mapHeader}>
          <Ionicons color={palette.primary} name="map-outline" size={32} />
          <View style={styles.mapHeaderText}>
            <Text style={styles.mapFallbackTitle}>Route preview</Text>
            <Text style={styles.mapFallbackText}>{routeLabel}</Text>
          </View>
        </View>

        <View style={styles.routeRail}>
          <View style={styles.routeStart} />
          <View style={styles.routeLine} />
          <View style={styles.routeEnd} />
        </View>

        <Text style={styles.mapFallbackNote}>
          {coordsAvailable
            ? 'Navigation is available below.'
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
  map: {
    height: 240,
    width: '100%',
  },
  mapFallback: {
    alignItems: 'center',
    height: 240,
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  mapHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    maxWidth: '100%',
  },
  mapHeaderText: {
    flex: 1,
    gap: spacing.xs,
  },
  routeRail: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  routeStart: {
    backgroundColor: palette.primary,
    borderRadius: 999,
    height: 10,
    width: 10,
  },
  routeLine: {
    backgroundColor: palette.border,
    flex: 1,
    height: 2,
  },
  routeEnd: {
    backgroundColor: palette.accent,
    borderRadius: 999,
    height: 10,
    width: 10,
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
