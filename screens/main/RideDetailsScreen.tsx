import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Linking from 'expo-linking';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ActionButton } from '../../components/ActionButton';
import { Avatar } from '../../components/Avatar';
import { EmptyState } from '../../components/EmptyState';
import { RouteMap } from '../../components/RouteMap';
import { ScreenContainer } from '../../components/ScreenContainer';
import { palette, radius, spacing, typography } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import type { RidePost } from '../../types';
import { formatDistance, formatEta, formatPrice, formatRideDateTime } from '../../utils/format';
import type { RootStackParamList } from '../../navigation/types';

type RideDetailsScreenProps = NativeStackScreenProps<RootStackParamList, 'RideDetails'>;

const buildNavigationUrl = (ride: RidePost) =>
  ride.navigationUrl ??
  `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    ride.originAddress ?? ride.fromLocation
  )}&destination=${encodeURIComponent(ride.destinationAddress ?? ride.toLocation)}`;

export const RideDetailsScreen = ({ navigation, route }: RideDetailsScreenProps) => {
  const { getRideById, currentUser, deleteRide } = useApp();
  const [ride, setRide] = useState<RidePost | null>(route.params.ride ?? null);
  const [isLoading, setIsLoading] = useState(!route.params.ride);
  const [isDeletingRide, setIsDeletingRide] = useState(false);

  useEffect(() => {
    if (route.params.ride) {
      setRide(route.params.ride);
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    void (async () => {
      try {
        setIsLoading(true);
        const nextRide = await getRideById(route.params.rideId);
        if (isMounted) {
          setRide(nextRide);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [getRideById, route.params.ride, route.params.rideId]);

  const openChat = () => {
    if (!ride) {
      return;
    }

    navigation.navigate('Chat', {
      participantId: ride.author.id,
      participantName: ride.author.fullName,
      participantPhotoUri: ride.author.photoUri,
      rideId: ride.id,
    });
  };

  const openNavigation = async () => {
    if (!ride) {
      return;
    }

    try {
      await Linking.openURL(buildNavigationUrl(ride));
    } catch (error) {
      Alert.alert('Unable to open navigation', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  const handleDeleteRide = () => {
    if (!ride) {
      return;
    }

    if (currentUser?.id !== ride.author.id) {
      return;
    }

    Alert.alert('Delete post', 'This will remove the ride from the feed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              setIsDeletingRide(true);
              await deleteRide(ride.id);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Unable to delete post', error instanceof Error ? error.message : 'Please try again.');
            } finally {
              setIsDeletingRide(false);
            }
          })();
        },
      },
    ]);
  };

  if (isLoading) {
    return (
      <ScreenContainer>
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={palette.primary} />
        </View>
      </ScreenContainer>
    );
  }

  if (!ride) {
    return (
      <ScreenContainer>
        <EmptyState
          description="This ride is no longer available or could not be loaded."
          icon="map-outline"
          title="Ride not found"
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons color={palette.text} name="chevron-back" size={20} />
          </Pressable>
          <Text style={styles.kicker}>Ride details</Text>
          <Text style={styles.title}>
            {ride.fromLocation} to {ride.toLocation}
          </Text>
          <Text style={styles.subtitle}>{ride.notes ?? 'Trip details and live route preview.'}</Text>
        </View>

        <RouteMap ride={ride} />

        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Distance</Text>
            <Text style={styles.summaryValue}>{formatDistance(ride.distanceMeters)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>ETA</Text>
            <Text style={styles.summaryValue}>{formatEta(ride.etaSeconds)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Departure</Text>
            <Text style={styles.summaryValue}>{formatRideDateTime(ride.departureAt)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Price</Text>
            <Text style={styles.summaryValue}>{formatPrice(ride.price)}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Driver</Text>
          <View style={styles.driverRow}>
            <Avatar name={ride.author.fullName} size={52} uri={ride.author.photoUri} />
            <View style={styles.driverText}>
              <Text style={styles.driverName}>{ride.author.fullName}</Text>
              <Text style={styles.driverMeta}>{ride.originAddress ?? ride.fromLocation}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Route</Text>
          <View style={styles.routeCard}>
            <View style={styles.routeRow}>
              <Ionicons color={palette.primary} name="location-outline" size={18} />
              <View style={styles.routeTextBlock}>
                <Text style={styles.routeLabel}>Starting point</Text>
                <Text style={styles.routeValue}>{ride.originAddress ?? ride.fromLocation}</Text>
              </View>
            </View>
            <View style={styles.routeRow}>
              <Ionicons color={palette.primary} name="flag-outline" size={18} />
              <View style={styles.routeTextBlock}>
                <Text style={styles.routeLabel}>Destination</Text>
                <Text style={styles.routeValue}>{ride.destinationAddress ?? ride.toLocation}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trip notes</Text>
          <View style={styles.noteCard}>
            <Text style={styles.noteText}>
              Seats: {ride.seatsAvailable}
              {'\n'}
              Boot space: {ride.hasBootSpace ? 'Yes' : 'No'}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <ActionButton icon="navigate-outline" onPress={openNavigation} title="Open navigation" />
          {currentUser?.id === ride.author.id ? (
            <ActionButton
              icon="trash-outline"
              loading={isDeletingRide}
              onPress={handleDeleteRide}
              title="Delete post"
              variant="danger"
            />
          ) : (
            <ActionButton
              icon="chatbubble-ellipses-outline"
              onPress={openChat}
              title="Message driver"
              variant="ghost"
            />
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 140,
    paddingTop: spacing.md,
    gap: spacing.xl,
  },
  loadingWrap: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  header: {
    gap: spacing.sm,
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: 18,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    marginBottom: spacing.xs,
    width: 40,
  },
  kicker: {
    color: palette.primary,
    fontSize: typography.caption,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  title: {
    color: palette.text,
    fontSize: typography.title,
    fontWeight: '900',
    lineHeight: 32,
  },
  subtitle: {
    color: palette.textMuted,
    fontSize: typography.body,
    lineHeight: 22,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  summaryItem: {
    backgroundColor: palette.surface,
    borderRadius: radius.md,
    flexBasis: '48%',
    gap: spacing.xs,
    padding: spacing.lg,
  },
  summaryLabel: {
    color: palette.textMuted,
    fontSize: typography.caption,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  summaryValue: {
    color: palette.text,
    fontSize: typography.subheading,
    fontWeight: '800',
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    color: palette.text,
    fontSize: typography.heading,
    fontWeight: '800',
  },
  driverRow: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
  },
  driverText: {
    flex: 1,
    gap: spacing.xs,
  },
  driverName: {
    color: palette.text,
    fontSize: typography.subheading,
    fontWeight: '800',
  },
  driverMeta: {
    color: palette.textMuted,
    fontSize: typography.caption,
  },
  routeCard: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    gap: spacing.md,
    padding: spacing.lg,
  },
  routeRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.md,
  },
  routeTextBlock: {
    flex: 1,
    gap: spacing.xs,
  },
  routeLabel: {
    color: palette.textMuted,
    fontSize: typography.caption,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  routeValue: {
    color: palette.text,
    fontSize: typography.body,
    lineHeight: 22,
  },
  noteCard: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  noteText: {
    color: palette.text,
    fontSize: typography.body,
    lineHeight: 22,
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
});
