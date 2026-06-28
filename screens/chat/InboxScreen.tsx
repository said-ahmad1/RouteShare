import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { ConversationRow } from '../../components/ConversationRow';
import { EmptyState } from '../../components/EmptyState';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ScreenHeader } from '../../components/ScreenHeader';
import { palette, spacing } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import type { RootStackParamList } from '../../navigation/types';

type InboxScreenProps = NativeStackScreenProps<RootStackParamList, 'Inbox'>;

export const InboxScreen = ({ navigation }: InboxScreenProps) => {
  const { conversationList, loadConversations } = useApp();
  const [isRefreshing, setIsRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void loadConversations();
    }, [loadConversations])
  );

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      await loadConversations();
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <ScreenContainer>
      <FlatList
        contentContainerStyle={styles.content}
        data={conversationList}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <EmptyState
            description="Messages from riders, drivers, and admin support will appear here."
            icon="chatbubbles-outline"
            title="No conversations yet"
          />
        }
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons color={palette.text} name="chevron-back" size={20} />
            </Pressable>
            <ScreenHeader
              subtitle="Live ride chats, support threads, unread counts, and last-message previews."
              title="Inbox"
            />
          </View>
        }
        refreshControl={
          <RefreshControl onRefresh={handleRefresh} refreshing={isRefreshing} tintColor={palette.primary} />
        }
        renderItem={({ item }) => (
          <ConversationRow
            conversation={item}
            onPress={() =>
              navigation.navigate('Chat', {
                participantId: item.participant.id,
                participantName: item.participant.fullName,
                participantPhotoUri: item.participant.photoUri,
                conversationId: item.id,
                rideId: item.rideId,
                bookingId: item.bookingId,
              })
            }
          />
        )}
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
  backButton: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: 18,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    marginBottom: spacing.sm,
    width: 40,
  },
});
