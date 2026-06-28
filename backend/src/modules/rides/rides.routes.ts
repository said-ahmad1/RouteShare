import { Router } from 'express';

import { asyncHandler } from '../../middleware/asyncHandler';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { ridesController } from './rides.controller';
import { createRideSchema, listRidesSchema, rideIdSchema } from './rides.schemas';

export const ridesRouter = Router();

/**
 * @openapi
 * /rides:
 *   get:
 *     summary: List published rides with optional route/date filters.
 */
ridesRouter.get('/', validate(listRidesSchema), asyncHandler(ridesController.list));
ridesRouter.get('/search', validate(listRidesSchema), asyncHandler(ridesController.search));
ridesRouter.get('/mine', requireAuth, asyncHandler(ridesController.mine));
ridesRouter.get('/:id', validate(rideIdSchema), asyncHandler(ridesController.getById));
ridesRouter.post('/', requireAuth, validate(createRideSchema), asyncHandler(ridesController.create));
ridesRouter.delete('/:id', requireAuth, validate(rideIdSchema), asyncHandler(ridesController.delete));
