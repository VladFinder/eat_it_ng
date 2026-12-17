import { describe, expect, it } from 'vitest';
import { localDay, shiftDay, weekDays } from './calendar';

describe('Local calendar dates', () => {
  it('uses the local day at both ends of the day', () => {
    expect(localDay(new Date(2026, 11, 18, 0, 10))).toBe('2026-12-18');
    expect(localDay(new Date(2026, 11, 18, 23, 59))).toBe('2026-12-18');
  });

  it('covers seven dates across a year boundary and handles leap days', () => {
    const days = weekDays('2026-12-30');
    expect(days).toHaveLength(7);
    expect(days[6].value).toBe('2027-01-05');
    expect(shiftDay('2028-03-01', -1)).toBe('2028-02-29');
  });
});
