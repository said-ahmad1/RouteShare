import { z } from 'zod';

const attachmentSchema = z.object({
  id: z.string().optional(),
  url: z.string().url(),
  name: z.string().trim().min(1).max(160),
  mimeType: z.string().trim().min(1).max(120),
  size: z.coerce.number().int().min(0).max(25 * 1024 * 1024).optional(),
});

export const conversationIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const createConversationSchema = z.object({
  body: z.object({
    participantId: z.string().uuid(),
    rideId: z.string().uuid().optional(),
    bookingId: z.string().uuid().optional(),
    type: z.enum(['RIDE', 'ADMIN', 'DIRECT']).default('DIRECT'),
  }),
});

export const listMessagesSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  query: z.object({
    cursor: z.string().datetime().optional(),
    take: z.coerce.number().int().min(1).max(100).default(50),
  }),
});

export const sendMessageSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z
    .object({
      text: z.string().trim().max(4000).optional(),
      attachments: z.array(attachmentSchema).max(10).default([]),
    })
    .refine((value) => Boolean(value.text?.trim()) || value.attachments.length > 0, {
      message: 'Message text or at least one attachment is required.',
    }),
});

export const markReadSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    messageId: z.string().uuid().optional(),
  }),
});

export const typingSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    isTyping: z.boolean(),
  }),
});

export const blockSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    userId: z.string().uuid(),
    reason: z.string().trim().max(500).optional(),
  }),
});

export const unblockSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    userId: z.string().uuid(),
  }),
});

export const reportSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    reportedUserId: z.string().uuid(),
    messageId: z.string().uuid().optional(),
    rideId: z.string().uuid().optional(),
    reason: z.string().trim().min(3).max(120),
    details: z.string().trim().max(1500).optional(),
  }),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>['body'];
