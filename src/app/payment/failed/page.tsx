'use client';
import { motion } from 'framer-motion';
import { XCircle, ArrowLeft, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function PaymentFailedPage() {
  const router = useRouter();

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-gradient-to-br from-red-50 to-gray-50 flex items-center justify-center p-4">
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
          className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-8"
        >
          <XCircle className="text-red-600" size={56} />
        </motion.div>

        <h1 className="text-4xl mb-4 text-secondary">PEMBAYARAN GAGAL</h1>
        <p className="text-gray-500 text-lg mb-8">
          Maaf, pembayaran Anda tidak dapat diproses. Silakan coba lagi atau hubungi kami jika masalah berlanjut.
        </p>

        <div className="bg-gray-50 rounded-2xl p-6 mb-8">
          <h3 className="text-sm font-bold text-gray-600 mb-4">Kemungkinan Penyebab:</h3>
          <ul className="text-left text-sm text-gray-600 space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-gray-400">•</span>
              <span>Saldo atau limit kartu tidak mencukupi</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-gray-400">•</span>
              <span>Informasi pembayaran tidak valid</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-gray-400">•</span>
              <span>Koneksi internet terputus saat transaksi</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-gray-400">•</span>
              <span>Waktu pembayaran telah habis</span>
            </li>
          </ul>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => router.back()}
            className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
          >
            <RefreshCw size={20} />
            COBA LAGI
          </button>
          <Link
            href="/dashboard"
            className="w-full py-4 bg-gray-100 text-secondary rounded-2xl font-bold text-lg hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
          >
            <ArrowLeft size={20} />
            KEMBALI KE DASHBOARD
          </Link>
        </div>

        <p className="text-xs text-gray-400 mt-8">
          Butuh bantuan? Hubungi kami di{' '}
          <a href="mailto:support@bangunkarya.com" className="text-primary hover:underline">
            support@bangunkarya.com
          </a>
        </p>
      </motion.div>
    </div>
  );
}
