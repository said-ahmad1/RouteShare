import { BlockedUserModel } from '../../models/blockedUser.model';
import { ConversationModel } from '../../models/conversation.model';
import { MessageModel } from '../../models/message.model';
import { ReportModel } from '../../models/report.model';

const participantPopulate = {
  path: 'participants.userId',
  select: 'email fullName photoUri role status createdAt',
};

const conversationPopulate = [
  participantPopulate,
  {
    path: 'rideId',
    populate: {
      path: 'driverId',
      select: 'email fullName photoUri role status createdAt',
    },
  },
];

const messagePopulate = {
  path: 'senderId',
  select: 'email fullName photoUri role status createdAt',
};

export const conversationsRepository = {
  listForUser: async (userId: string) =>
    ConversationModel.find({
      participants: {
        $elemMatch: {
          userId,
          isArchived: false,
        },
      },
    })
      .populate(conversationPopulate as any)
      .sort({
        updatedAt: -1,
      }),

  findForUser: async (conversationId: string, userId: string) =>
    ConversationModel.findOne({
      _id: conversationId,
      'participants.userId': userId,
    }).populate(conversationPopulate as any),

  findExisting: async (threadKey: string) =>
    ConversationModel.findOne({
      threadKey,
    }).populate(conversationPopulate as any),

  create: async (data: Record<string, unknown>) =>
    ConversationModel.create(data).then((conversation) => conversation.populate(conversationPopulate as any)),

  listMessages: async (conversationId: string, cursor?: string, take = 50) =>
    MessageModel.find({
      conversationId,
      ...(cursor ? { createdAt: { $lt: new Date(cursor) } } : {}),
    })
      .populate(messagePopulate as any)
      .sort({
        createdAt: -1,
      })
      .limit(take),

  lastMessage: async (conversationId: string) =>
    MessageModel.findOne({
      conversationId,
    })
      .populate(messagePopulate as any)
      .sort({
        createdAt: -1,
      }),

  unreadCount: async (conversationId: string, userId: string, lastReadAt?: Date | null) =>
    MessageModel.countDocuments({
      conversationId,
      senderId: {
        $ne: userId,
      },
      ...(lastReadAt ? { createdAt: { $gt: lastReadAt } } : {}),
    }),

  createMessage: async (
    conversationId: string,
    senderId: string,
    data: { text?: string; attachments: unknown; receiverId?: string },
    recipientIds: string[]
  ) => {
    const message = await MessageModel.create({
      conversationId,
      senderId,
      receiverId: data.receiverId,
      text: data.text,
      attachments: data.attachments,
      status: recipientIds.length > 0 ? 'DELIVERED' : 'SENT',
      receipts: recipientIds.map((userId) => ({
        userId,
        deliveredAt: new Date(),
      })),
    });

    await ConversationModel.updateOne(
      {
        _id: conversationId,
      },
      {
        $set: {
          lastMessageAt: new Date(),
          updatedAt: new Date(),
        },
      }
    );

    return message.populate(messagePopulate as any);
  },

  markRead: async (conversationId: string, userId: string, messageId?: string) => {
    const latestMessage = messageId
      ? await MessageModel.findOne({
          _id: messageId,
          conversationId,
        })
      : await MessageModel.findOne({
          conversationId,
        }).sort({
          createdAt: -1,
        });

    await ConversationModel.updateOne(
      {
        _id: conversationId,
        'participants.userId': userId,
      },
      {
        $set: {
          'participants.$[participant].lastReadAt': new Date(),
          'participants.$[participant].lastReadMessageId': latestMessage?.id ?? null,
          updatedAt: new Date(),
        },
      },
      {
        arrayFilters: [
          {
            'participant.userId': userId,
          },
        ],
      }
    );

    await MessageModel.updateMany(
      {
        conversationId,
        senderId: {
          $ne: userId,
        },
      },
      {
        $set: {
          readAt: new Date(),
          status: 'READ',
          'receipts.$[receipt].readAt': new Date(),
        },
      },
      {
        arrayFilters: [
          {
            'receipt.userId': userId,
          },
        ],
      }
    );

    return latestMessage;
  },

  isBlocked: async (firstUserId: string, secondUserId: string) =>
    BlockedUserModel.findOne({
      $or: [
        {
          blockerId: firstUserId,
          blockedId: secondUserId,
        },
        {
          blockerId: secondUserId,
          blockedId: firstUserId,
        },
      ],
    }),

  blockUser: async (blockerId: string, blockedId: string, reason?: string) =>
    BlockedUserModel.findOneAndUpdate(
      {
        blockerId,
        blockedId,
      },
      {
        blockerId,
        blockedId,
        reason,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    ),

  unblockUser: async (blockerId: string, blockedId: string) =>
    BlockedUserModel.findOneAndDelete({
      blockerId,
      blockedId,
    }),

  createReport: async (data: Record<string, unknown>) =>
    ReportModel.create(data).then((report) =>
      report.populate([
      {
        path: 'reporterId',
        select: 'email fullName photoUri role status createdAt',
      },
      {
        path: 'reportedUserId',
        select: 'email fullName photoUri role status createdAt',
      },
      ] as any)
    ),
};
