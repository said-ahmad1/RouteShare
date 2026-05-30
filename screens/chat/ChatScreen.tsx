import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Avatar } from '../../components/Avatar';
import { ChatBubble } from '../../components/ChatBubble';
import { ScreenContainer } from '../../components/ScreenContainer';
import { palette, radius, spacing, typography } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import type { ChatMessage } from '../../types';
import type { RootStackParamList } from '../../navigation/types';

type ChatScreenProps = NativeStackScreenProps<RootStackParamList, 'Chat'>;

export const ChatScreen = ({ navigation, route }: ChatScreenProps) => {
  const { currentUser, conversations, getConversation, sendMessage } = useApp();
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const { participantId, participantName, participantPhotoUri } = route.params;
  const messages = conversations[participantId] ?? [];

  useEffect(() => {
    void getConversation(participantId);
  }, [getConversation, participantId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
    }, 80);

    return () => clearTimeout(timer);
  }, [messages.length]);

  const handleSend = async () => {
    if (!input.trim()) {
      return;
    }

    try {
      setIsSending(true);
      await sendMessage(participantId, participantName, input.trim());
      setInput('');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <ScreenContainer style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons color={palette.text} name="chevron-back" size={22} />
          </Pressable>
          <Avatar name={participantName} size={44} uri={participantPhotoUri} />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{participantName}</Text>
            <Text style={styles.headerSubtitle}>Usually replies within a few minutes</Text>
          </View>
        </View>

        <FlatList
          contentContainerStyle={styles.chatList}
          data={messages}
          keyExtractor={(item) => item.id}
          ref={listRef}
          renderItem={({ item }) => <ChatBubble isMine={item.senderId === currentUser?.id} message={item} />}
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.composer}>
          <TextInput
            multiline
            onChangeText={setInput}
            placeholder="Type a message"
            placeholderTextColor={palette.textMuted}
            style={styles.input}
            value={input}
          />
          <Pressable disabled={isSending} onPress={handleSend} style={styles.sendButton}>
            <Ionicons color={palette.surface} name="send" size={18} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.md,
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: palette.surfaceAlt,
    borderRadius: radius.pill,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  headerText: {
    flex: 1,
    gap: spacing.xs,
  },
  headerTitle: {
    color: palette.text,
    fontSize: typography.subheading,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: palette.textMuted,
    fontSize: typography.caption,
  },
  chatList: {
    paddingBottom: spacing.md,
  },
  composer: {
    alignItems: 'flex-end',
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
    padding: spacing.sm,
  },
  input: {
    color: palette.text,
    flex: 1,
    maxHeight: 120,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  sendButton: {
    alignItems: 'center',
    backgroundColor: palette.primary,
    borderRadius: radius.pill,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
});
