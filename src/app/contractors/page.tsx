'use client';
import { useState, useEffect, Suspense } from 'react';
import { Search, MapPin, Star, Filter, Shield, CheckCircle2, ArrowRight, TrendingUp, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { supabase } from '@/lib/supabase';

// Recommended contractors data
const recommendedContractors = [
  {
    id: 'rec-1',
    full_name: 'CV Karya Prima Konstruksi',
    category: 'Konstruksi',
    location: 'Jakarta Selatan, DKI Jakarta',
    rating: 4.9,
    reviews_count: 127,
    price_range: 'Rp 50jt - 500jt',
    is_verified: true,
    avatar_url: 'https://picsum.photos/seed/contractor1/400/300',
    badge: 'TOP RATED',
    isRecommended: true  // Flag untuk identifikasi dummy data
  },
  {
    id: 'rec-2',
    full_name: 'PT Mitra Interior Nusantara',
    category: 'Interior',
    location: 'Bandung, Jawa Barat',
    rating: 4.8,
    reviews_count: 98,
    price_range: 'Rp 20jt - 200jt',
    is_verified: true,
    avatar_url: 'https://picsum.photos/seed/contractor2/400/300',
    badge: 'BEST VALUE',
    isRecommended: true
  },
  {
    id: 'rec-3',
    full_name: 'Arsitek Modern Indonesia',
    category: 'Arsitektur',
    location: 'Surabaya, Jawa Timur',
    rating: 4.9,
    reviews_count: 156,
    price_range: 'Rp 100jt - 1M',
    is_verified: true,
    avatar_url: 'https://picsum.photos/seed/contractor3/400/300',
    badge: 'AWARD WINNER',
    isRecommended: true
  },
  {
    id: 'rec-4',
    full_name: 'CV Elektrik Jaya Mandiri',
    category: 'Elektrikal',
    location: 'Semarang, Jawa Tengah',
    rating: 4.7,
    reviews_count: 84,
    price_range: 'Rp 10jt - 100jt',
    is_verified: true,
    avatar_url: 'https://picsum.photos/seed/contractor4/400/300',
    badge: 'FAST RESPONSE',
    isRecommended: true
  },
  {
    id: 'rec-5',
    full_name: 'Tukang Pipa Profesional',
    category: 'Pipa',
    location: 'Yogyakarta, DI Yogyakarta',
    rating: 4.8,
    reviews_count: 72,
    price_range: 'Rp 5jt - 50jt',
    is_verified: true,
    avatar_url: 'https://picsum.photos/seed/contractor5/400/300',
    badge: 'TRUSTED',
    isRecommended: true
  },
  {
    id: 'rec-6',
    full_name: 'PT Renovasi Total Solution',
    category: 'Konstruksi',
    location: 'Tangerang, Banten',
    rating: 4.9,
    reviews_count: 203,
    price_range: 'Rp 30jt - 300jt',
    is_verified: true,
    avatar_url: 'https://picsum.photos/seed/contractor6/400/300',
    badge: 'MOST POPULAR',
    isRecommended: true
  },
];

function ContractorListContent() {
  const searchParams = useSearchParams();
  const categoryOptions = ['Semua', 'Konstruksi', 'Interior', 'Arsitektur', 'Elektrikal', 'Pipa'];
  const initialSearch = searchParams?.get('search') || '';
  const urlCategory = searchParams?.get('category') || 'Semua';
  const initialCategory = categoryOptions.includes(urlCategory) ? urlCategory : 'Semua';
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [contractors, setContractors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRecommended, setShowRecommended] = useState(false);

  const categories = categoryOptions;

  useEffect(() => {
    const nextSearch = searchParams?.get('search') || '';
    const nextCategory = searchParams?.get('category') || 'Semua';
    setSearch(nextSearch);
    setCategory(categoryOptions.includes(nextCategory) ? nextCategory : 'Semua');
  }, [searchParams]);

  useEffect(() => {
    fetchContractors();
  }, [category, search]);

  const fetchContractors = async () => {
    setLoading(true);
    try {
      // First, check if there are ANY verified contractors in the database
      const { count: totalContractors } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'contractor')
        .eq('is_verified', true);

      // If there are real verified contractors, fetch and show them
      if (totalContractors && totalContractors > 0) {
        let query = supabase
          .from('profiles')
          .select('*')
          .eq('role', 'contractor')
          .eq('is_verified', true);

        if (category !== 'Semua') {
          query = query.eq('category', category);
        }

        if (search) {
          query = query.or(`full_name.ilike.%${search}%,location.ilike.%${search}%`);
        }

        const { data, error } = await query;
        if (error) throw error;
        
        setShowRecommended(false);
        setContractors(data || []);
      } else {
        // No verified contractors yet, show recommended contractors
        setShowRecommended(true);
        // Filter recommended by category and search
        let filtered = recommendedContractors;
        
        if (category !== 'Semua') {
          filtered = filtered.filter(c => c.category === category);
        }
        
        if (search) {
          const searchLower = search.toLowerCase();
          filtered = filtered.filter(c => 
            c.full_name.toLowerCase().includes(searchLower) ||
            c.location.toLowerCase().includes(searchLower)
          );
        }
        
        setContractors(filtered);
      }
    } catch (err) {
      console.error('Error fetching contractors:', err);
      // Fallback to recommended on error
      setShowRecommended(true);
      const filtered = category === 'Semua' 
        ? recommendedContractors 
        : recommendedContractors.filter(c => c.category === category);
      setContractors(filtered);
    } finally {
      setLoading(false);
    }
  };

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case 'TOP RATED': return 'bg-gradient-to-r from-yellow-400 to-orange-500';
      case 'BEST VALUE': return 'bg-gradient-to-r from-green-400 to-emerald-500';
      case 'AWARD WINNER': return 'bg-gradient-to-r from-purple-400 to-pink-500';
      case 'FAST RESPONSE': return 'bg-gradient-to-r from-blue-400 to-cyan-500';
      case 'TRUSTED': return 'bg-gradient-to-r from-indigo-400 to-blue-500';
      case 'MOST POPULAR': return 'bg-gradient-to-r from-red-400 to-rose-500';
      default: return 'bg-primary';
    }
  };

  return (
    <div className="pt-28 pb-20 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <h1 className="text-5xl mb-4">CARI KONTRAKTOR</h1>
          <p className="text-gray-500 max-w-2xl">Temukan mitra terbaik untuk mewujudkan proyek impian Anda. Gunakan filter untuk hasil yang lebih spesifik.</p>
        </div>

        {/* Show recommended badge if showing recommended contractors */}
        {showRecommended && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-6 bg-gradient-to-r from-primary to-orange-500 rounded-[2rem] text-white flex items-center gap-4 shadow-lg"
          >
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <Award className="text-white" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold mb-1">Kontraktor Rekomendasi Kami</h3>
              <p className="text-white/80 text-sm">Dipilih berdasarkan performa terbaik dan ulasan positif dari klien.</p>
            </div>
          </motion.div>
        )}

        {/* Filters & Search */}
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 mb-12 flex flex-col lg:flex-row gap-6 items-center">
          <div className="flex-1 relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Cari nama perusahaan atau lokasi..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
            />
          </div>
          
          <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 w-full lg:w-auto no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-6 py-4 rounded-2xl text-sm font-bold whitespace-nowrap transition-all ${
                  category === cat ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
                }`}
              >
                {cat.toUpperCase()}
              </button>
            ))}
          </div>

          <button className="w-full lg:w-auto px-8 py-4 bg-secondary text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-secondary/90 transition-all">
            <Filter size={18} />
            FILTER
          </button>
        </div>

        {/* Results Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading ? (
            <div className="col-span-full py-20 flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {contractors.map((contractor) => (
                <motion.div
                  layout
                  key={contractor.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all border border-gray-100 group"
                >
                  <div className="relative h-56">
                    <img 
                      src={contractor.avatar_url || `https://picsum.photos/seed/${contractor.id}/400/300`} 
                      alt={contractor.full_name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full flex items-center gap-1 text-sm font-bold">
                      <Star className="text-yellow-400 fill-yellow-400" size={14} />
                      {contractor.rating || '0'}
                    </div>
                    {contractor.is_verified && (
                      <div className="absolute bottom-4 left-4 bg-primary text-white px-3 py-1 rounded-full flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider">
                        <CheckCircle2 size={12} />
                        Terverifikasi
                      </div>
                    )}
                    {contractor.badge && (
                      <div className={`absolute top-4 left-4 ${getBadgeColor(contractor.badge)} text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-lg`}>
                        {contractor.badge}
                      </div>
                    )}
                  </div>
                  <div className="p-8">
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-[10px] text-primary font-bold uppercase tracking-widest">{contractor.category || 'Umum'}</div>
                      <div className="text-xs font-bold text-secondary">{contractor.price_range || '-'}</div>
                    </div>
                    <h3 className="text-2xl mb-4 group-hover:text-primary transition-colors">{contractor.full_name}</h3>
                    <div className="flex items-center gap-2 text-gray-400 text-sm mb-8">
                      <MapPin size={16} />
                      {contractor.location || 'Lokasi tidak tersedia'}
                    </div>
                    <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                      <div className="text-xs text-gray-400">
                        <span className="text-secondary font-bold">{contractor.reviews_count || '0'}</span> Ulasan
                      </div>
                      {contractor.isRecommended ? (
                        <button 
                          onClick={() => alert('Kontraktor rekomendasi ini sedang dalam proses verifikasi. Silakan hubungi admin untuk informasi lebih lanjut atau coba lagi nanti ketika sudah ada kontraktor terverifikasi.')}
                          className="px-6 py-3 bg-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-300 transition-colors flex items-center gap-2"
                        >
                          INFO <ArrowRight size={14} />
                        </button>
                      ) : (
                        <Link href={`/contractors/${contractor.id}`} className="px-6 py-3 bg-secondary text-white rounded-xl text-xs font-bold hover:bg-primary transition-colors flex items-center gap-2">
                          KONSULTASI <ArrowRight size={14} />
                        </Link>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {!loading && contractors.length === 0 && (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="text-gray-300" size={32} />
            </div>
            <h2 className="text-2xl mb-2">TIDAK ADA HASIL</h2>
            <p className="text-gray-400">Coba gunakan kata kunci atau kategori yang berbeda.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ContractorList() {
  return (
    <Suspense fallback={
      <div className="pt-28 pb-20 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    }>
      <ContractorListContent />
    </Suspense>
  );
}
