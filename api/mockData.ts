import type {
  AppNotification,
  ChatMessage,
  CreateRideInput,
  RidePost,
  UpdateProfileInput,
  User,
} from '../types';

const now = Date.now();
const hour = 60 * 60 * 1000;
const minute = 60 * 1000;

const createIso = (offsetMs: number) => new Date(now + offsetMs).toISOString();
const nextId = () => Math.random().toString(36).slice(2, 10);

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
        senderId: 'user-2',
        receiverId: 'user-1',
        text: 'Salam! Is your Karachi ride still available?',
        sentAt: createIso(-52 * minute),
      },
      {
        id: 'message-2',
        chatId: chatKey('user-1', 'user-2'),
        senderId: 'user-1',
        receiverId: 'user-2',
        text: 'Yes, I still have two seats left.',
        sentAt: createIso(-47 * minute),
      },
      {
        id: 'message-3',
        chatId: chatKey('user-1', 'user-2'),
        senderId: 'user-2',
        receiverId: 'user-1',
        text: 'Perfect. I might bring one backpack only.',
        sentAt: createIso(-45 * minute),
      },
    ],
  ],
]);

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
  clone([...rides].sort((first, second) => +new Date(second.postedAt) - +new Date(first.postedAt)));

export const insertRide = (authorId: string, payload: CreateRideInput) => {
  const author = findUserById(authorId);
  if (!author) {
    throw new Error('Unable to create ride without a valid user.');
  }

  const ride: RidePost = {
    id: `ride-${nextId()}`,
    author,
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

export const createMessage = (
  senderId: string,
  receiverId: string,
  text: string
) => {
  const key = chatKey(senderId, receiverId);
  const nextMessage: ChatMessage = {
    id: `message-${nextId()}`,
    chatId: key,
    senderId,
    receiverId,
    text,
    sentAt: new Date().toISOString(),
  };

  const previousMessages = chats.get(key) ?? [];
  previousMessages.push(nextMessage);
  chats.set(key, previousMessages);

  return clone(nextMessage);
};
