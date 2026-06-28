import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { palette, radius, spacing, typography } from '../constants/theme';
import type { ConversationSummary } from '../types';
import { formatMessageTime } from '../utils/format';
import { Avatar } from './Avatar';

type ConversationRowProps = {
  conversation: ConversationSummary;
  onPress: () => void;
};

const previewText = (conversation: ConversationSummary) => {
  const message = conversation.lastMessage;
  if (!message) {
    return 'No messages yet';
  }

  if (message.text) {
    return message.text;
  }

  return message.attachments?.length ? 'Attachment' : 'Message';
};

export const ConversationRow = ({ conversation, onPress }: ConversationRowProps) => (
  <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
    <Avatar
      name={conversation.participant.fullName}
      size={52}
      uri={conversation.participant.photoUri}
    />
    <View style={styles.content}>
      <View style={styles.titleRow}>
        <Text numberOfLines={1} style={styles.name}>
          {conversation.participant.fullName}
        </Text>
        <Text style={styles.time}>
          {conversation.lastMessage ? formatMessageTime(conversation.lastMessage.sentAt) : ''}
        </Text>
      </View>
      <View style={styles.previewRow}>
        <Text numberOfLines={1} style={styles.preview}>
          {previewText(conversation)}
        </Text>
        {conversation.unreadCount ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
            </Text>
          </View>
        ) : (
          <Ionicons color={palette.textMuted} name="checkmark-done" size={16} />
        )}
      </View>
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
    padding: spacing.lg,
  },
  pressed: {
    opacity: 0.86,
  },
  content: {
    flex: 1,
    gap: spacing.xs,
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  name: {
    color: palette.text,
    flex: 1,
    fontSize: typography.subheading,
    fontWeight: '800',
  },
  time: {
    color: palette.textMuted,
    fontSize: typography.caption,
  },
  previewRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  preview: {
    color: palette.textMuted,
    flex: 1,
    fontSize: typography.body,
  },
  badge: {
    alignItems: 'center',
    backgroundColor: palette.primary,
    borderRadius: radius.pill,
    minWidth: 24,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  badgeText: {
    color: palette.surface,
    fontSize: typography.micro,
    fontWeight: '800',
  },
});
