'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Hammer, ArrowLeft, Mail, Lock, User, Phone, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { toast } from 'react-hot-toast';

export default function RegisterPage() {
  const [userType, setUserType] = useState<'owner' | 'contractor'>('owner');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      toast.error('Kata sandi minimal harus 8 karakter.');
      return;
    }
    if (phone.length < 10) {
      toast.error('Nomor telepon tidak valid (minimal 10 angka).');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Sign up user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${typeof window !== 'undefined' ? window.location.origin : ''}/verify`,
          data: {
            first_name: firstName,
            last_name: lastName,
            phone,
            role: userType
          }
        }
      });

      if (authError) throw authError;

      console.log('✅ Signup response:', authData); // Debug log

      if (authData.user) {
        // Cek apakah email sudah terconfirm otomatis atau butuh verifikasi
        if (authData.user.confirmed_at) {
          toast.success('Pendaftaran berhasil! Email sudah terverifikasi.');
          setTimeout(() => {
            router.push('/dashboard');
          }, 2000);
        } else {
          // Email belum confirmed, butuh OTP
          toast.success('Pendaftaran berhasil! Silakan periksa email Anda untuk kode OTP.');
          console.log('📧 Email OTP dikirim ke:', email); // Debug log
          setTimeout(() => {
            router.push(`/verify?email=${encodeURIComponent(email)}`);
          }, 2000);
        }
      }
    } catch (err: any) {
      console.error('❌ Signup error:', err); // Debug log
      setError(err.message || 'Gagal mendaftar. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: 'google' | 'github') => {
    try {
      setError(null);
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${typeof window !== 'undefined' ? window.location.origin : ''}/verify`,
        },
      });
      if (error) throw error;
    } catch (err: any) {
      setError(`Gagal mendaftar dengan ${provider}: ${err.message}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-row-reverse">
      {/* Left Side - Form */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-12 lg:px-20 bg-white py-12">
        <div className="max-w-md w-full mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 mb-8 group">
            <ArrowLeft className="text-gray-400 group-hover:text-primary transition-colors" size={20} />
            <span className="text-sm font-medium text-gray-500 group-hover:text-primary transition-colors">Kembali ke Beranda</span>
          </Link>

          <div className="mb-8">
            <div className="w-12 h-12 bg-primary flex items-center justify-center rounded-xl mb-6">
              <Hammer className="text-white w-7 h-7" />
            </div>
            <h1 className="text-4xl mb-2">BUAT AKUN BARU</h1>
            <p className="text-gray-500">Bergabunglah dengan ribuan pengguna lainnya di BangunKarya.</p>
          </div>

          {/* User Type Selector */}
          <div className="flex p-1 bg-gray-50 rounded-2xl mb-8 border border-gray-100">
            <button
              onClick={() => setUserType('owner')}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${userType === 'owner' ? 'bg-white text-primary shadow-sm' : 'text-gray-400 hover:text-secondary'}`}
            >
              PEMILIK PROYEK
            </button>
            <button
              onClick={() => setUserType('contractor')}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${userType === 'contractor' ? 'bg-white text-primary shadow-sm' : 'text-gray-400 hover:text-secondary'}`}
            >
              KONTRAKTOR
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-medium">
                {error}
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-secondary mb-2 uppercase tracking-widest">Nama Depan</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="block w-full px-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
                  placeholder="Budi"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-secondary mb-2 uppercase tracking-widest">Nama Belakang</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="block w-full px-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
                  placeholder="Santoso"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-secondary mb-2 uppercase tracking-widest">Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-11 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
                  placeholder="nama@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-secondary mb-2 uppercase tracking-widest">No. Telepon</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                  <Phone size={18} />
                </div>
                <input
                  type="tel"
                  required
                  minLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="block w-full pl-11 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
                  placeholder="+62 812..."
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-secondary mb-2 uppercase tracking-widest">Kata Sandi</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-start">
              <input
                id="terms"
                type="checkbox"
                required
                className="h-4 w-4 mt-1 text-primary focus:ring-primary border-gray-300 rounded cursor-pointer"
              />
              <label htmlFor="terms" className="ml-2 block text-xs text-gray-500 leading-relaxed">
                Saya menyetujui <Link href="/terms" className="text-primary font-bold hover:underline">Syarat & Ketentuan</Link> serta <Link href="/privacy" className="text-primary font-bold hover:underline">Kebijakan Privasi</Link> BangunKarya.
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'MENDAFTAR...' : 'DAFTAR SEKARANG'}
            </button>
          </form>

          <div className="mt-8 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-400 uppercase tracking-widest text-xs font-bold">Atau daftar dengan</span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4">
            <button 
              onClick={() => handleOAuth('google')}
              className="flex items-center justify-center gap-3 py-3 px-4 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-colors font-bold text-sm"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Google
            </button>
            <button 
              onClick={() => handleOAuth('github')}
              className="flex items-center justify-center gap-3 py-3 px-4 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-colors font-bold text-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.02c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A4.8 4.8 0 0 0 8 18v4"></path></svg>
              GitHub
            </button>
          </div>

          <p className="mt-8 text-center text-gray-500">
            Sudah punya akun? <Link href="/login" className="text-primary font-bold hover:underline">Masuk di sini</Link>
          </p>
        </div>
      </div>

      {/* Right Side - Features */}
      <div className="hidden lg:flex flex-1 bg-secondary relative overflow-hidden p-20 flex-col justify-center">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/10 rounded-full -mr-96 -mt-96 blur-3xl"></div>
        
        <div className="relative z-10 max-w-lg">
          <h2 className="text-5xl text-white mb-12 leading-tight">MENGAPA MEMILIH <br />BANGUNKARYA?</h2>
          
          <div className="space-y-10">
            {[
              { title: 'Verifikasi Ketat', desc: 'Setiap kontraktor melewati proses verifikasi identitas dan rekam jejak yang ketat.', icon: <CheckCircle2 className="text-primary" /> },
              { title: 'Sistem Escrow', desc: 'Dana Anda aman di sistem kami dan hanya cair setelah progress proyek disetujui.', icon: <CheckCircle2 className="text-primary" /> },
              { title: 'Transparansi Penuh', desc: 'Pantau progress proyek, biaya, dan timeline secara real-time melalui dashboard.', icon: <CheckCircle2 className="text-primary" /> },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + (i * 0.1) }}
                className="flex gap-6"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center shrink-0">
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-xl text-white mb-2">{feature.title}</h3>
                  <p className="text-white/50 leading-relaxed">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
