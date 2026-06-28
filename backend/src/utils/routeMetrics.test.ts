import { describe, expect, it } from 'vitest';

import { distanceMeters, etaSeconds } from './routeMetrics';

describe('routeMetrics', () => {
  it('calculates a realistic distance between Lahore and Islamabad', () => {
    const meters = distanceMeters(31.5204, 74.3587, 33.6844, 73.0479);

    expect(meters).toBeGreaterThan(250_000);
    expect(meters).toBeLessThan(310_000);
  });

  it('converts distance to a positive ETA', () => {
    expect(etaSeconds(22_200)).toBe(1000);
  });
});
