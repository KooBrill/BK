'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, MessageSquare, Star, DollarSign, Clock, CheckCircle2, ArrowRight, MapPin, Hammer, User } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import OnboardingTour from '@/components/OnboardingTour';

const contractorSteps = [
  {
    icon: '👋',
    title: 'Selamat Datang, Kontraktor!',
    description: 'Selamat bergabung di BangunKarya! Platform ini menghubungkan Anda dengan pemilik proyek yang membutuhkan keahlian konstruksi Anda.',
  },
  {
    icon: '📝',
    title: 'Lengkapi Profil Anda',
    description: 'Langkah pertama: lengkapi profil Anda di menu "Profil". Tambahkan foto, kategori spesialisasi, lokasi, dan bio. Profil lengkap lebih mudah dipercaya klien.',
  },
  {
    icon: '🖼️',
    title: 'Upload Foto Portfolio',
    description: 'Di halaman Profil, scroll ke bawah untuk upload foto hasil pekerjaan Anda. Portfolio yang menarik meningkatkan peluang mendapat proyek baru!',
  },
  {
    icon: '✅',
    title: 'Proses Verifikasi',
    description: 'Setelah profil lengkap, Admin akan memverifikasi akun Anda. Kontraktor terverifikasi mendapat badge khusus dan lebih dipercaya oleh pemilik proyek.',
  },
  {
    icon: '📬',
    title: 'Terima Permintaan Proyek',
    description: 'Cek menu "Permintaan" secara berkala. Di sana Anda bisa melihat proyek yang ditawarkan klien, lalu terima atau tolak sesuai kapasitas Anda.',
  },
  {
    icon: '📈',
    title: 'Update Progress Proyek',
    description: 'Untuk setiap proyek aktif, selalu update progress pengerjaan agar klien bisa memantau. Ini meningkatkan kepercayaan dan rating Anda di platform.',
  },
];


export default function ContractorDashboard() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState([
    { name: 'Proyek Aktif', value: '0', icon: <Briefcase />, color: 'bg-orange-500' },
    { name: 'Pesan Baru', value: '0', icon: <MessageSquare />, color: 'bg-blue-500' },
    { name: 'Rating', value: '0', icon: <Star />, color: 'bg-yellow-500' },
    { name: 'Total Proyek', value: '0', icon: <CheckCircle2 />, color: 'bg-green-500' },
  ]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Fetch Profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();
      
      setProfile(profileData);

      // Fetch Projects
      const { data: projectsData, error: projectsError } = await supabase
        .from('projects')
        .select('*, profiles!owner_id(full_name)')
        .eq('contractor_id', session.user.id)
        .order('created_at', { ascending: false });

      if (projectsError) throw projectsError;
      
      setProjects(projectsData || []);

      // Update Stats
      setStats([
        { name: 'Proyek Aktif', value: projectsData?.filter(p => p.status === 'on_progress').length.toString() || '0', icon: <Briefcase />, color: 'bg-orange-500' },
        { name: 'Pesan Baru', value: '0', icon: <MessageSquare />, color: 'bg-blue-500' },
        { name: 'Rating', value: profileData?.rating?.toString() || '0', icon: <Star />, color: 'bg-yellow-500' },
        { name: 'Total Proyek', value: projectsData?.length.toString() || '0', icon: <CheckCircle2 />, color: 'bg-green-500' },
      ]);

    } catch (err) {
      console.error('Error fetching contractor data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'on_progress': return 'Berjalan';
      case 'completed': return 'Selesai';
      case 'planning': return 'Perencanaan';
      default: return status;
    }
  };

  return (
    <div className="space-y-8">
      <OnboardingTour tourKey="onboarding_contractor" steps={contractorSteps} />
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl mb-2 uppercase tracking-tight">HALO, {profile?.full_name || 'KONTRAKTOR'}!</h1>
          <p className="text-gray-500">Berikut adalah ringkasan proyek dan performa Anda hari ini.</p>
        </div>
        <div className="flex gap-4">
          <Link href="/contractor/profile" className="px-8 py-4 bg-gray-100 text-secondary rounded-2xl font-bold hover:bg-gray-200 transition-all hidden md:block">
            PENGATURAN PROFIL
          </Link>
          <Link href="/contractor/projects" className="px-8 py-4 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all">
            LIHAT SEMUA PROYEK
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 ${stat.color} text-white rounded-2xl flex items-center justify-center shadow-lg shadow-current/20`}>
                {stat.icon}
              </div>
              <div>
                <div className="text-2xl font-display">{stat.value}</div>
                <div className="text-xs text-gray-400 font-bold uppercase tracking-wider">{stat.name}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Projects */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-medium">PROYEK BERJALAN</h2>
            <Link href="/contractor/projects" className="text-primary font-bold text-sm hover:underline">LIHAT SEMUA</Link>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            {loading ? (
              <div className="bg-white p-20 rounded-[2rem] border border-gray-100 flex justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
              </div>
            ) : projects.length === 0 ? (
              <div className="bg-white p-20 rounded-[2rem] border border-gray-100 text-center">
                <Briefcase className="text-gray-200 mx-auto mb-4" size={48} />
                <p className="text-gray-400">Belum ada proyek yang ditugaskan kepada Anda.</p>
              </div>
            ) : (
              projects.map((project) => (
                <motion.div
                  key={project.id}
                  whileHover={{ x: 10 }}
                  className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm group"
                >
                  <div className="flex flex-col md:flex-row justify-between gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          project.status === 'on_progress' ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-green-600'
                        }`}>
                          {getStatusLabel(project.status)}
                        </span>
                        <span className="text-xs text-gray-400 font-medium">
                          Deadline: {project.deadline ? new Date(project.deadline).toLocaleDateString('id-ID') : '-'}
                        </span>
                      </div>
                      <h3 className="text-xl mb-1 group-hover:text-primary transition-colors">{project.title}</h3>
                      <p className="text-sm text-gray-500 mb-6 flex items-center gap-2">
                        <User size={14} />
                        Klien: <span className="text-secondary font-bold">{project.profiles?.full_name || 'Pemilik'}</span>
                      </p>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-gray-400 uppercase tracking-widest">Progress Pengerjaan</span>
                          <span className="text-secondary">{project.progress}%</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${project.progress}%` }}
                            className="h-full bg-primary"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Link href={`/project/${project.id}`} className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-primary group-hover:text-white transition-all">
                        <ArrowRight size={20} />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* New Requests / Quick Actions */}
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8">
          <h2 className="text-2xl mb-8 font-medium uppercase tracking-tight">AKSI CEPAT</h2>
          <div className="space-y-4">
            <Link href="/chat" className="flex items-center gap-4 p-5 rounded-3xl bg-blue-50 border border-blue-100 hover:bg-blue-100 transition-all group">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-500 shadow-sm group-hover:scale-110 transition-transform">
                <MessageSquare size={24} />
              </div>
              <div>
                <h4 className="font-bold text-blue-900">Pesan Masuk</h4>
                <p className="text-xs text-blue-700">Cek pesan dari klien potensial</p>
              </div>
            </Link>
            
            <div className="p-5 rounded-3xl bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-secondary shadow-sm">
                  <Star size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-secondary">Rating Anda</h4>
                  <p className="text-xs text-gray-500">Berdasarkan ulasan klien</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-2xl font-display text-yellow-500">
                {profile?.rating || '0'} <Star size={20} fill="currentColor" />
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-primary/5 border border-primary/10">
              <h4 className="font-bold text-primary mb-2">Tips Performa</h4>
              <p className="text-xs text-primary/70 leading-relaxed">
                Update progress proyek Anda secara berkala untuk meningkatkan kepercayaan klien dan mendapatkan rating lebih tinggi.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
