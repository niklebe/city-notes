// @feature Platform Infrastructure (platform-infrastructure)
import { describe, expect, it } from 'vitest';
import { PRODUCT_NAME } from './index';

describe('core', () => {
  it('keeps the intentional spelling of the product name', () => {
    expect(PRODUCT_NAME).toBe('Rediculous Athens');
  });
});
