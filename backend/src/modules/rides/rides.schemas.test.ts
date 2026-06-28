import { describe, expect, it } from 'vitest';

import { createRideSchema } from './rides.schemas';

const validRideBody = {
  originLatitude: 31.5204,
  originLongitude: 74.3587,
  destinationLatitude: 33.6844,
  destinationLongitude: 73.0479,
  originAddress: 'Lahore, Punjab',
  destinationAddress: 'Islamabad Capital Territory',
  departureAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  seatsAvailable: 3,
  hasBootSpace: true,
  priceCents: 2500,
};

describe('createRideSchema', () => {
  it('accepts a valid future ride', () => {
    const result = createRideSchema.safeParse({ body: validRideBody });

    expect(result.success).toBe(true);
  });

  it('rejects coordinates outside valid latitude and longitude ranges', () => {
    const result = createRideSchema.safeParse({
      body: {
        ...validRideBody,
        originLatitude: 120,
      },
    });

    expect(result.success).toBe(false);
  });

  it('rejects departures in the past', () => {
    const result = createRideSchema.safeParse({
      body: {
        ...validRideBody,
        departureAt: new Date(Date.now() - 60 * 1000).toISOString(),
      },
    });

    expect(result.success).toBe(false);
  });
});
