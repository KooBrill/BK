'use client';
import { useState, useEffect } from 'react';
import { Plus, Clock, CheckCircle2, AlertCircle, ArrowRight, Calendar, MapPin, Hammer } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import OnboardingTour from '@/components/OnboardingTour';

const ownerSteps = [
  {
    icon: '👋',
    title: 'Selamat Datang di BangunKarya!',
    description: 'Platform terpercaya untuk menghubungkan Anda dengan kontraktor konstruksi profesional dan terverifikasi di seluruh Indonesia.',
  },
  {
    icon: '🔍',
    title: 'Cari Kontraktor',
    description: 'Temukan kontraktor terbaik sesuai kebutuhan Anda di menu "Cari Kontraktor". Filter berdasarkan kategori, lokasi, dan lihat portofolio hasil kerja mereka.',
  },
  {
    icon: '📋',
    title: 'Buat Proyek',
    description: 'Klik tombol "Mulai Proyek Baru" untuk membuat proyek. Isi detail seperti judul, lokasi, anggaran, dan deadline. Proyek Anda akan langsung bisa dilihat kontraktor.',
  },
  {
    icon: '🤝',
    title: 'Tugaskan Kontraktor',
    description: 'Setelah proyek dibuat, Anda bisa menugaskan kontraktor terverifikasi langsung dari halaman detail proyek. Atau konsultasi langsung dari profil kontraktor.',
  },
  {
    icon: '📊',
    title: 'Pantau Progress',
    description: 'Pantau perkembangan proyek secara real-time dari dashboard ini. Lihat progress, anggaran, dan komunikasikan langsung dengan kontraktor via fitur Chat.',
  },
  {
    icon: '⭐',
    title: 'Beri Ulasan',
    description: 'Setelah proyek selesai, jangan lupa beri ulasan dan rating untuk kontraktor Anda. Ulasan Anda membantu pengguna lain menemukan kontraktor terbaik!',
  },
];


export default function OwnerDashboard() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    completed: 0
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    budget: '',
    deadline: '',
    location: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data, error } = await supabase
        .from('projects')
        .select('*, profiles!contractor_id(full_name)')
        .eq('owner_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      setProjects(data || []);
      setStats({
        total: data?.length || 0,
        active: data?.filter(p => p.status === 'on_progress' || p.status === 'planning').length || 0,
        completed: data?.filter(p => p.status === 'completed').length || 0
      });
    } catch (err) {
      console.error('Error fetching projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Anda belum login');

      const { error } = await supabase
        .from('projects')
        .insert({
          title: formData.title,
          description: formData.description,
          budget: formData.budget ? parseFloat(formData.budget) : 0,
          deadline: formData.deadline || null,
          location: formData.location,
          owner_id: session.user.id,
          status: 'planning',
          progress: 0
        });

      if (error) throw error;

      alert('Proyek berhasil dibuat!');
      setIsModalOpen(false);
      setFormData({ title: '', description: '', budget: '', deadline: '', location: '' });
      fetchProjects();
    } catch (err: any) {
      alert('Gagal membuat proyek: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on_progress': return 'text-blue-500 bg-blue-50';
      case 'completed': return 'text-green-500 bg-green-50';
      case 'planning': return 'text-orange-500 bg-orange-50';
      case 'pending_contractor': return 'text-yellow-600 bg-yellow-50';
      case 'cancelled': return 'text-red-500 bg-red-50';
      default: return 'text-gray-500 bg-gray-50';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'on_progress': return 'Berjalan';
      case 'completed': return 'Selesai';
      case 'planning': return 'Perencanaan';
      case 'pending_contractor': return 'Menunggu Konfirmasi';
      case 'cancelled': return 'Dibatalkan';
      default: return status;
    }
  };

  return (
    <div className="pt-28 pb-20 bg-gray-50 min-h-screen relative">
      <OnboardingTour tourKey="onboarding_owner" steps={ownerSteps} />
      
      {/* Create Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[2.5rem] p-8 max-w-2xl w-full shadow-2xl overflow-y-auto max-h-[90vh]"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-medium">Buat Proyek Baru</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all">✕</button>
            </div>
            <form onSubmit={handleCreateProject} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Judul Proyek *</label>
                <input 
                  type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                  placeholder="Contoh: Renovasi Dapur Minimalis" className="w-full p-4 bg-gray-50 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Deskripsi Kebutuhan</label>
                <textarea 
                  rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                  placeholder="Jelaskan secara detail apa saja yang ingin dibangun..." className="w-full p-4 bg-gray-50 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-primary/20 outline-none text-sm resize-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Lokasi Proyek</label>
                  <input 
                    type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})}
                    placeholder="Kota, Provinsi" className="w-full p-4 bg-gray-50 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Anggaran Maksimal (IDR)</label>
                  <input 
                    type="number" value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})}
                    placeholder="50000000" className="w-full p-4 bg-gray-50 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Target Selesai</label>
                <input 
                  type="date" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})}
                  className="w-full p-4 bg-gray-50 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                />
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-gray-50">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100">Batal</button>
                <button type="submit" disabled={submitting} className="px-8 py-3 rounded-xl font-bold bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20 disabled:opacity-50">
                  {submitting ? 'MENYIMPAN...' : 'POSTING PROYEK'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-5xl mb-2">PROYEK SAYA</h1>
            <p className="text-gray-500">Pantau progress dan kelola semua proyek konstruksi Anda.</p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="px-8 py-4 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all flex items-center gap-2">
            <Plus size={20} />
            MULAI PROYEK BARU
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-blue-50 rounded-2xl">
                <Clock className="text-blue-500" size={24} />
              </div>
              <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Total Proyek</span>
            </div>
            <div className="text-4xl font-medium">{stats.total}</div>
          </div>
          <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-orange-50 rounded-2xl">
                <AlertCircle className="text-orange-500" size={24} />
              </div>
              <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Proyek Berjalan</span>
            </div>
            <div className="text-4xl font-medium">{stats.active}</div>
          </div>
          <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-green-50 rounded-2xl">
                <CheckCircle2 className="text-green-500" size={24} />
              </div>
              <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Proyek Selesai</span>
            </div>
            <div className="text-4xl font-medium">{stats.completed}</div>
          </div>
        </div>

        {/* Projects List */}
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-gray-50 flex justify-between items-center">
            <h2 className="text-2xl font-medium">Proyek Saya</h2>
            <button className="text-sm font-bold text-primary hover:underline">Lihat Semua</button>
          </div>
          <div className="divide-y divide-gray-50">
            {loading ? (
              <div className="p-20 flex justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
              </div>
            ) : projects.length === 0 ? (
              <div className="p-20 text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="text-gray-300" size={24} />
                </div>
                <p className="text-gray-400">Belum ada proyek. Mulai konsultasi dengan kontraktor!</p>
                <Link href="/contractors" className="inline-block mt-4 text-primary font-bold hover:underline">Cari Kontraktor</Link>
              </div>
            ) : (
              projects.map((project) => (
                <motion.div 
                  key={project.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-8 hover:bg-gray-50 transition-colors group"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex-grow">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusColor(project.status)}`}>
                          {getStatusLabel(project.status)}
                        </span>
                        <span className="text-xs text-gray-400 font-medium">ID: #{project.id.slice(0, 8)}</span>
                      </div>
                      <h3 className="text-xl mb-2 group-hover:text-primary transition-colors">{project.title}</h3>
                      <div className="flex flex-wrap items-center gap-6 text-sm text-gray-400">
                        <div className="flex items-center gap-2">
                          <Hammer size={16} className="text-gray-300" />
                          <span className="text-secondary font-medium">{project.profiles?.full_name || 'Menunggu Kontraktor'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-gray-300" />
                          {project.location || 'Lokasi tidak diatur'}
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar size={16} className="text-gray-300" />
                          Deadline: {project.deadline ? new Date(project.deadline).toLocaleDateString('id-ID') : '-'}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-8">
                      <div className="w-full sm:w-48">
                        <div className="flex justify-between text-xs mb-2">
                          <span className="text-gray-400 font-medium">Progress</span>
                          <span className="text-secondary font-bold">{project.progress}%</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${project.progress}%` }}
                            className="h-full bg-primary"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right hidden sm:block">
                          <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Anggaran</div>
                          <div className="text-sm font-bold text-secondary">
                            {project.budget ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(project.budget) : '-'}
                          </div>
                        </div>
                        <Link href={`/project/${project.id}`} className="p-4 bg-gray-100 text-secondary rounded-2xl hover:bg-secondary hover:text-white transition-all">
                          <ArrowRight size={20} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
