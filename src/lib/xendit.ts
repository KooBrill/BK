import { Xendit } from 'xendit-node';

// Initialize Xendit client
export const xendit = new Xendit({
  secretKey: process.env.XENDIT_SECRET_KEY || '',
});

// Export services for easy use
export const Invoice = xendit.Invoice;
export const Payout = xendit.Payout;
export const Balance = xendit.Balance;

// Helper untuk format currency
export const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

// Helper untuk generate external ID
export const generateExternalId = (type: 'INV' | 'DISB', projectId: string): string => {
  return `${type}-${projectId}-${Date.now()}`;
};
