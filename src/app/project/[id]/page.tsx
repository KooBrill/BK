'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Calendar, 
  MapPin, 
  User, 
  Clock, 
  CheckCircle2, 
  FileText, 
  MessageSquare,
  ChevronRight,
  Hammer,
  Star,
  Wallet
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';

import { supabase } from '@/lib/supabase';

export default function ProjectDetail() {
    const params = useParams();
    const id = params?.id as string;
  const router = useRouter();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [availableContractors, setAvailableContractors] = useState<any[]>([]);
  const [selectedContractor, setSelectedContractor] = useState('');
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    fetchProjectAndUser();
  }, [id]);

  const fetchProjectAndUser = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      setCurrentUser(session?.user || null);

      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          owner:profiles!owner_id(full_name, avatar_url),
          contractor:profiles!contractor_id(full_name, avatar_url, rating, category)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      setProject(data);

      // If user is owner and project has no contractor, fetch available contractors
      if (session?.user?.id === data.owner_id && !data.contractor_id) {
        const { data: contractors } = await supabase
          .from('profiles')
          .select('id, full_name, category, avatar_url')
          .eq('role', 'contractor')
          .eq('is_verified', true);
        
        setAvailableContractors(contractors || []);
      }
    } catch (err) {
      console.error('Error fetching project detail:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContractor) return alert('Pilih kontraktor terlebih dahulu');
    setAssigning(true);

    try {
      const { error } = await supabase
        .from('projects')
        .update({
          contractor_id: selectedContractor,
          status: 'on_progress'
        })
        .eq('id', id);

      if (error) throw error;

      alert('Berhasil menugaskan proyek ke kontraktor!');
      setIsAssignModalOpen(false);
      fetchProjectAndUser(); // Refresh data
    } catch (err: any) {
      alert('Gagal menugaskan proyek: ' + err.message);
    } finally {
      setAssigning(false);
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4 text-center">
        <h2 className="text-3xl mb-4">PROYEK TIDAK DITEMUKAN</h2>
        <p className="text-gray-500 mb-8">Maaf, proyek yang Anda cari tidak tersedia atau Anda tidak memiliki akses.</p>
        <button onClick={() => router.back()} className="px-8 py-4 bg-primary text-white rounded-2xl font-bold">KEMBALI</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
      
      {/* Assign Contractor Modal */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[2.5rem] p-8 max-w-lg w-full shadow-2xl"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-medium">Tugaskan Kontraktor</h2>
              <button onClick={() => setIsAssignModalOpen(false)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all">✕</button>
            </div>
            
            <form onSubmit={handleAssign} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Pilih Kontraktor Terverifikasi</label>
                {availableContractors.length === 0 ? (
                  <div className="p-4 bg-yellow-50 text-yellow-700 rounded-2xl text-sm font-medium">
                    Belum ada kontraktor terverifikasi yang tersedia saat ini.
                  </div>
                ) : (
                  <select
                    required
                    value={selectedContractor}
                    onChange={(e) => setSelectedContractor(e.target.value)}
                    className="w-full p-4 bg-gray-50 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium appearance-none"
                  >
                    <option value="">-- Pilih Kontraktor --</option>
                    {availableContractors.map(c => (
                      <option key={c.id} value={c.id}>{c.full_name} ({c.category || 'Umum'})</option>
                    ))}
                  </select>
                )}
              </div>
              
              <div className="pt-4 flex justify-end gap-3 border-t border-gray-50">
                <button type="button" onClick={() => setIsAssignModalOpen(false)} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100">Batal</button>
                <button 
                  type="submit" 
                  disabled={assigning || availableContractors.length === 0} 
                  className="px-8 py-3 rounded-xl font-bold bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20 disabled:opacity-50"
                >
                  {assigning ? 'MENYIMPAN...' : 'TUGASKAN'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      <button onClick={() => router.back()} className="inline-flex items-center gap-2 text-gray-400 hover:text-primary transition-colors mb-8 group">
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        <span className="text-sm font-bold uppercase tracking-wider">Kembali</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column - Main Info */}
        <div className="lg:col-span-2 space-y-12">
          <section>
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <span className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${
                project.status === 'on_progress' ? 'bg-blue-50 text-blue-600' : 
                project.status === 'completed' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'
              }`}>
                Proyek {getStatusLabel(project.status)}
              </span>
              <span className="text-gray-400 flex items-center gap-2 text-sm">
                <Calendar size={16} />
                Dibuat pada {new Date(project.created_at).toLocaleDateString('id-ID')}
              </span>
            </div>
            <h1 className="text-5xl md:text-7xl mb-6 leading-none uppercase tracking-tight">{project.title}</h1>
            <div className="flex flex-wrap gap-8 text-gray-500">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-secondary">
                  <MapPin size={20} />
                </div>
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-gray-400">Lokasi</span>
                  <span className="text-secondary font-medium">{project.location || 'Tidak diatur'}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-secondary">
                  <User size={20} />
                </div>
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-gray-400">Pemilik</span>
                  <span className="text-secondary font-medium">{project.owner?.full_name}</span>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-[3rem] border border-gray-100 p-10 shadow-sm">
            <h2 className="text-3xl mb-10 font-medium uppercase tracking-tight">PROGRESS PROYEK</h2>
            <div className="mb-12">
              <div className="flex justify-between text-sm font-bold uppercase tracking-widest mb-4">
                <span className="text-gray-400">Penyelesaian Keseluruhan</span>
                <span className="text-secondary">{project.progress}%</span>
              </div>
              <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${project.progress}%` }}
                  className="h-full bg-primary"
                />
              </div>
            </div>
            
            <div className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100">
              <h3 className="text-xl mb-4 font-bold text-secondary flex items-center gap-2">
                <FileText size={20} /> DESKRIPSI
              </h3>
              <p className="text-gray-500 leading-relaxed">
                {project.description || 'Tidak ada deskripsi proyek.'}
              </p>
            </div>
          </section>
        </div>

        {/* Right Column - Sidebar Info */}
        <div className="space-y-8">
          <div className="bg-secondary text-white rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
            <h2 className="text-2xl mb-8 font-medium uppercase tracking-tight">DETAIL PESANAN</h2>
            <div className="space-y-6 mb-10">
              <div className="flex justify-between items-center pb-4 border-b border-white/10">
                <span className="text-white/50 text-sm">ID Proyek</span>
                <span className="font-mono font-bold text-xs">#{project.id.slice(0, 12)}</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-white/10">
                <span className="text-white/50 text-sm">Anggaran</span>
                <span className="text-xl font-display text-primary">
                  {project.budget ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(project.budget) : '-'}
                </span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-white/10">
                <span className="text-white/50 text-sm">Deadline</span>
                <span className="font-bold">
                  {project.deadline ? new Date(project.deadline).toLocaleDateString('id-ID') : '-'}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button className="flex flex-col items-center justify-center gap-3 p-6 bg-white/5 rounded-3xl hover:bg-white/10 transition-colors group">
                <FileText className="text-primary" size={24} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Dokumen</span>
              </button>
              <Link href="/chat" className="flex flex-col items-center justify-center gap-3 p-6 bg-white/5 rounded-3xl hover:bg-white/10 transition-colors group">
                <MessageSquare className="text-primary" size={24} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Chat</span>
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-[3rem] border border-gray-100 p-10 shadow-sm">
            <h2 className="text-2xl mb-8 font-medium uppercase tracking-tight">KONTRAKTOR</h2>
            {project.contractor ? (
              <>
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center overflow-hidden">
                    {project.contractor.avatar_url ? (
                      <img src={project.contractor.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Hammer size={24} className="text-gray-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg leading-tight font-bold text-secondary uppercase tracking-tight">
                      {project.contractor.full_name}
                    </h3>
                    <div className="flex items-center gap-1 text-yellow-500 mt-1">
                      <Star size={14} fill="currentColor" />
                      <span className="text-xs font-bold text-secondary">{project.contractor.rating || '0'}</span>
                    </div>
                  </div>
                </div>
                <Link href={`/contractors/${project.contractor_id}`} className="w-full py-4 bg-gray-50 text-secondary rounded-2xl font-bold text-sm hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-2">
                  LIHAT PROFIL <ChevronRight size={16} />
                </Link>
              </>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-400 text-sm mb-4">Belum ada kontraktor yang ditugaskan.</p>
                {currentUser?.id === project.owner_id ? (
                  <button onClick={() => setIsAssignModalOpen(true)} className="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all">
                    TUGASKAN KONTRAKTOR
                  </button>
                ) : (
                  <Link href="/contractors" className="text-primary font-bold text-sm hover:underline">Cari Kontraktor</Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
