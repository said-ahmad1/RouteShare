import { Router } from 'express';

import { asyncHandler } from '../../middleware/asyncHandler';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { bookingsController } from './bookings.controller';
import { createBookingSchema } from './bookings.schemas';

export const bookingsRouter = Router();

bookingsRouter.use(requireAuth);
bookingsRouter.get('/me', asyncHandler(bookingsController.listMine));
bookingsRouter.post('/', validate(createBookingSchema), asyncHandler(bookingsController.create));
