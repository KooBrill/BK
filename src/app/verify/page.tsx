'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

export default function VerifyPage() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const router = useRouter();

  useEffect(() => {
    const checkVerification = async () => {
      // 1. Cek jika URL memiliki pesan error dari Supabase (misal kadaluarsa)
      if (typeof window !== 'undefined') {
        const hash = window.location.hash;
        if (hash && hash.includes('error_code=')) {
          setStatus('error');
          return;
        }
      }

      // 2. Cek apakah ada sesi aktif yang berhasil terbangun
      // Mengambil sesi juga secara otomatis memicu Supabase JS parsing hash di URL
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        setStatus('success');
      } else {
        // Beri jeda 1,5 detik karena parsing token dari hash URL mungkin memakan waktu
        setTimeout(async () => {
          const { data: { session: delayedSession } } = await supabase.auth.getSession();
          if (delayedSession) {
            setStatus('success');
          } else {
            setStatus('error');
          }
        }, 1500);
      }
    };

    checkVerification();
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-10 rounded-3xl shadow-xl max-w-md w-full text-center"
      >
        {status === 'loading' && (
          <div className="flex flex-col items-center">
            <Loader2 className="w-16 h-16 text-primary animate-spin mb-6" />
            <h1 className="text-2xl font-bold text-secondary mb-2">Memverifikasi Email</h1>
            <p className="text-gray-500">Mohon tunggu sebentar, kami sedang memvalidasi token Anda...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h1 className="text-2xl font-bold text-secondary mb-2">Verifikasi Berhasil!</h1>
            <p className="text-gray-500 mb-8">Email Anda telah berhasil diverifikasi. Klik tombol di bawah untuk melanjutkan ke area Anda.</p>
            <Link 
              href="/"
              className="w-full block py-4 bg-primary text-white rounded-2xl font-bold text-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
            >
              LANJUT KE APLIKASI
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-6">
              <XCircle className="w-10 h-10" />
            </div>
            <h1 className="text-2xl font-bold text-secondary mb-2">Verifikasi Gagal</h1>
            <p className="text-gray-500 mb-8">Tautan verifikasi tidak valid, sudah kadaluarsa, atau Anda mungkin sudah mengkliknya sebelumnya.</p>
            <Link 
              href="/login"
              className="w-full block py-4 bg-gray-100 text-secondary rounded-2xl font-bold text-lg hover:bg-gray-200 transition-all"
            >
              KEMBALI KE LOGIN
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}
