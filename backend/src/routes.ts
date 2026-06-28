import { Router } from 'express';

import { authRouter } from './modules/auth/auth.routes';
import { bookingsRouter } from './modules/bookings/bookings.routes';
import { conversationsRouter } from './modules/conversations/conversations.routes';
import { mapsRouter } from './modules/maps/maps.routes';
import { notificationsRouter } from './modules/notifications/notifications.routes';
import { ridesRouter } from './modules/rides/rides.routes';
import { uploadsRouter } from './modules/uploads/uploads.routes';
import { usersRouter } from './modules/users/users.routes';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/users', usersRouter);
apiRouter.use('/rides', ridesRouter);
apiRouter.use('/bookings', bookingsRouter);
apiRouter.use('/conversations', conversationsRouter);
apiRouter.use('/maps', mapsRouter);
apiRouter.use('/notifications', notificationsRouter);
apiRouter.use('/uploads', uploadsRouter);
