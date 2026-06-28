import type { Request, Response } from 'express';

import { conversationsService } from '../conversations/conversations.service';
import { notificationsService } from '../notifications/notifications.service';
import { bookingsRepository } from './bookings.repository';
import { bookingsService } from './bookings.service';

export const bookingsController = {
  listMine: async (req: Request, res: Response) => {
    const bookings = await bookingsRepository.listMine(req.user!.id);
    res.json({ bookings });
  },

  create: async (req: Request, res: Response) => {
    const booking = await bookingsService.create(
      req.user!.id,
      req.body.rideId,
      req.body.seatsRequested
    );

    const ride = booking.rideId as any;
    const rideId = String(ride?._id ?? ride?.id ?? '');
    const driverId = String(ride?.driverId?._id ?? ride?.driverId);

    const conversation = await conversationsService.start(req.user!.id, {
      participantId: driverId,
      rideId: rideId,
      bookingId: booking.id,
      type: 'RIDE',
    });

    await notificationsService.create({
      userId: driverId,
      actorId: req.user!.id,
      title: 'New booking request',
      body: `${req.user!.fullName} requested ${req.body.seatsRequested} seat(s).`,
      type: 'BOOKING',
      data: {
        rideId,
        bookingId: booking.id,
        conversationId: conversation.id,
      },
    });

    res.status(201).json({ booking, conversation });
  },
};
