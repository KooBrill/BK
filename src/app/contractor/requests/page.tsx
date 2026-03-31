'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, MapPin, Calendar, ArrowRight, CheckCircle2, XCircle, Clock } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { toast } from 'react-hot-toast';

export default function ContractorRequests() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Fetch proyek yang menunggu konfirmasi kontraktor ini
      const { data, error } = await supabase
        .from('projects')
        .select('*, profiles!owner_id(full_name, avatar_url, phone)')
        .eq('contractor_id', session.user.id)
        .eq('status', 'pending_contractor')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (err) {
      console.error('Error fetching requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (projectId: string) => {
    try {
      const { error } = await supabase
        .from('projects')
        .update({ status: 'on_progress' })
        .eq('id', projectId);

      if (error) throw error;
      toast.success('Proyek diterima! Selamat bekerja 💪');
      fetchRequests();
    } catch (err: any) {
      toast.error('Gagal menerima: ' + err.message);
    }
  };

  const handleDecline = async (projectId: string, ownerName: string) => {
    if (!confirm(`Yakin ingin menolak proyek dari ${ownerName}?`)) return;
    try {
      // Kembalikan ke planning, lepas contractor_id
      const { error } = await supabase
        .from('projects')
        .update({ contractor_id: null, status: 'planning' })
        .eq('id', projectId);

      if (error) throw error;
      toast.success('Permintaan proyek ditolak.');
      fetchRequests();
    } catch (err: any) {
      toast.error('Gagal menolak: ' + err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-medium uppercase tracking-tight">Permintaan Proyek</h1>
        {projects.length > 0 && (
          <span className="px-4 py-1.5 bg-primary text-white text-xs font-bold rounded-full">
            {projects.length} menunggu
          </span>
        )}
      </div>

      {loading ? (
        <div className="bg-white rounded-[2rem] p-20 border border-gray-100 flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-[2rem] p-20 border border-gray-100 flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <Bell className="text-gray-200 mx-auto mb-4" size={48} />
            <h2 className="text-xl font-bold text-gray-500">Kotak Masuk Kosong</h2>
            <p className="text-gray-400 mt-2">Belum ada klien yang mengirim permintaan proyek.</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[2rem] border border-gray-100 p-8 shadow-sm"
            >
              {/* Badge status */}
              <div className="flex items-center gap-2 mb-4">
                <span className="flex items-center gap-1.5 px-3 py-1 bg-yellow-50 text-yellow-600 text-[10px] font-bold rounded-full uppercase tracking-wider">
                  <Clock size={11} /> Menunggu Konfirmasi Anda
                </span>
              </div>

              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex-1">
                  {/* Owner info */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 rounded-full bg-gray-100 overflow-hidden flex items-center justify-center font-bold text-primary text-sm">
                      {project.profiles?.avatar_url
                        ? <img src={project.profiles.avatar_url} alt="" className="w-full h-full object-cover" />
                        : project.profiles?.full_name?.charAt(0) || '?'}
                    </div>
                    <span className="text-xs font-bold text-primary uppercase tracking-widest">
                      Dari: {project.profiles?.full_name || 'Pemilik Proyek'}
                    </span>
                  </div>

                  <h3 className="text-xl font-medium mb-2">{project.title}</h3>
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2">{project.description || 'Tidak ada deskripsi.'}</p>

                  <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                    {project.location && (
                      <span className="flex items-center gap-1"><MapPin size={14} /> {project.location}</span>
                    )}
                    {project.deadline && (
                      <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(project.deadline).toLocaleDateString('id-ID')}</span>
                    )}
                    {project.budget && (
                      <span className="font-bold text-secondary">
                        {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', notation: 'compact' }).format(project.budget)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => handleDecline(project.id, project.profiles?.full_name)}
                    className="flex items-center gap-2 px-5 py-3 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition-all font-bold text-sm"
                  >
                    <XCircle size={18} /> TOLAK
                  </button>
                  <button
                    onClick={() => handleAccept(project.id)}
                    className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-2xl font-bold text-sm hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
                  >
                    <CheckCircle2 size={18} /> TERIMA
                  </button>
                  <Link href={`/project/${project.id}`} className="p-3 bg-gray-100 text-secondary rounded-2xl hover:bg-secondary hover:text-white transition-all">
                    <ArrowRight size={20} />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
