/**
 * formatPrice — convert integer paise to Indian-locale rupee string.
 *
 * Examples:
 *   formatPrice(118000)   → "₹1,180.00"
 *   formatPrice(12345678) → "₹1,23,456.78"
 *   formatPrice(0)        → "₹0.00"
 *   formatPrice(100)      → "₹1.00"
 */
export function formatPrice(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}
