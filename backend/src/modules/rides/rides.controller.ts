import type { Request, Response } from 'express';

import { ridesService } from './rides.service';

type RideListQuery = {
  from?: string;
  to?: string;
  date?: string;
  page: number;
  pageSize: number;
};

export const ridesController = {
  list: async (req: Request, res: Response) => {
    const rides = await ridesService.list(req.query as unknown as RideListQuery);
    res.json(rides);
  },

  search: async (req: Request, res: Response) => {
    const rides = await ridesService.list(req.query as unknown as RideListQuery);
    res.json(rides);
  },

  getById: async (req: Request, res: Response) => {
    const ride = await ridesService.getById(String(req.params.id));
    res.json({ ride });
  },

  mine: async (req: Request, res: Response) => {
    const rides = await ridesService.listMine(req.user!.id);
    res.json({ items: rides, hasMore: false, page: 1, pageSize: rides.length, total: rides.length });
  },

  create: async (req: Request, res: Response) => {
    const ride = await ridesService.create(req.user!.id, req.body);
    res.status(201).json({ ride });
  },

  delete: async (req: Request, res: Response) => {
    const ride = await ridesService.delete(String(req.params.id), req.user!.id, req.user!.role);
    res.json({ ride });
  },
};
