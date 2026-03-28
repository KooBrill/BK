'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  MapPin, 
  Star, 
  CheckCircle2, 
  MessageSquare,
  Hammer
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';

import { supabase } from '@/lib/supabase';

export default function ContractorDetail() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  
  const [contractor, setContractor] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContractor();
  }, [id]);

  const fetchContractor = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .eq('role', 'contractor')
        .single();

      if (error) throw error;
      setContractor(data);
    } catch (err) {
      console.error('Error fetching contractor detail:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!contractor) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4 text-center">
        <h2 className="text-3xl mb-4">KONTRAKTOR TIDAK DITEMUKAN</h2>
        <p className="text-gray-500 mb-8">Maaf, kontraktor yang Anda cari tidak tersedia atau belum diverifikasi.</p>
        <button onClick={() => router.back()} className="px-8 py-4 bg-primary text-white rounded-2xl font-bold">KEMBALI</button>
      </div>
    );
  }

  return (
    <div className="pt-24 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button onClick={() => router.back()} className="inline-flex items-center gap-2 text-gray-400 hover:text-primary transition-colors mb-8 group">
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-bold uppercase tracking-wider">Kembali</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column - Main Info */}
          <div className="lg:col-span-2 space-y-12">
            <section className="bg-white rounded-[3rem] border border-gray-100 p-10 overflow-hidden relative shadow-sm">
              <div className="flex flex-col md:flex-row gap-10 items-start">
                <div className="w-40 h-40 rounded-[2rem] bg-gray-50 flex items-center justify-center shrink-0 shadow-inner overflow-hidden border border-gray-100">
                  {contractor.avatar_url ? (
                    <img src={contractor.avatar_url} alt={contractor.full_name} className="w-full h-full object-cover" />
                  ) : (
                    <Hammer size={48} className="text-gray-300" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-4 mb-4">
                    <span className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest bg-primary/10 text-primary">
                      {contractor.category || 'Kontraktor Umum'}
                    </span>
                    {contractor.is_verified && (
                      <span className="text-primary flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest pr-4">
                        <CheckCircle2 size={16} /> Terverifikasi
                      </span>
                    )}
                  </div>
                  <h1 className="text-4xl md:text-5xl mb-4 font-medium tracking-tight text-secondary">{contractor.full_name}</h1>
                  <div className="flex items-center gap-2 text-gray-500 text-sm mb-6 font-medium">
                    <MapPin size={18} className="text-primary" />
                    {contractor.location || 'Lokasi tidak tersedia'}
                  </div>
                  <div className="flex gap-6 border-t border-gray-100 pt-6">
                    <div>
                      <span className="block text-3xl font-bold text-secondary flex items-center gap-2">
                        {contractor.rating || '0'} <Star className="text-yellow-400 fill-yellow-400" size={24} />
                      </span>
                      <span className="text-xs text-gray-400 uppercase tracking-widest font-bold">Total Rating</span>
                    </div>
                    <div>
                      <span className="block text-3xl font-bold text-secondary">
                        {contractor.reviews_count || '0'}
                      </span>
                      <span className="text-xs text-gray-400 uppercase tracking-widest font-bold">Ulasan Klien</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-white rounded-[3rem] border border-gray-100 p-10 shadow-sm">
              <h2 className="text-2xl mb-8 font-medium uppercase tracking-tight">TENTANG KAMI</h2>
              <div className="prose prose-lg text-gray-500 max-w-none">
                {contractor.bio ? (
                  <p className="whitespace-pre-line leading-relaxed">{contractor.bio}</p>
                ) : (
                  <p className="italic text-gray-400">Kontraktor ini belum menambahkan deskripsi untuk profilnya.</p>
                )}
              </div>
            </section>
          </div>

          {/* Right Column - Sidebar Info & CTAs */}
          <div className="space-y-8">
            <div className="bg-secondary text-white rounded-[3rem] p-10 shadow-2xl relative overflow-hidden text-center flex flex-col items-center">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
              
              <h2 className="text-2xl mb-2 font-medium uppercase tracking-tight">Tertarik bekerja sama?</h2>
              <p className="text-white/60 mb-10 text-sm">Konsultasikan kebutuhan proyek impian Anda dengan ahlinya hari ini.</p>
              
              <Link 
                href={`/project/new?contractor=${contractor.id}`} 
                className="w-full py-5 bg-primary text-white rounded-2xl font-bold text-sm tracking-wider hover:bg-white hover:text-primary transition-all flex items-center justify-center gap-2 shadow-xl shadow-primary/20 mb-4"
              >
                KONSULTASI SEKARANG
              </Link>
              
              <Link href="/chat" className="w-full py-4 bg-white/10 text-white rounded-2xl font-bold text-sm hover:bg-white/20 transition-all flex items-center justify-center gap-2">
                <MessageSquare size={18} /> TINGGALKAN PESAN
              </Link>
            </div>

            <div className="bg-white rounded-[3rem] border border-gray-100 p-10 shadow-sm">
              <h2 className="text-xl mb-6 font-medium uppercase tracking-tight">INFORMASI KONTAK</h2>
              <div className="space-y-6">
                 {contractor.phone && (
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Nomor Telepon</span>
                    <span className="text-secondary font-medium">{contractor.phone}</span>
                  </div>
                 )}
                 <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Target Anggaran</span>
                    <span className="text-primary font-bold">{contractor.price_range || 'Bervariasi'}</span>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
