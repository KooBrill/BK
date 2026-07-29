'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Send, PenTool, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

function NewProjectForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const contractorId = searchParams?.get('contractor');

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [targetContractor, setTargetContractor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    budget: '',
    deadline: '',
    location: ''
  });

  useEffect(() => {
    checkUserAndContractor();
  }, [contractorId]);

  const checkUserAndContractor = async () => {
    try {
      // 1. Check Auth (Must be logged in and Owner)
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error('Anda harus login terlebih dahulu untuk membuat proyek.');
        router.push('/login');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();
        
      if (profile?.role !== 'owner') {
        toast.error('Hanya Pemilik Proyek yang dapat menugaskan proyek.');
        router.push('/');
        return;
      }
      
      setCurrentUser(session.user);

      // 2. Fetch specific contractor if ID provided in query
      if (contractorId) {
        const { data: contractorInfo } = await supabase
          .from('profiles')
          .select('id, full_name, category')
          .eq('id', contractorId)
          .eq('role', 'contractor')
          .single();
          
        if (contractorInfo) setTargetContractor(contractorInfo);
      }
    } catch (err) {
      console.error('Error fetching preconditions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setSubmitting(true);

    try {
      const { data, error } = await supabase
        .from('projects')
        .insert([
          {
            owner_id: currentUser.id,
            contractor_id: contractorId || null,
            title: formData.title,
            description: formData.description,
            budget: parseFloat(formData.budget) || null,
            deadline: formData.deadline || null,
            location: formData.location,
            status: contractorId ? 'on_progress' : 'planning',
            progress: 0
          }
        ])
        .select()
        .single();

      if (error) throw error;

      toast.success(contractorId ? 'Proyek ditugaskan!' : 'Proyek dibuat!');
      setTimeout(() => router.push(`/project/${data.id}`), 1500);
    } catch (err: any) {
      toast.error('Gagal membuat proyek: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!currentUser) return null;

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-gray-50 pt-8 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <Link href={contractorId ? `/contractors/${contractorId}` : "/dashboard"} className="inline-flex items-center gap-2 mb-8 group bg-white px-5 py-3 rounded-2xl shadow-sm hover:shadow-md transition-all">
          <ArrowLeft className="text-gray-400 group-hover:text-primary transition-colors" size={20} />
          <span className="text-sm font-bold text-gray-500 group-hover:text-primary transition-colors uppercase tracking-widest">Batalkan</span>
        </Link>
        
        <div className="bg-white rounded-[3rem] p-10 md:p-14 shadow-xl border border-gray-100">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-16 h-16 bg-primary/10 flex items-center justify-center rounded-2xl">
              <PenTool className="text-primary w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl font-medium tracking-tight">Mulai Proyek Baru</h1>
            </div>
          </div>
          <p className="text-gray-500 mb-10 pl-20">Lengkapi rincian proyek konstruksi Anda di bawah ini agar kontraktor dapat memahami visi dan kebutuhan Anda.</p>

          {targetContractor && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="mb-10 p-6 bg-secondary text-white rounded-[2rem] flex items-center gap-4 shadow-lg"
            >
              <div className="bg-white/10 p-3 rounded-xl border border-white/20">
                <CheckCircle2 size={28} className="text-primary" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-primary mb-1">KONSULTASI LANGSUNG DENGAN AHLI</p>
                <p className="text-sm text-white/80">Proyek ini akan diteruskan dan ditugaskan secara otomatis kepada <strong>{targetContractor.full_name}</strong>.</p>
              </div>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Judul Proyek</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full p-4 bg-gray-50 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium transition-all"
                  placeholder="Cth: Renovasi Dapur Minimalis"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Lokasi Proyek</label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  className="w-full p-4 bg-gray-50 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium transition-all"
                  placeholder="Cth: Jakarta Selatan"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Anggaran Maksimal (Rp)</label>
                  <input
                    type="number"
                    value={formData.budget}
                    onChange={(e) => setFormData({...formData, budget: e.target.value})}
                    className="w-full p-4 bg-gray-50 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium transition-all"
                    placeholder="150000000"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Target Selesai</label>
                  <input
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => setFormData({...formData, deadline: e.target.value})}
                    className="w-full p-4 bg-gray-50 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Deskripsi Detail</label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full p-4 bg-gray-50 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium transition-all min-h-[160px]"
                  placeholder="Jelaskan secara detail spesifikasi bangunan, luas tanah, desain yang diinginkan, dsb..."
                ></textarea>
              </div>
            </div>

            <div className="pt-8 border-t border-gray-50 mt-8">
              <button 
                type="submit" 
                disabled={submitting} 
                className="w-full py-5 rounded-2xl font-bold text-lg bg-primary text-white hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all flex justify-center items-center gap-2 disabled:opacity-50"
              >
                {submitting ? 'MEMPROSES TRANSAKSI...' : 'KIRIM PENGAJUAN PROYEK'} <Send size={20} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function NewProjectPage() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100vh-5rem)] flex items-center justify-center bg-gray-50"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div></div>}>
      <NewProjectForm />
    </Suspense>
  );
}
