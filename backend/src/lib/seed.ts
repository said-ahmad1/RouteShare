import bcrypt from 'bcryptjs';

import { BookingModel } from '../models/booking.model';
import { ConversationModel } from '../models/conversation.model';
import { MessageModel } from '../models/message.model';
import { NotificationModel } from '../models/notification.model';
import { RideModel } from '../models/ride.model';
import { UserModel } from '../models/user.model';
import { logger } from './logger';
import { distanceMeters, etaSeconds } from '../utils/routeMetrics';

const demoPassword = 'password123';

const demoIds = {
  rider: 'demo-user-rider',
  driver: 'demo-user-driver',
  admin: 'demo-user-admin',
  rideOne: 'demo-ride-lahore-islamabad',
  rideTwo: 'demo-ride-karachi-hyderabad',
  bookingOne: 'demo-booking-lahore-islamabad',
  conversationOne: 'demo-conversation-lahore-islamabad',
  messageOne: 'demo-message-driver-1',
  messageTwo: 'demo-message-rider-1',
  notificationOne: 'demo-notification-rider-1',
  notificationTwo: 'demo-notification-driver-1',
};

const demoUsers = [
  {
    _id: demoIds.rider,
    email: 'sana@routeshare.app',
    passwordHash: '',
    fullName: 'Sana Khan',
    photoUri:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&q=80',
    role: 'USER',
    status: 'ACTIVE',
  },
  {
    _id: demoIds.driver,
    email: 'ahmad@routeshare.app',
    passwordHash: '',
    fullName: 'Ahmad Raza',
    photoUri:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80',
    role: 'DRIVER',
    status: 'ACTIVE',
  },
  {
    _id: demoIds.admin,
    email: 'support@routeshare.app',
    passwordHash: '',
    fullName: 'RouteShare Support',
    photoUri:
      'https://images.unsplash.com/photo-1552058544-f2b08422138a?auto=format&fit=crop&w=256&q=80',
    role: 'ADMIN',
    status: 'ACTIVE',
  },
] as const;

const lahoreToIslamabad = {
  originLatitude: 31.5204,
  originLongitude: 74.3587,
  destinationLatitude: 33.6844,
  destinationLongitude: 73.0479,
  originAddress: 'Lahore, Punjab',
  destinationAddress: 'Islamabad Capital Territory',
};

const karachiToHyderabad = {
  originLatitude: 24.8607,
  originLongitude: 67.0011,
  destinationLatitude: 25.396,
  destinationLongitude: 68.3578,
  originAddress: 'Karachi, Sindh',
  destinationAddress: 'Hyderabad, Sindh',
};

const createRideDocument = (
  id: string,
  driverId: string,
  route: typeof lahoreToIslamabad,
  departureAt: Date,
  seatsAvailable: number,
  priceCents: number,
  notes: string
) => ({
  _id: id,
  driverId,
  fromLocation: route.originAddress.split(',')[0],
  toLocation: route.destinationAddress.split(',')[0],
  originLatitude: route.originLatitude,
  originLongitude: route.originLongitude,
  destinationLatitude: route.destinationLatitude,
  destinationLongitude: route.destinationLongitude,
  originAddress: route.originAddress,
  destinationAddress: route.destinationAddress,
  departureAt,
  seatsAvailable,
  hasBootSpace: true,
  priceCents,
  notes,
  status: 'PUBLISHED',
  distanceMeters: distanceMeters(
    route.originLatitude,
    route.originLongitude,
    route.destinationLatitude,
    route.destinationLongitude
  ),
  etaSeconds: etaSeconds(
    distanceMeters(
      route.originLatitude,
      route.originLongitude,
      route.destinationLatitude,
      route.destinationLongitude
    )
  ),
  createdAt: new Date(),
  updatedAt: new Date(),
});

export const seedDevelopmentData = async () => {
  if (process.env.NODE_ENV === 'production' || process.env.SEED_DEMO_DATA === 'false') {
    return false;
  }

  const existingUsers = await UserModel.countDocuments();
  if (existingUsers > 0) {
    return false;
  }

  const passwordHash = await bcrypt.hash(demoPassword, 12);

  await UserModel.insertMany(
    demoUsers.map((user) => ({
      ...user,
      passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    }))
  );

  const rideOneDeparture = new Date(Date.now() + 36 * 60 * 60 * 1000);
  const rideTwoDeparture = new Date(Date.now() + 52 * 60 * 60 * 1000);
  const rideOne = await RideModel.create(createRideDocument(
    demoIds.rideOne,
    demoIds.driver,
    lahoreToIslamabad,
    rideOneDeparture,
    3,
    2500,
    'Pickup near Liberty Market. Light luggage welcome.'
  ));
  const rideTwo = await RideModel.create(createRideDocument(
    demoIds.rideTwo,
    demoIds.driver,
    karachiToHyderabad,
    rideTwoDeparture,
    4,
    1800,
    'Comfortable sedan with room for one small bag per rider.'
  ));

  const booking = await BookingModel.create({
    _id: demoIds.bookingOne,
    rideId: rideOne.id,
    riderId: demoIds.rider,
    seatsRequested: 1,
    status: 'REQUESTED',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const conversation = await ConversationModel.create({
    _id: demoIds.conversationOne,
    type: 'RIDE',
    threadKey: ['RIDE', [demoIds.driver, demoIds.rider].sort().join(':'), rideOne.id, booking.id].join('|'),
    rideId: rideOne.id,
    bookingId: booking.id,
    participants: [
      {
        userId: demoIds.driver,
        lastReadAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        lastReadMessageId: demoIds.messageTwo,
        isArchived: false,
      },
      {
        userId: demoIds.rider,
        lastReadAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        lastReadMessageId: demoIds.messageOne,
        isArchived: false,
      },
    ],
    lastMessageAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  await MessageModel.insertMany([
    {
      _id: demoIds.messageOne,
      conversationId: conversation.id,
      senderId: demoIds.driver,
      receiverId: demoIds.rider,
      text: 'Hey Sana, I can pick you up from Liberty Market around 7:30 AM.',
      attachments: [],
      status: 'READ',
      readAt: new Date(Date.now() - 90 * 60 * 1000),
      receipts: [
        {
          userId: demoIds.rider,
          deliveredAt: new Date(Date.now() - 100 * 60 * 1000),
          readAt: new Date(Date.now() - 90 * 60 * 1000),
        },
      ],
      createdAt: new Date(Date.now() - 100 * 60 * 1000),
      updatedAt: new Date(Date.now() - 90 * 60 * 1000),
    },
    {
      _id: demoIds.messageTwo,
      conversationId: conversation.id,
      senderId: demoIds.rider,
      receiverId: demoIds.driver,
      text: 'Perfect, I will be there a little early. Thank you!',
      attachments: [],
      status: 'DELIVERED',
      receipts: [
        {
          userId: demoIds.driver,
          deliveredAt: new Date(Date.now() - 60 * 60 * 1000),
        },
      ],
      createdAt: new Date(Date.now() - 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 60 * 60 * 1000),
    },
  ]);

  await NotificationModel.insertMany([
    {
      _id: demoIds.notificationOne,
      userId: demoIds.rider,
      actorId: demoIds.driver,
      title: 'New message',
      body: 'Ahmad sent you a chat update for the Lahore to Islamabad ride.',
      type: 'MESSAGE',
      data: {
        conversationId: conversation.id,
        rideId: rideOne.id,
      },
      isRead: false,
      createdAt: new Date(Date.now() - 45 * 60 * 1000),
      updatedAt: new Date(Date.now() - 45 * 60 * 1000),
    },
    {
      _id: demoIds.notificationTwo,
      userId: demoIds.driver,
      actorId: demoIds.rider,
      title: 'New booking request',
      body: 'Sana requested 1 seat on your Lahore to Islamabad ride.',
      type: 'BOOKING',
      data: {
        bookingId: booking.id,
        rideId: rideOne.id,
        conversationId: conversation.id,
      },
      isRead: false,
      createdAt: new Date(Date.now() - 50 * 60 * 1000),
      updatedAt: new Date(Date.now() - 50 * 60 * 1000),
    },
  ]);

  logger.info(
    {
      users: demoUsers.length,
      rides: 2,
      bookings: 1,
      conversationId: conversation.id,
    },
    'Seeded development demo data'
  );

  return true;
};
