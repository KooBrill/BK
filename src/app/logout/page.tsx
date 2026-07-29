'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle2, Loader2, LogOut } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function LogoutPage() {
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    performLogout();
  }, []);

  const performLogout = async () => {
    try {
      await supabase.auth.signOut();
      setStatus('success');
      
      // Redirect to homepage after 2 seconds
      setTimeout(() => {
        router.push('/');
      }, 2000);
    } catch (error) {
      console.error('Logout error:', error);
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[3rem] shadow-2xl p-12 max-w-md w-full text-center"
      >
        {status === 'loading' && (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-20 h-20 mx-auto mb-6 bg-primary/10 rounded-full flex items-center justify-center"
            >
              <LogOut className="text-primary" size={32} />
            </motion.div>
            <h1 className="text-3xl mb-3 text-secondary">Sedang Keluar...</h1>
            <p className="text-gray-500">Mohon tunggu sebentar</p>
          </>
        )}

        {status === 'success' && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          >
            <div className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="text-green-600" size={40} />
            </div>
            <h1 className="text-3xl mb-3 text-secondary">Berhasil Keluar!</h1>
            <p className="text-gray-500 mb-6">Terima kasih telah menggunakan BangunKarya.</p>
            <p className="text-sm text-gray-400">Mengalihkan ke beranda...</p>
          </motion.div>
        )}

        {status === 'error' && (
          <>
            <div className="w-20 h-20 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
              <LogOut className="text-red-600" size={32} />
            </div>
            <h1 className="text-3xl mb-3 text-secondary">Terjadi Kesalahan</h1>
            <p className="text-gray-500 mb-8">Gagal melakukan logout. Silakan coba lagi.</p>
            <button
              onClick={() => router.push('/')}
              className="w-full py-4 bg-primary text-white rounded-2xl font-bold hover:bg-primary/90 transition-colors"
            >
              Kembali ke Beranda
            </button>
          </>
        )}
      </motion.div>
    </div>
  );
}
