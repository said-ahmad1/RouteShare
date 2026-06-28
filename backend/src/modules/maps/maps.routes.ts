import { Router } from 'express';

import { asyncHandler } from '../../middleware/asyncHandler';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { mapsController } from './maps.controller';
import { locationSuggestionsSchema, resolveLocationSchema, routeHintsSchema } from './maps.schemas';

export const mapsRouter = Router();

mapsRouter.use(requireAuth);
mapsRouter.get('/suggestions', validate(locationSuggestionsSchema), asyncHandler(mapsController.suggestions));
mapsRouter.post('/resolve', validate(resolveLocationSchema), asyncHandler(mapsController.resolve));
mapsRouter.post('/route-hints', validate(routeHintsSchema), asyncHandler(mapsController.routeHints));
