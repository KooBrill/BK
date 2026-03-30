'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, MapPin, Calendar, ArrowRight, User } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function ContractorProjects() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data, error } = await supabase
        .from('projects')
        .select('*, profiles!owner_id(full_name)')
        .eq('contractor_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (err) {
      console.error('Error fetching projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on_progress': return 'text-blue-600 bg-blue-50';
      case 'completed': return 'text-green-600 bg-green-50';
      case 'planning': return 'text-orange-600 bg-orange-50';
      default: return 'text-gray-600 bg-gray-50';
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
    <div className="max-w-6xl mx-auto space-y-6">
      <h1 className="text-3xl font-medium uppercase tracking-tight">Proyek Saya</h1>

      {loading ? (
        <div className="bg-white rounded-[2rem] p-20 border border-gray-100 flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-[2rem] p-20 border border-gray-100 flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <Briefcase className="text-gray-200 mx-auto mb-4" size={48} />
            <h2 className="text-xl font-bold text-gray-500">Belum Ada Proyek</h2>
            <p className="text-gray-400 mt-2">Anda belum memiliki proyek aktif saat ini.</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[2rem] border border-gray-100 p-8 hover:shadow-md transition-all group"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusColor(project.status)}`}>
                      {getStatusLabel(project.status)}
                    </span>
                  </div>
                  <h3 className="text-xl mb-3 group-hover:text-primary transition-colors">{project.title}</h3>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                    <span className="flex items-center gap-1"><User size={14} /> {project.profiles?.full_name || 'Pemilik'}</span>
                    {project.location && <span className="flex items-center gap-1"><MapPin size={14} /> {project.location}</span>}
                    {project.deadline && <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(project.deadline).toLocaleDateString('id-ID')}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="w-40">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-400">Progress</span>
                      <span className="font-bold text-secondary">{project.progress}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${project.progress}%` }} />
                    </div>
                  </div>
                  <Link href={`/project/${project.id}`} className="p-4 bg-gray-100 text-secondary rounded-2xl hover:bg-primary hover:text-white transition-all">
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
