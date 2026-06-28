export const roles = ['USER', 'DRIVER', 'ADMIN'] as const;
export type Role = (typeof roles)[number];

export const accountStatuses = ['ACTIVE', 'SUSPENDED', 'DELETED'] as const;
export type AccountStatus = (typeof accountStatuses)[number];

export const rideStatuses = ['DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED'] as const;
export type RideStatus = (typeof rideStatuses)[number];

export const bookingStatuses = ['REQUESTED', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'COMPLETED'] as const;
export type BookingStatus = (typeof bookingStatuses)[number];

export const conversationTypes = ['RIDE', 'ADMIN', 'DIRECT'] as const;
export type ConversationType = (typeof conversationTypes)[number];

export const messageStatuses = ['SENT', 'DELIVERED', 'READ'] as const;
export type MessageStatus = (typeof messageStatuses)[number];

export const notificationTypes = ['MESSAGE', 'BOOKING', 'RIDE', 'SYSTEM', 'REPORT'] as const;
export type NotificationType = (typeof notificationTypes)[number];

export const reportStatuses = ['OPEN', 'REVIEWING', 'RESOLVED', 'DISMISSED'] as const;
export type ReportStatus = (typeof reportStatuses)[number];

export type PublicUser = {
  id: string;
  email: string;
  fullName: string;
  photoUri?: string | null;
  role: Role;
  status: AccountStatus;
  createdAt?: Date;
};

export type ConversationParticipant = {
  userId: string;
  lastReadAt?: Date | null;
  lastReadMessageId?: string | null;
  isArchived?: boolean;
};

export type MessageAttachment = {
  id?: string;
  url: string;
  name: string;
  mimeType: string;
  size?: number;
};

export type MessageReceipt = {
  userId: string;
  deliveredAt?: Date | null;
  readAt?: Date | null;
};
