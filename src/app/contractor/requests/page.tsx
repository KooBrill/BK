'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, MapPin, Calendar, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { toast } from 'react-hot-toast';

export default function ContractorRequests() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  // "Requests" = projects in planning status assigned to this contractor
  const fetchRequests = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data, error } = await supabase
        .from('projects')
        .select('*, profiles!owner_id(full_name, phone)')
        .eq('contractor_id', session.user.id)
        .eq('status', 'planning')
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
      toast.success('Permintaan proyek diterima!');
      fetchRequests();
    } catch (err: any) {
      toast.error('Gagal menerima permintaan: ' + err.message);
    }
  };

  const handleDecline = async (projectId: string) => {
    if (!confirm('Yakin ingin menolak permintaan proyek ini?')) return;
    try {
      const { error } = await supabase
        .from('projects')
        .update({ contractor_id: null, status: 'planning' })
        .eq('id', projectId);

      if (error) throw error;
      toast.success('Permintaan proyek ditolak.');
      fetchRequests();
    } catch (err: any) {
      toast.error('Gagal menolak permintaan: ' + err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <h1 className="text-3xl font-medium uppercase tracking-tight">Permintaan Proyek</h1>

      {loading ? (
        <div className="bg-white rounded-[2rem] p-20 border border-gray-100 flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-[2rem] p-20 border border-gray-100 flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <Bell className="text-gray-200 mx-auto mb-4" size={48} />
            <h2 className="text-xl font-bold text-gray-500">Kotak Masuk Kosong</h2>
            <p className="text-gray-400 mt-2">Belum ada klien yang mengirim permintaan estimasi proyek.</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[2rem] border border-gray-100 p-8"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex-1">
                  <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1">
                    Dari: {project.profiles?.full_name || 'Pemilik Proyek'}
                  </p>
                  <h3 className="text-xl mb-3">{project.title}</h3>
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2">{project.description || 'Tidak ada deskripsi.'}</p>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                    {project.location && <span className="flex items-center gap-1"><MapPin size={14} /> {project.location}</span>}
                    {project.deadline && <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(project.deadline).toLocaleDateString('id-ID')}</span>}
                    {project.budget && (
                      <span className="font-bold text-secondary">
                        {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', notation: 'compact' }).format(project.budget)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleDecline(project.id)}
                    className="p-3 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition-all"
                    title="Tolak"
                  >
                    <XCircle size={22} />
                  </button>
                  <button
                    onClick={() => handleAccept(project.id)}
                    className="px-6 py-3 bg-primary text-white rounded-2xl font-bold text-sm hover:bg-primary/90 transition-all flex items-center gap-2 shadow-lg shadow-primary/20"
                  >
                    <CheckCircle2 size={18} /> TERIMA
                  </button>
                  <Link href={`/project/${project.id}`} className="p-3 bg-gray-100 text-secondary rounded-2xl hover:bg-secondary hover:text-white transition-all">
                    <ArrowRight size={22} />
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
