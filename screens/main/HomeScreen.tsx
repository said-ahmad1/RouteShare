import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { EmptyState } from '../../components/EmptyState';
import { RideCard } from '../../components/RideCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { palette, radius, spacing, typography } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import type { RidePost } from '../../types';
import type { RootStackParamList } from '../../navigation/types';
import type { NavigationProp } from '@react-navigation/native';

export const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { currentUser, feed, refreshFeed, loadMoreFeed, hasMoreFeed, unreadConversations } = useApp();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      await refreshFeed();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleLoadMore = async () => {
    if (!hasMoreFeed || isLoadingMore) {
      return;
    }

    try {
      setIsLoadingMore(true);
      await loadMoreFeed();
    } finally {
      setIsLoadingMore(false);
    }
  };

  const openChat = (ride: RidePost) => {
    navigation.navigate('Chat', {
      participantId: ride.author.id,
      participantName: ride.author.fullName,
      participantPhotoUri: ride.author.photoUri,
      rideId: ride.id,
    });
  };

  const openRideDetails = (ride: RidePost) => {
    navigation.navigate('RideDetails', { rideId: ride.id, ride });
  };

  return (
    <ScreenContainer>
      <FlatList
        contentContainerStyle={styles.listContent}
        data={feed}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <EmptyState
            description="New rides will appear here as people post them."
            icon="trail-sign-outline"
            title="No rides yet"
          />
        }
        ListFooterComponent={
          isLoadingMore ? <ActivityIndicator color={palette.primary} style={styles.footerLoader} /> : null
        }
        ListHeaderComponent={
          <>
            <View style={styles.headerRow}>
              <View style={styles.headerText}>
                <ScreenHeader
                  subtitle="Browse fresh ride posts, message people instantly, and keep your commute flexible."
                  title={`Hi${currentUser ? `, ${currentUser.fullName.split(' ')[0]}` : ''}`}
                />
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open inbox"
                onPress={() => navigation.navigate('Inbox')}
                style={({ pressed }) => [styles.inboxButton, pressed && styles.inboxButtonPressed]}>
                <Ionicons color={palette.text} name="chatbubbles-outline" size={22} />
                {unreadConversations ? (
                  <View style={styles.inboxBadge}>
                    <Text style={styles.inboxBadgeText}>
                      {unreadConversations > 9 ? '9+' : unreadConversations}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            </View>
            <View style={styles.heroCard}>
              <View style={styles.heroIcon}>
                <Ionicons color={palette.surface} name="car-sport-outline" size={22} />
              </View>
              <View style={styles.heroText}>
                <Text style={styles.heroTitle}>Today&apos;s feed is ready</Text>
                <Text style={styles.heroSubtitle}>
                  Pull down to refresh or keep scrolling to load more ride posts.
                </Text>
              </View>
            </View>
          </>
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.35}
        refreshControl={
          <RefreshControl onRefresh={handleRefresh} refreshing={isRefreshing} tintColor={palette.primary} />
        }
        renderItem={({ item }) => (
          <RideCard onMessagePress={() => openChat(item)} onPress={() => openRideDetails(item)} ride={item} />
        )}
        showsVerticalScrollIndicator={false}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: 140,
    paddingTop: spacing.md,
  },
  headerRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  inboxButton: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: 18,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    marginTop: spacing.md,
    flexShrink: 0,
    width: 44,
  },
  inboxButtonPressed: {
    opacity: 0.86,
  },
  inboxBadge: {
    alignItems: 'center',
    backgroundColor: palette.primary,
    borderRadius: 999,
    height: 18,
    justifyContent: 'center',
    minWidth: 18,
    position: 'absolute',
    right: -5,
    top: -5,
    paddingHorizontal: 4,
  },
  inboxBadgeText: {
    color: palette.surface,
    fontSize: 10,
    fontWeight: '800',
  },
  heroCard: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.xl,
    padding: spacing.xl,
  },
  heroIcon: {
    alignItems: 'center',
    backgroundColor: palette.primary,
    borderRadius: radius.md,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  heroText: {
    flex: 1,
    gap: spacing.xs,
  },
  heroTitle: {
    color: palette.text,
    fontSize: typography.subheading,
    fontWeight: '800',
  },
  heroSubtitle: {
    color: palette.textMuted,
    fontSize: typography.body,
    lineHeight: 21,
  },
  footerLoader: {
    marginTop: spacing.sm,
  },
});
