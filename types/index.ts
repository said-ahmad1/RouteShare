export type User = {
  id: string;
  fullName: string;
  email: string;
  photoUri?: string;
};

export type RidePost = {
  id: string;
  author: User;
  fromLocation: string;
  toLocation: string;
  departureAt: string;
  seatsAvailable: number;
  hasBootSpace: boolean;
  price?: number | null;
  notes?: string;
  postedAt: string;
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
  senderId: string;
  receiverId: string;
  text: string;
  sentAt: string;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  fullName: string;
  email: string;
  password: string;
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
  departureAt: Date;
  seatsAvailable: number;
  hasBootSpace: boolean;
  price?: number | null;
  notes?: string;
};

export type UpdateProfileInput = {
  fullName: string;
  email: string;
  photoUri?: string;
};

export type PaginatedRides = {
  items: RidePost[];
  hasMore: boolean;
};
