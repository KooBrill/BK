'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle2, Loader2, XCircle, KeyRound, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

function VerifyContent() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'otp_input'>('loading');
  const [otp, setOtp] = useState('');
  const [verifying, setVerifying] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams?.get('email');

  useEffect(() => {
    const checkVerification = async () => {
      if (typeof window !== 'undefined') {
        const hash = window.location.hash;
        
        // 1. Jika ada token hash, berarti user mengklik link dari email atau OAuth callback
        if (hash) {
          if (hash.includes('error_code=')) {
            setStatus('error');
            return;
          }
          const { data: { session } } = await supabase.auth.getSession();
          if (session) {
            // Auto-create profile jika belum ada (untuk OAuth users)
            await ensureProfileExists(session.user.id, session.user.email || '');
            setStatus('success');
          } else {
            setTimeout(async () => {
              const { data: { session: delayedSession } } = await supabase.auth.getSession();
              if (delayedSession) {
                await ensureProfileExists(delayedSession.user.id, delayedSession.user.email || '');
                setStatus('success');
              } else {
                setStatus('error');
              }
            }, 1500);
          }
        } else {
          // 2. Jika tidak ada hash, tapi ada email param, berarti user baru daftar dan butuh form OTP
          if (emailParam) {
            setStatus('otp_input');
          } else {
            // Cek apakah sebenarnya dia sudah login
            const { data: { session } } = await supabase.auth.getSession();
            if (session) setStatus('success');
            else router.push('/login');
          }
        }
      }
    };

    checkVerification();
  }, [router, emailParam]);

  // Helper function untuk memastikan profile exists
  const ensureProfileExists = async (userId: string, email: string) => {
    try {
      // Cek apakah profile sudah ada
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', userId)
        .single();

      // Jika belum ada, buat profile baru
      if (!existingProfile) {
        const { error: insertError } = await supabase
          .from('profiles')
          .insert({
            id: userId,
            role: 'owner', // Default role, bisa disesuaikan
          });

        if (insertError && !insertError.message.includes('duplicate')) {
          console.error('Error creating profile:', insertError);
        }
      }
    } catch (error) {
      console.error('Error ensuring profile exists:', error);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailParam || otp.length < 6) return;
    
    setVerifying(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: emailParam,
        token: otp,
        type: 'signup'
      });

      if (error) throw error;
      
      if (data.session || data.user) {
        toast.success('Email berhasil divallidasi!');
        setStatus('success');
      }
    } catch (err: any) {
      toast.error('Kode tidak valid atau kadaluarsa.');
    } finally {
      setVerifying(false);
    }
  };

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

        {status === 'otp_input' && (
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
              <KeyRound className="w-10 h-10" />
            </div>
            <h1 className="text-2xl font-bold text-secondary mb-2">Verifikasi Email Anda</h1>
            <p className="text-gray-500 mb-8 text-sm">
              Kami telah mengirimkan tautan dan 6 digit kode OTP ke <br/><strong className="text-secondary">{emailParam}</strong>. <br/>
              Silakan periksa kotak masuk atau spam Anda.
            </p>
            
            <form onSubmit={handleVerifyOtp} className="w-full space-y-4">
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Masukkan 6 Digit OTP"
                className="w-full text-center tracking-[0.5em] text-2xl py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none font-bold"
              />
              <button 
                type="submit"
                disabled={verifying || otp.length < 6}
                className="w-full flex items-center justify-center gap-2 py-4 bg-primary text-white rounded-2xl font-bold text-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
              >
                {verifying ? 'MEMERIKSA KODE...' : 'VERIFIKASI KODE'} <ArrowRight size={20} />
              </button>
            </form>
            
            <div className="mt-8 text-sm text-gray-400">
              Menghadapi masalah? <Link href="/login" className="text-primary font-bold hover:underline">Kembali ke Login</Link>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>}>
      <VerifyContent />
    </Suspense>
  );
}
