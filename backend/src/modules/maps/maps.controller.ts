import type { Request, Response } from 'express';

import { mapsService } from './maps.service';

export const mapsController = {
  suggestions: async (req: Request, res: Response) => {
    const query = String(req.query.query ?? '');
    const limit = Number(req.query.limit ?? 6);
    const suggestions = await mapsService.suggestLocations(query, limit);
    res.json({ suggestions });
  },

  resolve: async (req: Request, res: Response) => {
    const location = await mapsService.resolveLocation(req.body.query ?? '', req.body.placeId);
    res.json({
      location: {
        label: location.address,
        latitude: location.latitude,
        longitude: location.longitude,
        placeId: location.placeId,
      },
    });
  },

  routeHints: async (req: Request, res: Response) => {
    const route = await mapsService.routeHints(req.body.from, req.body.to);
    res.json({ route });
  },
};
