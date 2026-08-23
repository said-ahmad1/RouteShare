import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { ActionButton } from '../../components/ActionButton';
import { Avatar } from '../../components/Avatar';
import { ChatBubble } from '../../components/ChatBubble';
import { FormInput } from '../../components/FormInput';
import { ScreenContainer } from '../../components/ScreenContainer';
import { palette, radius, spacing, typography } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import { realtimeService } from '../../services/realtime';
import type { ChatMessage, MessageAttachment } from '../../types';
import type { RootStackParamList } from '../../navigation/types';

type ChatScreenProps = NativeStackScreenProps<RootStackParamList, 'Chat'>;

const buildAttachment = (asset: ImagePicker.ImagePickerAsset): MessageAttachment => ({
  id: `${asset.assetId ?? asset.uri}-${Date.now()}`,
  url: asset.uri,
  name: asset.fileName ?? asset.assetId ?? 'attachment',
  mimeType: asset.mimeType ?? 'image/jpeg',
  size: asset.fileSize ?? undefined,
});

const keyboardBehavior = Platform.OS === 'ios' ? 'padding' : 'height';

export const ChatScreen = ({ navigation, route }: ChatScreenProps) => {
  const {
    currentUser,
    conversations,
    getConversation,
    startConversation,
    sendMessage,
    blockUser,
    unblockUser,
    reportUser,
    typingUsers,
  } = useApp();
  const [input, setInput] = useState('');
  const [pendingAttachments, setPendingAttachments] = useState<MessageAttachment[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [isModerationVisible, setIsModerationVisible] = useState(false);
  const [blockReason, setBlockReason] = useState('Blocked from chat');
  const [reportReason, setReportReason] = useState('Harassment');
  const [reportDetails, setReportDetails] = useState('');
  const [activeConversationId, setActiveConversationId] = useState(route.params.conversationId);
  const [isConversationStarting, setIsConversationStarting] = useState(!route.params.conversationId);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const { participantId, participantName, participantPhotoUri, conversationId, rideId, bookingId } = route.params;
  const conversationKey = activeConversationId ?? conversationId ?? participantId;
  const messages = conversations[conversationKey] ?? conversations[participantId] ?? [];
  const typingName = typingUsers[conversationKey];

  useEffect(() => {
    let isMounted = true;
    setActiveConversationId(conversationId);

    if (conversationId) {
      setIsConversationStarting(false);
      return () => {
        isMounted = false;
      };
    }

    setIsConversationStarting(true);

    void (async () => {
      try {
        const nextConversationId = await startConversation({
          participantId,
          rideId: rideId ?? null,
          bookingId: bookingId ?? null,
          type: rideId || bookingId ? 'RIDE' : 'DIRECT',
        });

        if (isMounted) {
          setActiveConversationId(nextConversationId);
        }
      } catch (error) {
        if (isMounted) {
          Alert.alert(
            'Unable to open chat',
            error instanceof Error ? error.message : 'Please try again.'
          );
        }
      } finally {
        if (isMounted) {
          setIsConversationStarting(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [bookingId, conversationId, participantId, rideId, startConversation]);

  useEffect(() => {
    if (!activeConversationId) {
      return;
    }

    realtimeService.joinConversation(activeConversationId);
    void getConversation(participantId, activeConversationId);

    return () => {
      realtimeService.leaveConversation(activeConversationId);
    };
  }, [activeConversationId, getConversation, participantId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
    }, 80);

    return () => clearTimeout(timer);
  }, [messages.length]);

  useEffect(() => {
    if (!activeConversationId) {
      return;
    }

    if (!input.trim()) {
      realtimeService.setTyping(activeConversationId, false);
      return;
    }

    realtimeService.setTyping(activeConversationId, true);
    const timer = setTimeout(() => {
      realtimeService.setTyping(activeConversationId, false);
    }, 1000);

    return () => {
      clearTimeout(timer);
      realtimeService.setTyping(activeConversationId, false);
    };
  }, [activeConversationId, input]);

  const removeAttachment = (attachmentId: string) => {
    setPendingAttachments((currentAttachments) =>
      currentAttachments.filter((attachment) => attachment.id !== attachmentId)
    );
  };

  const handlePickAttachment = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Photo access needed', 'Please allow photo library access to add an attachment.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: false,
      quality: 0.85,
    });

    if (result.canceled) {
      return;
    }

    const nextAttachment = buildAttachment(result.assets[0]);
    setPendingAttachments((currentAttachments) => [...currentAttachments, nextAttachment]);
  };

  const handleSend = async () => {
    if (!input.trim() && !pendingAttachments.length) {
      return;
    }

    if (!activeConversationId) {
      Alert.alert('Conversation not ready yet', 'Please wait a moment and try again.');
      return;
    }

    try {
      setIsSending(true);
      await sendMessage(participantId, participantName, input.trim(), pendingAttachments, activeConversationId);
      setInput('');
      setPendingAttachments([]);
      realtimeService.setTyping(activeConversationId, false);
    } finally {
      setIsSending(false);
    }
  };

  const handleBlock = async () => {
    try {
      await blockUser(participantId, blockReason.trim() || undefined, activeConversationId);
      setIsModerationVisible(false);
      Alert.alert('User blocked', `${participantName} has been blocked.`);
    } catch (error) {
      Alert.alert('Unable to block user', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  const handleUnblock = async () => {
    try {
      const wasUnblocked = await unblockUser(participantId, activeConversationId);
      setIsModerationVisible(false);
      Alert.alert(
        wasUnblocked ? 'User unblocked' : 'No active block',
        wasUnblocked
          ? `${participantName} can message with you again.`
          : `You had not blocked ${participantName} from this conversation.`
      );
    } catch (error) {
      Alert.alert('Unable to unblock user', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  const handleReport = async () => {
    try {
      await reportUser(
        participantId,
        reportReason.trim(),
        reportDetails.trim() || undefined,
        activeConversationId,
        rideId ?? null
      );
      setIsModerationVisible(false);
      Alert.alert('Report submitted', `${participantName} will be reviewed by the team.`);
    } catch (error) {
      Alert.alert('Unable to report user', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  const typingText = useMemo(() => {
    if (!typingName || typingName === currentUser?.fullName) {
      return '';
    }

    return `${typingName} is typing...`;
  }, [currentUser?.fullName, typingName]);

  return (
    <ScreenContainer style={styles.container}>
      <KeyboardAvoidingView behavior={keyboardBehavior} style={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons color={palette.text} name="chevron-back" size={22} />
          </Pressable>
          <Avatar name={participantName} size={44} uri={participantPhotoUri} />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{participantName}</Text>
            <Text style={styles.headerSubtitle}>Usually replies within a few minutes</Text>
          </View>
          <Pressable onPress={() => setIsModerationVisible(true)} style={styles.menuButton}>
            <Ionicons color={palette.text} name="ellipsis-vertical" size={18} />
          </Pressable>
        </View>

        <FlatList
          contentContainerStyle={styles.chatList}
          data={messages}
          keyExtractor={(item) => item.id}
          ref={listRef}
          renderItem={({ item }) => <ChatBubble isMine={item.senderId === currentUser?.id} message={item} />}
          showsVerticalScrollIndicator={false}
        />

        {typingText ? <Text style={styles.typingText}>{typingText}</Text> : null}

        {pendingAttachments.length ? (
          <View style={styles.attachmentsPreview}>
            {pendingAttachments.map((attachment) => (
              <Pressable
                key={attachment.id}
                onPress={() => removeAttachment(attachment.id)}
                style={styles.attachmentChip}>
                <Ionicons color={palette.primaryDark} name="image-outline" size={16} />
                <Text numberOfLines={1} style={styles.attachmentLabel}>
                  {attachment.name}
                </Text>
                <Ionicons color={palette.textMuted} name="close-circle-outline" size={16} />
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={styles.composer}>
          <Pressable onPress={handlePickAttachment} style={styles.attachButton}>
            <Ionicons color={palette.primaryDark} name="attach-outline" size={20} />
          </Pressable>
          <TextInput
            multiline
            onChangeText={setInput}
            placeholder="Type a message"
            placeholderTextColor={palette.textMuted}
            editable={Boolean(activeConversationId) && !isConversationStarting}
            style={styles.input}
            value={input}
          />
          <Pressable disabled={isSending || !activeConversationId || isConversationStarting} onPress={handleSend} style={styles.sendButton}>
            <Ionicons color={palette.surface} name="send" size={18} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <Modal
        animationType="fade"
        onRequestClose={() => setIsModerationVisible(false)}
        transparent
        visible={isModerationVisible}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={keyboardBehavior} style={styles.modalKeyboardWrap}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Conversation actions</Text>
              <FormInput
                icon="ban-outline"
                label="Block reason"
                onChangeText={setBlockReason}
                placeholder="Reason for blocking"
                value={blockReason}
              />
              <FormInput
                icon="flag-outline"
                label="Report reason"
                onChangeText={setReportReason}
                placeholder="Reason for reporting"
                value={reportReason}
              />
              <FormInput
                icon="document-text-outline"
                label="Report details"
                multiline
                onChangeText={setReportDetails}
                placeholder="Optional details"
                value={reportDetails}
              />
              <ActionButton icon="ban-outline" onPress={handleBlock} title="Block user" variant="danger" />
              <ActionButton icon="lock-open-outline" onPress={handleUnblock} title="Unblock user" variant="secondary" />
              <ActionButton icon="flag-outline" onPress={handleReport} title="Report user" variant="secondary" />
              <ActionButton
                icon="close-outline"
                onPress={() => setIsModerationVisible(false)}
                title="Cancel"
                variant="ghost"
              />
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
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
  menuButton: {
    alignItems: 'center',
    backgroundColor: palette.surfaceAlt,
    borderRadius: radius.pill,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  chatList: {
    paddingBottom: spacing.md,
  },
  typingText: {
    color: palette.primaryDark,
    fontSize: typography.caption,
    fontWeight: '700',
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  attachmentsPreview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  attachmentChip: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    maxWidth: '100%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  attachmentLabel: {
    color: palette.text,
    flex: 1,
    fontSize: typography.caption,
    maxWidth: 160,
  },
  composer: {
    alignItems: 'flex-end',
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xl,
    padding: spacing.sm,
  },
  attachButton: {
    alignItems: 'center',
    backgroundColor: palette.primarySoft,
    borderRadius: radius.pill,
    height: 44,
    justifyContent: 'center',
    width: 44,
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
  modalOverlay: {
    alignItems: 'center',
    backgroundColor: palette.overlay,
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  modalKeyboardWrap: {
    flex: 1,
    justifyContent: 'center',
    width: '100%',
  },
  modalCard: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    gap: spacing.lg,
    padding: spacing.xl,
    width: '100%',
  },
  modalTitle: {
    color: palette.text,
    fontSize: typography.heading,
    fontWeight: '800',
  },
});
