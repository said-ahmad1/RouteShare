import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import type { RidePost } from '../types';
import { formatPrice, formatRelativeTime, formatRideDateTime } from '../utils/format';
import { Avatar } from './Avatar';
import { ActionButton } from './ActionButton';
import { palette, radius, shadows, spacing, typography } from '../constants/theme';

type RideCardProps = {
  ride: RidePost;
  onPress?: () => void;
  onMessagePress?: () => void;
  showMessageButton?: boolean;
  style?: StyleProp<ViewStyle>;
};

export const RideCard = ({
  ride,
  onPress,
  onMessagePress,
  showMessageButton = true,
  style,
}: RideCardProps) => (
  <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.cardPressed, style]}>
    <View style={styles.authorRow}>
      <View style={styles.authorMeta}>
        <Avatar name={ride.author.fullName} size={46} uri={ride.author.photoUri} />
        <View style={styles.authorText}>
          <Text style={styles.authorName}>{ride.author.fullName}</Text>
          <Text style={styles.postedTime}>{formatRelativeTime(ride.postedAt)}</Text>
        </View>
      </View>
      <View style={styles.priceChip}>
        <MaterialCommunityIcons color={palette.accent} name="cash-multiple" size={16} />
        <Text style={styles.priceText}>{formatPrice(ride.price)}</Text>
      </View>
    </View>

    <View style={styles.routeBlock}>
      <View style={styles.locationPill}>
        <Ionicons color={palette.primary} name="location-outline" size={16} />
        <Text style={styles.locationText}>{ride.fromLocation}</Text>
      </View>
      <Feather color={palette.textMuted} name="arrow-right" size={18} />
      <View style={styles.locationPill}>
        <Ionicons color={palette.primary} name="flag-outline" size={16} />
        <Text style={styles.locationText}>{ride.toLocation}</Text>
      </View>
    </View>

    <View style={styles.metaGrid}>
      <View style={styles.metaItem}>
        <Ionicons color={palette.primary} name="calendar-outline" size={18} />
        <Text style={styles.metaText}>{formatRideDateTime(ride.departureAt)}</Text>
      </View>
      <View style={styles.metaItem}>
        <MaterialCommunityIcons color={palette.primary} name="seat-passenger" size={18} />
        <Text style={styles.metaText}>{ride.seatsAvailable} seats</Text>
      </View>
      <View style={styles.metaItem}>
        <MaterialCommunityIcons
          color={ride.hasBootSpace ? palette.primary : palette.textMuted}
          name="bag-suitcase-outline"
          size={18}
        />
        <Text style={styles.metaText}>{ride.hasBootSpace ? 'Boot space yes' : 'Boot space no'}</Text>
      </View>
    </View>

    {ride.notes ? <Text style={styles.notes}>{ride.notes}</Text> : null}

    {showMessageButton && onMessagePress ? (
      <ActionButton
        compact
        icon="chatbubble-ellipses-outline"
        onPress={onMessagePress}
        style={styles.messageButton}
        title="Message"
        variant="secondary"
      />
    ) : null}
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    ...shadows.card,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    gap: spacing.lg,
    marginBottom: spacing.lg,
    padding: spacing.xl,
  },
  cardPressed: {
    opacity: 0.95,
  },
  authorRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  authorMeta: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: spacing.md,
  },
  authorText: {
    flex: 1,
    gap: spacing.xs,
  },
  authorName: {
    color: palette.text,
    fontSize: typography.subheading,
    fontWeight: '800',
  },
  postedTime: {
    color: palette.textMuted,
    fontSize: typography.caption,
  },
  priceChip: {
    alignItems: 'center',
    backgroundColor: '#FFF8EA',
    borderRadius: radius.pill,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  priceText: {
    color: '#9A6A00',
    fontSize: typography.caption,
    fontWeight: '700',
  },
  routeBlock: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  locationPill: {
    alignItems: 'center',
    backgroundColor: palette.surfaceAlt,
    borderRadius: radius.pill,
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  locationText: {
    color: palette.text,
    flex: 1,
    fontSize: typography.body,
    fontWeight: '700',
  },
  metaGrid: {
    gap: spacing.sm,
  },
  metaItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  metaText: {
    color: palette.textMuted,
    fontSize: typography.body,
    lineHeight: 22,
  },
  notes: {
    color: palette.text,
    fontSize: typography.body,
    lineHeight: 22,
  },
  messageButton: {
    alignSelf: 'flex-start',
    minWidth: 130,
  },
});
