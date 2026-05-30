import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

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
      <Text style={styles.text}>{message.text}</Text>
      <Text style={styles.time}>{formatMessageTime(message.sentAt)}</Text>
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
  time: {
    alignSelf: 'flex-end',
    color: palette.textMuted,
    fontSize: 11,
    marginTop: spacing.sm,
  },
});
