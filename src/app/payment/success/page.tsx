'use client';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const invoiceId = searchParams?.get('invoice');
  const [loading, setLoading] = useState(true);
  const [paymentDetails, setPaymentDetails] = useState<any>(null);

  useEffect(() => {
    if (invoiceId) {
      fetchPaymentDetails();
    } else {
      setLoading(false);
    }
  }, [invoiceId]);

  const fetchPaymentDetails = async () => {
    try {
      const { data, error } = await supabase
        .from('payments')
        .select('*, projects(title)')
        .eq('external_id', invoiceId)
        .single();

      if (error) throw error;
      setPaymentDetails(data);
    } catch (err) {
      console.error('Error fetching payment details:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-gradient-to-br from-green-50 to-gray-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-[3rem] shadow-2xl p-12 max-w-2xl w-full text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8"
        >
          <CheckCircle2 className="text-green-600" size={56} />
        </motion.div>

        <h1 className="text-4xl mb-4 text-secondary">PEMBAYARAN BERHASIL!</h1>
        <p className="text-gray-500 text-lg mb-8">
          Terima kasih! Pembayaran Anda telah berhasil diproses.
        </p>

        {paymentDetails && (
          <div className="bg-gray-50 rounded-2xl p-8 mb-8 text-left">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Detail Pembayaran</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                <span className="text-gray-600">Proyek</span>
                <span className="font-bold text-secondary">{paymentDetails.projects?.title || 'N/A'}</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                <span className="text-gray-600">Invoice ID</span>
                <span className="font-mono text-sm text-gray-800">{paymentDetails.external_id}</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                <span className="text-gray-600">Total Pembayaran</span>
                <span className="font-bold text-2xl text-primary">{formatRupiah(paymentDetails.amount)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Status</span>
                <span className="px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-bold uppercase">
                  {paymentDetails.status}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <Link
            href="/dashboard"
            className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
          >
            LIHAT PROYEK SAYA <ArrowRight size={20} />
          </Link>
          <Link
            href="/"
            className="w-full py-4 bg-gray-100 text-secondary rounded-2xl font-bold text-lg hover:bg-gray-200 transition-all flex items-center justify-center"
          >
            KEMBALI KE BERANDA
          </Link>
        </div>

        <p className="text-xs text-gray-400 mt-8">
          Email konfirmasi telah dikirim ke inbox Anda.
        </p>
      </motion.div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[calc(100vh-5rem)] bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    }>
      <PaymentSuccessContent />
    </Suspense>
  );
}
