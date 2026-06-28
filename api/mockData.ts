import type {
  AppNotification,
  ChatMessage,
  ConversationParticipant,
  ConversationSummary,
  CreateRideInput,
  MessageAttachment,
  RidePost,
  UpdateProfileInput,
  User,
} from '../types';

const now = Date.now();
const hour = 60 * 60 * 1000;
const minute = 60 * 1000;

const createIso = (offsetMs: number) => new Date(now + offsetMs).toISOString();
const nextId = () => Math.random().toString(36).slice(2, 10);

const cityPoints: Record<string, { latitude: number; longitude: number; address: string }> = {
  Lahore: { latitude: 31.5204, longitude: 74.3587, address: 'Lahore, Punjab' },
  Islamabad: { latitude: 33.6844, longitude: 73.0479, address: 'Islamabad Capital Territory' },
  Karachi: { latitude: 24.8607, longitude: 67.0011, address: 'Karachi, Sindh' },
  Hyderabad: { latitude: 25.396, longitude: 68.3578, address: 'Hyderabad, Sindh' },
  Rawalpindi: { latitude: 33.5651, longitude: 73.0169, address: 'Rawalpindi, Punjab' },
  Murree: { latitude: 33.9062, longitude: 73.3903, address: 'Murree, Punjab' },
  Faisalabad: { latitude: 31.4504, longitude: 73.135, address: 'Faisalabad, Punjab' },
  Multan: { latitude: 30.1575, longitude: 71.5249, address: 'Multan, Punjab' },
  Bahawalpur: { latitude: 29.3956, longitude: 71.6836, address: 'Bahawalpur, Punjab' },
  Peshawar: { latitude: 34.0151, longitude: 71.5249, address: 'Peshawar, Khyber Pakhtunkhwa' },
  Sialkot: { latitude: 32.4945, longitude: 74.5229, address: 'Sialkot, Punjab' },
  Quetta: { latitude: 30.1798, longitude: 66.975, address: 'Quetta, Balochistan' },
  Sukkur: { latitude: 27.7244, longitude: 68.8228, address: 'Sukkur, Sindh' },
};

const toRadians = (value: number) => (value * Math.PI) / 180;

const estimateDistanceMeters = (
  originLatitude: number,
  originLongitude: number,
  destinationLatitude: number,
  destinationLongitude: number
) => {
  const earthRadiusMeters = 6371000;
  const deltaLat = toRadians(destinationLatitude - originLatitude);
  const deltaLng = toRadians(destinationLongitude - originLongitude);
  const firstLat = toRadians(originLatitude);
  const secondLat = toRadians(destinationLatitude);
  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(firstLat) * Math.cos(secondLat) * Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);

  return Math.round(earthRadiusMeters * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

const routeFieldsFor = (fromLocation: string, toLocation: string) => {
  const origin = cityPoints[fromLocation] ?? cityPoints.Lahore;
  const destination = cityPoints[toLocation] ?? cityPoints.Islamabad;
  const distanceMeters = estimateDistanceMeters(
    origin.latitude,
    origin.longitude,
    destination.latitude,
    destination.longitude
  );

  return {
    originLatitude: origin.latitude,
    originLongitude: origin.longitude,
    destinationLatitude: destination.latitude,
    destinationLongitude: destination.longitude,
    originAddress: origin.address,
    destinationAddress: destination.address,
    distanceMeters,
    etaSeconds: Math.round(distanceMeters / 22.2),
    navigationUrl: `https://www.google.com/maps/dir/?api=1&origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}`,
  };
};

const enrichRide = (ride: RidePost): RidePost => ({
  ...routeFieldsFor(ride.fromLocation, ride.toLocation),
  ...ride,
});

const users: User[] = [
  {
    id: 'user-1',
    fullName: 'Sana Riaz',
    email: 'sana@routeshare.app',
    photoUri: 'https://i.pravatar.cc/300?img=32',
  },
  {
    id: 'user-2',
    fullName: 'Ahmed Khan',
    email: 'ahmed@routeshare.app',
    photoUri: 'https://i.pravatar.cc/300?img=11',
  },
  {
    id: 'user-3',
    fullName: 'Mehak Ali',
    email: 'mehak@routeshare.app',
    photoUri: 'https://i.pravatar.cc/300?img=5',
  },
  {
    id: 'user-4',
    fullName: 'Daniyal Noor',
    email: 'daniyal@routeshare.app',
    photoUri: 'https://i.pravatar.cc/300?img=17',
  },
  {
    id: 'user-5',
    fullName: 'Hiba Tariq',
    email: 'hiba@routeshare.app',
    photoUri: 'https://i.pravatar.cc/300?img=47',
  },
];

const rides: RidePost[] = [
  {
    id: 'ride-1',
    author: users[1],
    fromLocation: 'Lahore',
    toLocation: 'Islamabad',
    departureAt: createIso(hour * 18),
    seatsAvailable: 3,
    hasBootSpace: true,
    price: 3500,
    notes: 'Quiet ride, one tea stop on the motorway.',
    postedAt: createIso(-2 * hour),
  },
  {
    id: 'ride-2',
    author: users[0],
    fromLocation: 'Karachi',
    toLocation: 'Hyderabad',
    departureAt: createIso(hour * 8),
    seatsAvailable: 2,
    hasBootSpace: false,
    price: null,
    notes: 'Flexible timing if you are near Gulshan.',
    postedAt: createIso(-4 * hour),
  },
  {
    id: 'ride-3',
    author: users[2],
    fromLocation: 'Rawalpindi',
    toLocation: 'Murree',
    departureAt: createIso(hour * 30),
    seatsAvailable: 1,
    hasBootSpace: true,
    price: 1800,
    notes: 'Great for a weekend trip, leaving early morning.',
    postedAt: createIso(-7 * hour),
  },
  {
    id: 'ride-4',
    author: users[3],
    fromLocation: 'Faisalabad',
    toLocation: 'Lahore',
    departureAt: createIso(hour * 12),
    seatsAvailable: 4,
    hasBootSpace: true,
    price: 2200,
    notes: 'AC on, no smoking please.',
    postedAt: createIso(-9 * hour),
  },
  {
    id: 'ride-5',
    author: users[4],
    fromLocation: 'Multan',
    toLocation: 'Bahawalpur',
    departureAt: createIso(hour * 22),
    seatsAvailable: 2,
    hasBootSpace: false,
    price: 1500,
    notes: 'Can pick up from Cantt side.',
    postedAt: createIso(-13 * hour),
  },
  {
    id: 'ride-6',
    author: users[1],
    fromLocation: 'Peshawar',
    toLocation: 'Islamabad',
    departureAt: createIso(hour * 40),
    seatsAvailable: 3,
    hasBootSpace: true,
    price: 2800,
    notes: 'Leaving after breakfast.',
    postedAt: createIso(-20 * hour),
  },
  {
    id: 'ride-7',
    author: users[0],
    fromLocation: 'Sialkot',
    toLocation: 'Lahore',
    departureAt: createIso(hour * 10),
    seatsAvailable: 1,
    hasBootSpace: true,
    price: 1700,
    notes: 'Room for a cabin bag in the trunk.',
    postedAt: createIso(-26 * hour),
  },
  {
    id: 'ride-8',
    author: users[2],
    fromLocation: 'Quetta',
    toLocation: 'Sukkur',
    departureAt: createIso(hour * 52),
    seatsAvailable: 2,
    hasBootSpace: true,
    price: 4200,
    notes: 'Comfortable SUV ride.',
    postedAt: createIso(-30 * hour),
  },
];

const notifications: AppNotification[] = [
  {
    id: 'notification-1',
    recipientId: 'user-1',
    actor: users[1],
    title: 'Ahmed sent you a message',
    body: 'Are you still leaving after Maghrib?',
    type: 'message',
    createdAt: createIso(-14 * minute),
    isRead: false,
  },
  {
    id: 'notification-2',
    recipientId: 'user-1',
    actor: users[4],
    title: 'Someone is interested in your ride',
    body: 'Hiba wants to know if there is space for one suitcase.',
    type: 'interest',
    createdAt: createIso(-3 * hour),
    isRead: false,
  },
  {
    id: 'notification-3',
    recipientId: 'user-1',
    title: 'Your Karachi to Hyderabad ride is doing well',
    body: 'Three people viewed it in the last hour.',
    type: 'ride',
    createdAt: createIso(-8 * hour),
    isRead: true,
  },
];

const chatKey = (firstUserId: string, secondUserId: string) =>
  [firstUserId, secondUserId].sort().join('::');

const chats = new Map<string, ChatMessage[]>([
  [
    chatKey('user-1', 'user-2'),
    [
      {
        id: 'message-1',
        chatId: chatKey('user-1', 'user-2'),
        conversationId: chatKey('user-1', 'user-2'),
        senderId: 'user-2',
        receiverId: 'user-1',
        text: 'Salam! Is your Karachi ride still available?',
        status: 'read',
        readAt: createIso(-50 * minute),
        sentAt: createIso(-52 * minute),
      },
      {
        id: 'message-2',
        chatId: chatKey('user-1', 'user-2'),
        conversationId: chatKey('user-1', 'user-2'),
        senderId: 'user-1',
        receiverId: 'user-2',
        text: 'Yes, I still have two seats left.',
        status: 'read',
        readAt: createIso(-46 * minute),
        sentAt: createIso(-47 * minute),
      },
      {
        id: 'message-3',
        chatId: chatKey('user-1', 'user-2'),
        conversationId: chatKey('user-1', 'user-2'),
        senderId: 'user-2',
        receiverId: 'user-1',
        text: 'Perfect. I might bring one backpack only.',
        status: 'delivered',
        sentAt: createIso(-45 * minute),
      },
    ],
  ],
]);

type BlockedUserRecord = { blockerId: string; blockedId: string; reason?: string; createdAt: string };
type ReportRecord = {
  id: string;
  reporterId: string;
  reportedUserId: string;
  reason: string;
  details?: string;
  createdAt: string;
};

const blockedUsers: BlockedUserRecord[] = [];
const reports: ReportRecord[] = [];

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

export const listUsers = () => clone(users);

export const findUserById = (userId: string) => users.find((user) => user.id === userId);

export const findUserByEmail = (email: string) =>
  users.find((user) => user.email.toLowerCase() === email.trim().toLowerCase());

export const createUser = (fullName: string, email: string, photoUri?: string) => {
  const user: User = {
    id: `user-${nextId()}`,
    fullName,
    email,
    photoUri,
  };

  users.unshift(user);
  return clone(user);
};

export const updateUser = (userId: string, payload: UpdateProfileInput) => {
  const user = findUserById(userId);
  if (!user) {
    throw new Error('User not found.');
  }

  user.fullName = payload.fullName;
  user.email = payload.email;
  user.photoUri = payload.photoUri;

  return clone(user);
};

export const listRides = () =>
  clone(
    [...rides]
      .map(enrichRide)
      .sort((first, second) => +new Date(second.postedAt) - +new Date(first.postedAt))
  );

export const findRideById = (rideId: string) => {
  const ride = rides.find((currentRide) => currentRide.id === rideId);
  return ride ? clone(enrichRide(ride)) : null;
};

export const insertRide = (authorId: string, payload: CreateRideInput) => {
  const author = findUserById(authorId);
  if (!author) {
    throw new Error('Unable to create ride without a valid user.');
  }

  const routeFields = routeFieldsFor(payload.fromLocation, payload.toLocation);

  const ride: RidePost = {
    id: `ride-${nextId()}`,
    author,
    ...routeFields,
    originLatitude: payload.originLatitude ?? routeFields.originLatitude,
    originLongitude: payload.originLongitude ?? routeFields.originLongitude,
    destinationLatitude:
      payload.destinationLatitude ?? routeFields.destinationLatitude,
    destinationLongitude:
      payload.destinationLongitude ?? routeFields.destinationLongitude,
    originAddress: payload.originAddress ?? routeFields.originAddress,
    destinationAddress: payload.destinationAddress ?? routeFields.destinationAddress,
    distanceMeters: payload.distanceMeters ?? routeFields.distanceMeters,
    etaSeconds: payload.etaSeconds ?? routeFields.etaSeconds,
    navigationUrl: payload.navigationUrl ?? routeFields.navigationUrl,
    fromLocation: payload.fromLocation,
    toLocation: payload.toLocation,
    departureAt: payload.departureAt.toISOString(),
    seatsAvailable: payload.seatsAvailable,
    hasBootSpace: payload.hasBootSpace,
    price: payload.price ?? null,
    notes: payload.notes,
    postedAt: new Date().toISOString(),
  };

  rides.unshift(ride);
  return clone(ride);
};

export const listNotifications = (userId: string) =>
  clone(
    notifications
      .filter((notification) => notification.recipientId === userId)
      .sort((first, second) => +new Date(second.createdAt) - +new Date(first.createdAt))
  );

export const createNotification = (
  recipientId: string,
  payload: Omit<AppNotification, 'id' | 'recipientId' | 'createdAt' | 'isRead'>
) => {
  const notification: AppNotification = {
    id: `notification-${nextId()}`,
    recipientId,
    ...payload,
    createdAt: new Date().toISOString(),
    isRead: false,
  };

  notifications.unshift(notification);
  return clone(notification);
};

export const markNotificationsAsRead = (userId: string) => {
  notifications.forEach((notification) => {
    if (notification.recipientId === userId) {
      notification.isRead = true;
    }
  });

  return listNotifications(userId);
};

export const listMessages = (firstUserId: string, secondUserId: string) =>
  clone(chats.get(chatKey(firstUserId, secondUserId)) ?? []);

export const listMessagesByConversationId = (conversationId: string) =>
  clone(chats.get(conversationId) ?? []);

export const listConversationSummaries = (userId: string): ConversationSummary[] =>
  clone(
    [...chats.entries()]
      .map<ConversationSummary | null>(([key, messages]) => {
        const participantId = key
          .split('::')
          .find((currentParticipantId) => currentParticipantId !== userId);
        const participant = participantId ? findUserById(participantId) : undefined;
        const currentUser = findUserById(userId);

        if (!participant || !currentUser) {
          return null;
        }

        const sortedMessages = [...messages].sort(
          (first, second) => +new Date(first.sentAt) - +new Date(second.sentAt)
        );
        const lastMessage = sortedMessages.at(-1) ?? null;
        const unreadCount = sortedMessages.filter(
          (message) => message.receiverId === userId && !message.readAt
        ).length;

        const currentParticipant: ConversationParticipant = {
          user: currentUser,
          lastReadAt: new Date().toISOString(),
        };
        const otherParticipant: ConversationParticipant = {
          user: participant,
          lastReadAt: lastMessage?.readAt,
        };

        return {
          id: key,
          participant,
          participants: [currentParticipant, otherParticipant],
          rideId: null,
          bookingId: null,
          type: participant.role === 'ADMIN' ? 'admin' : 'direct',
          lastMessage,
          unreadCount,
          updatedAt: lastMessage?.sentAt ?? new Date(0).toISOString(),
        };
      })
      .filter((summary): summary is ConversationSummary => summary !== null)
      .sort((first, second) => +new Date(second.updatedAt) - +new Date(first.updatedAt))
  );

export const markConversationRead = (userId: string, participantId: string) => {
  const key = chatKey(userId, participantId);
  const messages = chats.get(key) ?? [];
  const readAt = new Date().toISOString();

  messages.forEach((message) => {
    if (message.receiverId === userId && !message.readAt) {
      message.readAt = readAt;
      message.status = 'read';
    }
  });

  chats.set(key, messages);
  return listMessages(userId, participantId);
};

export const markConversationReadByConversationId = (userId: string, conversationId: string) => {
  const messages = chats.get(conversationId) ?? [];
  const readAt = new Date().toISOString();

  messages.forEach((message) => {
    if (message.receiverId === userId && !message.readAt) {
      message.readAt = readAt;
      message.status = 'read';
    }
  });

  chats.set(conversationId, messages);
  return listMessagesByConversationId(conversationId);
};

export const createMessage = (
  senderId: string,
  receiverId: string,
  text: string,
  attachments: MessageAttachment[] = [],
  conversationId?: string
) => {
  const blocked = blockedUsers.find(
    (block) =>
      (block.blockerId === senderId && block.blockedId === receiverId) ||
      (block.blockerId === receiverId && block.blockedId === senderId)
  );

  if (blocked) {
    throw new Error('Messages are blocked between these users.');
  }

  const key = conversationId ?? chatKey(senderId, receiverId);
  const nextReceiverId = conversationId
    ? (conversationId.split('::').find((participantId) => participantId !== senderId) ?? receiverId)
    : receiverId;
  const nextMessage: ChatMessage = {
    id: `message-${nextId()}`,
    chatId: key,
    conversationId: key,
    senderId,
    receiverId: nextReceiverId,
    text,
    attachments,
    status: 'delivered',
    sentAt: new Date().toISOString(),
  };

  const previousMessages = chats.get(key) ?? [];
  previousMessages.push(nextMessage);
  chats.set(key, previousMessages);

  return clone(nextMessage);
};

export const blockUser = (blockerId: string, blockedId: string, reason?: string) => {
  const existing = blockedUsers.find(
    (block) => block.blockerId === blockerId && block.blockedId === blockedId
  );

  if (existing) {
    existing.reason = reason;
    return clone(existing);
  }

  const block = {
    blockerId,
    blockedId,
    reason,
    createdAt: new Date().toISOString(),
  };
  blockedUsers.push(block);
  return clone(block);
};

export const reportUser = (
  reporterId: string,
  reportedUserId: string,
  reason: string,
  details?: string
) => {
  const report = {
    id: `report-${nextId()}`,
    reporterId,
    reportedUserId,
    reason,
    details,
    createdAt: new Date().toISOString(),
  };

  reports.unshift(report);
  return clone(report);
};
