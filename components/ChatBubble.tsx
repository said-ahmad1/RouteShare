import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { palette, radius, spacing } from '../constants/theme';
import type { ChatMessage } from '../types';
import { formatMessageTime } from '../utils/format';

type ChatBubbleProps = {
  message: ChatMessage;
  isMine: boolean;
};

export const ChatBubble = ({ message, isMine }: ChatBubbleProps) => (
  <View style={[styles.wrapper, isMine ? styles.mineWrapper : styles.otherWrapper]}>
    <View style={[styles.bubble, isMine ? styles.mineBubble : styles.otherBubble]}>
      {message.text ? <Text style={styles.text}>{message.text}</Text> : null}
      {message.attachments?.length ? (
        <View style={styles.attachmentList}>
          {message.attachments.map((attachment) => {
            const isImage = attachment.mimeType.startsWith('image/');

            return (
              <View key={attachment.id} style={styles.attachmentCard}>
                {isImage ? (
                  <Image source={{ uri: attachment.url }} style={styles.attachmentImage} />
                ) : null}
                <Text numberOfLines={1} style={styles.attachmentName}>
                  {attachment.name}
                </Text>
              </View>
            );
          })}
        </View>
      ) : null}
      <View style={styles.footer}>
        <Text style={styles.time}>{formatMessageTime(message.sentAt)}</Text>
        {isMine ? (
          <Text style={styles.readReceipt}>
            {message.status === 'read' ? 'Seen' : message.status === 'delivered' ? 'Delivered' : 'Sent'}
          </Text>
        ) : null}
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.md,
  },
  mineWrapper: {
    alignItems: 'flex-end',
  },
  otherWrapper: {
    alignItems: 'flex-start',
  },
  bubble: {
    borderRadius: radius.md,
    maxWidth: '82%',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  mineBubble: {
    backgroundColor: palette.chatMine,
    borderBottomRightRadius: 6,
  },
  otherBubble: {
    backgroundColor: palette.chatOther,
    borderBottomLeftRadius: 6,
  },
  text: {
    color: palette.text,
    fontSize: 15,
    lineHeight: 22,
  },
  attachmentList: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  attachmentCard: {
    backgroundColor: palette.surfaceAlt,
    borderRadius: radius.sm,
    gap: spacing.xs,
    overflow: 'hidden',
    paddingBottom: spacing.sm,
  },
  attachmentImage: {
    height: 160,
    width: '100%',
  },
  attachmentName: {
    color: palette.text,
    fontSize: 13,
    paddingHorizontal: spacing.sm,
  },
  footer: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  time: {
    color: palette.textMuted,
    fontSize: 11,
  },
  readReceipt: {
    color: palette.primaryDark,
    fontSize: 11,
    fontWeight: '700',
  },
});
