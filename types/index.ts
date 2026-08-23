export type User = {
  id: string;
  fullName: string;
  email: string;
  photoUri?: string;
  role?: 'USER' | 'DRIVER' | 'ADMIN';
  status?: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  createdAt?: string;
};

export type RidePost = {
  id: string;
  author: User;
  fromLocation: string;
  toLocation: string;
  originLatitude?: number;
  originLongitude?: number;
  destinationLatitude?: number;
  destinationLongitude?: number;
  originAddress?: string;
  destinationAddress?: string;
  distanceMeters?: number;
  etaSeconds?: number;
  navigationUrl?: string;
  departureAt: string;
  seatsAvailable: number;
  hasBootSpace: boolean;
  price?: number | null;
  notes?: string;
  postedAt: string;
};

export type LocationSuggestion = {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  placeId?: string;
  latitude?: number;
  longitude?: number;
};

export type ResolvedLocation = {
  label: string;
  latitude: number;
  longitude: number;
  placeId?: string;
};

export type LocationSelection = {
  text: string;
  latitude?: number;
  longitude?: number;
  placeId?: string;
  source?: 'manual' | 'suggestion' | 'current';
};

export type BookingStatus = 'REQUESTED' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';

export type Booking = {
  id: string;
  rideId: string | RidePost;
  riderId: string;
  seatsRequested: number;
  status: BookingStatus;
  createdAt?: string;
  updatedAt?: string;
};

export type AppNotification = {
  id: string;
  recipientId: string;
  actor?: User;
  title: string;
  body: string;
  type: 'message' | 'interest' | 'ride' | 'system';
  createdAt: string;
  isRead: boolean;
};

export type ChatMessage = {
  id: string;
  chatId: string;
  conversationId?: string;
  senderId: string;
  receiverId: string;
  text: string;
  attachments?: MessageAttachment[];
  status?: 'sent' | 'delivered' | 'read';
  readAt?: string | null;
  sentAt: string;
};

export type MessageAttachment = {
  id: string;
  url: string;
  name: string;
  mimeType: string;
  size?: number;
};

export type UploadedAsset = {
  id: string;
  url: string;
  name: string;
  mimeType: string;
  size: number;
  provider: 'local' | 'cloudinary';
};

export type ConversationParticipant = {
  user: User;
  lastReadAt?: string | null;
};

export type ConversationSummary = {
  id: string;
  participant: User;
  participants: ConversationParticipant[];
  rideId?: string | null;
  bookingId?: string | null;
  type: 'ride' | 'admin' | 'direct';
  lastMessage?: ChatMessage | null;
  unreadCount: number;
  updatedAt: string;
};

export type AuthResponse = {
  user: User;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type ForgotPasswordInput = {
  email: string;
};

export type ForgotPasswordResponse = {
  message: string;
  resetToken?: string;
  resetUrl?: string;
  expiresAt?: string;
};

export type ResetPasswordInput = {
  token: string;
  password: string;
  confirmPassword: string;
};

export type RegisterInput = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  photoUri?: string;
};

export type SearchFilters = {
  fromLocation: string;
  toLocation: string;
  date?: Date | null;
};

export type CreateRideInput = {
  fromLocation: string;
  toLocation: string;
  originLatitude?: number;
  originLongitude?: number;
  destinationLatitude?: number;
  destinationLongitude?: number;
  originAddress?: string;
  destinationAddress?: string;
  distanceMeters?: number;
  etaSeconds?: number;
  navigationUrl?: string;
  departureAt: Date;
  seatsAvailable: number;
  hasBootSpace: boolean;
  price?: number | null;
  notes?: string;
};

export type RouteHints = Pick<
  CreateRideInput,
  | 'originLatitude'
  | 'originLongitude'
  | 'destinationLatitude'
  | 'destinationLongitude'
  | 'originAddress'
  | 'destinationAddress'
  | 'distanceMeters'
  | 'etaSeconds'
  | 'navigationUrl'
>;

export type UpdateProfileInput = {
  fullName: string;
  email: string;
  photoUri?: string;
};

export type PaginatedRides = {
  items: RidePost[];
  hasMore: boolean;
};
