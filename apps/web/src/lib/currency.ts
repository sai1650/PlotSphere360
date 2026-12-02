/**
 * Indian Rupee (INR) Formatting Utilities
 * Handles Indian digit grouping (Lakhs and Crores) and localized currency display.
 */

export function formatINR(amount: number, options?: { showPaisa?: boolean; compact?: boolean }): string {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return '₹0';
  }

  if (options?.compact) {
    if (amount >= 10000000) {
      const cr = (amount / 10000000).toFixed(2);
      return `₹${cr.replace(/\.00$/, '')} Cr`;
    }
    if (amount >= 100000) {
      const lakh = (amount / 100000).toFixed(2);
      return `₹${lakh.replace(/\.00$/, '')} L`;
    }
    if (amount >= 1000) {
      const k = (amount / 1000).toFixed(1);
      return `₹${k.replace(/\.0$/, '')} K`;
    }
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: options?.showPaisa ? 2 : 0,
    minimumFractionDigits: options?.showPaisa ? 2 : 0,
  }).format(amount);
}

export function formatAreaSqYards(area: number): string {
  return `${new Intl.NumberFormat('en-IN').format(area)} sq. yd.`;
}

export function calculatePlotPrice(areaSqYards: number, pricePerSqYard: number): number {
  return Math.round(areaSqYards * pricePerSqYard);
}
