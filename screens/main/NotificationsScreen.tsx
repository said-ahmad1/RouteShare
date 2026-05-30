import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { ActionButton } from '../../components/ActionButton';
import { EmptyState } from '../../components/EmptyState';
import { NotificationRow } from '../../components/NotificationRow';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { spacing } from '../../constants/theme';
import { useApp } from '../../context/AppContext';

export const NotificationsScreen = () => {
  const { notifications, loadNotifications, markAllNotificationsRead, unreadNotifications } = useApp();
  const [isMarkingRead, setIsMarkingRead] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void loadNotifications();
    }, [loadNotifications])
  );

  const handleMarkAllRead = async () => {
    try {
      setIsMarkingRead(true);
      await markAllNotificationsRead();
    } finally {
      setIsMarkingRead(false);
    }
  };

  return (
    <ScreenContainer>
      <FlatList
        contentContainerStyle={styles.content}
        data={notifications}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <EmptyState
            description="New ride activity and chat updates will appear here."
            icon="notifications-off-outline"
            title="Nothing to see yet"
          />
        }
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <ScreenHeader
              subtitle="Messages, ride activity, and follow-ups all live in one place."
              title="Notifications"
            />
            {unreadNotifications ? (
              <ActionButton
                compact
                icon="checkmark-done-outline"
                loading={isMarkingRead}
                onPress={handleMarkAllRead}
                title="Mark all read"
                variant="ghost"
              />
            ) : null}
          </View>
        }
        renderItem={({ item }) => <NotificationRow notification={item} />}
        showsVerticalScrollIndicator={false}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 140,
    paddingTop: spacing.md,
  },
  headerBlock: {
    marginBottom: spacing.xl,
  },
});
