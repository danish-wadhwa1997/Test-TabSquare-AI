import { ORDER_STATUS, ORDER_STATUS_LIST } from '../../config/constants';

describe('orders constants and status flow', () => {
  const STATUS_LIST = ORDER_STATUS_LIST;

  it('defines valid status transition order', () => {
    expect(STATUS_LIST).toHaveLength(4);
    expect(STATUS_LIST[0]).toBe('RECEIVED');
    expect(STATUS_LIST[STATUS_LIST.length - 1]).toBe('COMPLETED');
  });

  it('allows only forward transitions by index', () => {
    const currentIndex = 1; // PREPARING
    const validNext = STATUS_LIST[currentIndex + 1];
    expect(validNext).toBe('READY');
    const invalidPrev = STATUS_LIST[currentIndex - 1];
    expect(invalidPrev).toBe('RECEIVED');
    expect(STATUS_LIST.indexOf('READY')).toBeGreaterThan(currentIndex);
  });
});
