import { formatPrice } from '../src/utils/formatPrice';

describe('formatPrice — paise to Indian locale rupees', () => {
  it('converts 118000 paise → ₹1,180.00', () => {
    expect(formatPrice(118000)).toBe('₹1,180.00');
  });

  it('converts 12345678 paise → ₹1,23,456.78 (Indian grouping)', () => {
    expect(formatPrice(12345678)).toBe('₹1,23,456.78');
  });

  it('converts 0 paise → ₹0.00', () => {
    expect(formatPrice(0)).toBe('₹0.00');
  });

  it('converts 100 paise → ₹1.00', () => {
    expect(formatPrice(100)).toBe('₹1.00');
  });

  it('converts 52200 paise → ₹522.00', () => {
    expect(formatPrice(52200)).toBe('₹522.00');
  });
});
