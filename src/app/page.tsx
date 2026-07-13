'use client';
import { motion } from 'framer-motion';
import { Search, MapPin, Star, Shield, Clock, CheckCircle2, ArrowRight, Play, Hammer } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function LandingPage() {
  const router = useRouter();
  const [stats, setStats] = useState({ projects: 0, contractors: 0, cities: 0 });
  const [featuredContractors, setFeaturedContractors] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      router.push(`/contractors?search=${encodeURIComponent(query)}`);
    } else {
      router.push('/contractors');
    }
  };

  useEffect(() => {
    fetchRealData();
  }, []);

  const fetchRealData = async () => {
    // 1. Fetch real project count (all time or completed)
    const { count: projectCount } = await supabase
      .from('projects')
      .select('*', { count: 'exact', head: true });
      
    // 2. Fetch total verified contractors count
    const { count: contractorCount } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'contractor')
      .eq('is_verified', true);

    // 3. Fetch unique cities from contractor locations
    const { data: contractors } = await supabase
      .from('profiles')
      .select('location')
      .eq('role', 'contractor')
      .not('location', 'is', null);

    // Extract unique cities
    const uniqueCities = new Set<string>();
    contractors?.forEach(contractor => {
      if (contractor.location) {
        const city = contractor.location.split(',')[0].trim();
        if (city) uniqueCities.add(city);
      }
    });
      
    setStats({ 
      projects: projectCount || 0, 
      contractors: contractorCount || 0,
      cities: uniqueCities.size || 0
    });

    // 4. Fetch top 3 featured contractors by highest rating natively
    const { data: topContractors } = await supabase
      .from('profiles')
      .select('id, full_name, category, avatar_url, rating')
      .eq('role', 'contractor')
      .eq('is_verified', true)
      .order('rating', { ascending: false })
      .limit(3);

    setFeaturedContractors(topContractors || []);
  };

  const categories = [
    { name: 'Renovasi', icon: '🏠', desc: 'Pemeliharaan Struktur', filter: 'Konstruksi' },
    { name: 'Bangun Baru', icon: '🏗️', desc: 'Sipil Dasar', filter: 'Konstruksi' },
    { name: 'Interior', icon: '🛋️', desc: 'Desain Ruangan', filter: 'Interior' },
    { name: 'Arsitek', icon: '📐', desc: 'Konsultan & Perancang', filter: 'Arsitektur' },
    { name: 'Listrik', icon: '⚡', desc: 'Instalasi Elektrikal', filter: 'Elektrikal' },
    { name: 'Pipa', icon: '🚰', desc: 'Sistem Plumbing', filter: 'Pipa' },
  ];

  return (
    <div className="pt-20">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-secondary">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://picsum.photos/seed/construction/1920/1080" 
            alt="Hero Background" 
            className="w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-secondary via-secondary/80 to-transparent"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 border border-primary/30 text-primary mb-6">
              <Shield size={14} />
              <span className="text-xs font-bold uppercase tracking-wider">Terverifikasi & Terpercaya</span>
            </div>
            <h1 className="text-6xl md:text-8xl text-white mb-6 leading-[0.9]">
              BANGUN IMPIAN <br />
              <span className="text-primary">TANPA RAGU</span>
            </h1>
            <p className="text-xl text-white/70 mb-10 max-w-xl leading-relaxed">
              Temukan ribuan kontraktor profesional yang telah melewati proses verifikasi ketat. Transparan, aman, dan berkualitas.
            </p>

            <form
              action="/contractors"
              method="get"
              onSubmit={handleSearch}
              className="flex flex-col sm:flex-row gap-4 mb-12"
            >
              <div className="flex-1 bg-white rounded-2xl p-2 flex items-center shadow-2xl">
                <div className="flex-1 flex items-center px-4 gap-3">
                  <Search className="text-gray-400" size={20} />
                  <input
                    type="text"
                    name="search"
                    placeholder="Cari layanan atau kontraktor..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full py-3 outline-none text-secondary font-medium"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-primary/90 transition-colors"
                >
                  CARI
                </button>
              </div>
            </form>

            <div className="flex items-center gap-8">
              <div className="flex -space-x-4">
                {[1, 2, 3].map((i) => (
                  <img 
                    key={i}
                    src={`https://ui-avatars.com/api/?name=User+${i}&background=random`} 
                    alt="User" 
                    className="w-12 h-12 rounded-full border-4 border-secondary"
                  />
                ))}
                <div className="w-12 h-12 rounded-full border-4 border-secondary bg-primary flex items-center justify-center text-white text-xs font-bold">
                  +{stats.contractors > 0 ? stats.contractors : 1}
                </div>
              </div>
              <div className="text-white/60 text-sm">
                <span className="text-white font-bold block">
                  {stats.projects > 0 ? `${stats.projects} Proyek` : '0 Proyek'} Telah Melalui Sistem Kami • 
                  {stats.cities > 0 ? ` ${stats.cities} Kota` : ' 0 Kota'} Terjangkau
                </span>
                Bergabunglah bersama komunitas awal kami.
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl mb-2">KATEGORI LAYANAN</h2>
              <p className="text-gray-500">Pilih layanan yang sesuai dengan kebutuhan proyek Anda</p>
            </div>
            <Link href="/contractors" className="text-primary font-bold flex items-center gap-2 hover:gap-3 transition-all">
              LIHAT SEMUA <ArrowRight size={20} />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                href={`/contractors?category=${encodeURIComponent(cat.filter)}`}
              >
                <motion.div
                  whileHover={{ y: -10 }}
                  className="p-8 rounded-3xl bg-gray-50 border border-gray-100 text-center hover:bg-white hover:shadow-xl hover:border-primary/20 transition-all cursor-pointer group h-full"
                >
                  <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{cat.icon}</div>
                  <h3 className="text-lg mb-1">{cat.name}</h3>
                  <p className="text-xs text-gray-400">{cat.desc}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Contractors */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-5xl mb-4">KONTRAKTOR UNGGULAN</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Kontraktor dengan rating tertinggi dan rekam jejak proyek yang luar biasa di platform kami.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredContractors.length > 0 ? featuredContractors.map((contractor) => (
              <motion.div
                key={contractor.id}
                whileHover={{ y: -10 }}
                className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all border border-gray-100"
              >
                <div className="relative h-64 bg-gray-50 flex items-center justify-center">
                  {contractor.avatar_url ? (
                    <img 
                      src={contractor.avatar_url} 
                      alt={contractor.full_name} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <Hammer size={48} className="text-gray-200" />
                  )}
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full flex items-center gap-1 text-sm font-bold shadow">
                    <Star className="text-yellow-400 fill-yellow-400" size={14} />
                    {contractor.rating || '0'}
                  </div>
                  <div className="absolute bottom-4 left-4 bg-primary text-white px-3 py-1 rounded-full flex items-center gap-1 text-xs font-bold uppercase tracking-wider shadow">
                    <CheckCircle2 size={12} />
                    Terverifikasi
                  </div>
                </div>
                <div className="p-8">
                  <div className="text-xs text-primary font-bold uppercase mb-2 tracking-widest">{contractor.category || 'Kontraktor Umum'}</div>
                  <h3 className="text-2xl mb-4">{contractor.full_name}</h3>
                  <div className="flex items-center gap-2 text-gray-400 text-sm mb-6">
                    <MapPin size={16} />
                    Terverifikasi oleh BangunKarya
                  </div>
                  <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                    <div className="text-sm text-gray-500">
                      <span className="text-secondary font-bold text-xs uppercase tracking-widest">KONTRAKTOR AKTIF</span>
                    </div>
                    <Link href={`/contractors/${contractor.id}`} className="px-6 py-2 bg-secondary text-white rounded-full text-xs font-bold hover:bg-primary transition-colors">
                      LIHAT PROFIL
                    </Link>
                  </div>
                </div>
              </motion.div>
            )) : (
              <div className="col-span-3 text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Shield size={24} className="text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-500">Belum ada kontraktor terverifikasi</h3>
                <p className="text-gray-400 mt-2">Daftar sekarang untuk menjadi kontraktor terverifikasi pertama kami!</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="relative">
              <div className="absolute -top-20 -left-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl"></div>
              <div className="relative z-10 rounded-[3rem] overflow-hidden shadow-2xl">
                <img 
                  src="/worker.png" 
                  alt="Worker" 
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-secondary/80 to-transparent flex items-end p-12">
                  <button className="w-20 h-20 bg-primary rounded-full flex items-center justify-center text-white hover:scale-110 transition-transform shadow-xl">
                    <Play fill="white" size={24} className="ml-1" />
                  </button>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-5xl mb-8 leading-tight">BAGAIMANA <br />KAMI BEKERJA?</h2>
              <div className="space-y-10">
                {[
                  { title: 'Cari & Bandingkan', desc: 'Temukan ribuan kontraktor berdasarkan kategori, lokasi, dan rating.', icon: <Search className="text-primary" /> },
                  { title: 'Konsultasi Gratis', desc: 'Hubungi kontraktor langsung melalui fitur chat untuk konsultasi awal.', icon: <MessageSquare className="text-primary" /> },
                  { title: 'Pembayaran Aman', desc: 'Dana Anda aman di sistem kami hingga proyek selesai sesuai kesepakatan.', icon: <Shield className="text-primary" /> },
                  { title: 'Pantau Proyek', desc: 'Dapatkan update progress proyek secara real-time melalui dashboard.', icon: <Clock className="text-primary" /> },
                ].map((step, i) => (
                  <div key={i} className="flex gap-6">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                      {step.icon}
                    </div>
                    <div>
                      <h3 className="text-xl mb-2">{step.title}</h3>
                      <p className="text-gray-500 leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-primary rounded-[3rem] p-12 md:p-20 relative overflow-hidden text-center">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full -ml-32 -mb-32"></div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              className="relative z-10"
            >
              <h2 className="text-5xl md:text-7xl text-white mb-8 leading-none">SIAP MEMULAI <br />PROYEK ANDA?</h2>
              <p className="text-white/80 text-xl mb-12 max-w-2xl mx-auto">
                Daftar sekarang sebagai pemilik proyek atau kontraktor dan nikmati kemudahan dalam membangun.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/register" className="px-12 py-5 bg-white text-primary hover:bg-gray-50 rounded-2xl font-bold text-lg transition-all shadow-xl uppercase tracking-wider">
                  MULAI SEKARANG
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}

function MessageSquare(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
