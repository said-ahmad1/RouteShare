import { beforeEach, describe, expect, it, vi } from 'vitest';

import { conversationsRepository } from './conversations.repository';
import { conversationsService } from './conversations.service';
import { emitConversationEvent } from '../../realtime/bridge';

vi.mock('../../realtime/bridge', () => ({
  emitConversationEvent: vi.fn(),
  emitToUser: vi.fn(),
}));

vi.mock('./conversations.repository', () => ({
  conversationsRepository: {
    listForUser: vi.fn(),
    findForUser: vi.fn(),
    findExisting: vi.fn(),
    create: vi.fn(),
    listMessages: vi.fn(),
    lastMessage: vi.fn(),
    unreadCount: vi.fn(),
    createMessage: vi.fn(),
    markRead: vi.fn(),
    isBlocked: vi.fn(),
    blockUser: vi.fn(),
    unblockUser: vi.fn(),
    createReport: vi.fn(),
  },
}));

describe('conversationsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('marks unread messages as read when a user joins a conversation', async () => {
    vi.mocked(conversationsRepository.findForUser).mockResolvedValue({
      participants: [{ userId: { _id: 'user-1' }, lastReadAt: null }],
    } as any);
    vi.mocked(conversationsRepository.unreadCount).mockResolvedValue(2);
    vi.mocked(conversationsRepository.markRead).mockResolvedValue({ id: 'message-1' } as any);

    await conversationsService.markReadOnJoin('conversation-1', 'user-1');

    expect(conversationsRepository.unreadCount).toHaveBeenCalledWith('conversation-1', 'user-1', null);
    expect(conversationsRepository.markRead).toHaveBeenCalledWith('conversation-1', 'user-1', undefined);
    expect(emitConversationEvent).toHaveBeenCalled();
  });
});
