import { describe, expect, it } from 'vitest';
import { remaining, zonedTarget } from '@/components/christmas/countdown.ts';
describe('reunion countdown', () => {
  it('uses midnight Eastern time on January 22', () => { expect(new Date(zonedTarget('2027-01-22','00:00:00','America/New_York')).toISOString()).toBe('2027-01-22T05:00:00.000Z'); });
  it('switches to the reunion message at zero', () => { expect(remaining(1000, 1000)).toMatchObject({ days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true }); });
});
