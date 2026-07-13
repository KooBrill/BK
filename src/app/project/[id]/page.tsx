'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Calendar, MapPin, User, FileText, MessageSquare,
  ChevronRight, Hammer, Star, Camera, Send, Loader2, X, ZoomIn, TrendingUp
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { toast } from 'react-hot-toast';

export default function ProjectDetail() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();

  const [project, setProject] = useState<any>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);

  // Assign modal
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [availableContractors, setAvailableContractors] = useState<any[]>([]);
  const [selectedContractor, setSelectedContractor] = useState('');
  const [assigning, setAssigning] = useState(false);

  // Report form
  const [reportNote, setReportNote] = useState('');
  const [reportProgress, setReportProgress] = useState<number>(0);
  const [reportFile, setReportFile] = useState<File | null>(null);
  const [reportPreview, setReportPreview] = useState<string | null>(null);
  const [submittingReport, setSubmittingReport] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Payment & Disbursement
  const [paying, setPaying] = useState(false);
  const [disbursing, setDisbursing] = useState(false);

  const handlePayment = async () => {
    if (!currentUser || !project) return;
    setPaying(true);
    try {
      const res = await fetch('/api/payment/xendit/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          amount: project.budget,
          userId: currentUser.id,
          userName: currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0] || 'Client',
          userEmail: currentUser.email,
        }),
      });

      const data = await res.json();
      if (data.success && data.invoiceUrl) {
        toast.success('Mengalihkan ke halaman pembayaran...');
        window.location.href = data.invoiceUrl;
      } else {
        toast.error('Gagal membuat invoice: ' + (data.error || 'Terjadi kesalahan'));
      }
    } catch (err: any) {
      console.error(err);
      toast.error('Gagal memproses pembayaran.');
    } finally {
      setPaying(false);
    }
  };

  const handleCompleteAndDisburse = async () => {
    if (!project || !project.contractor_id) return;
    if (!confirm('Apakah Anda yakin ingin menyelesaikan proyek ini dan mencairkan dana ke kontraktor? Tindakan ini tidak dapat dibatalkan.')) return;
    
    setDisbursing(true);
    try {
      // 1. Trigger disburse
      const res = await fetch('/api/payment/xendit/disburse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          contractorId: project.contractor_id,
          amount: project.budget,
          description: `Pencairan dana proyek "${project.title}"`,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Gagal melakukan transfer dana');
      }

      // 2. Update status proyek ke completed
      const { error: updateError } = await supabase
        .from('projects')
        .update({ status: 'completed' })
        .eq('id', project.id);

      if (updateError) throw updateError;

      toast.success('Proyek diselesaikan dan dana berhasil dicairkan!');
      fetchAll();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Gagal menyelesaikan proyek.');
    } finally {
      setDisbursing(false);
    }
  };

  useEffect(() => { fetchAll(); }, [id]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      setCurrentUser(session?.user || null);

      if (session) {
        const { data: prof } = await supabase.from('profiles').select('role').eq('id', session.user.id).single();
        setCurrentUserRole(prof?.role || null);
      }

      const [{ data, error }, { data: reportsData }] = await Promise.all([
        supabase.from('projects').select(`
          *, owner:profiles!owner_id(full_name, avatar_url),
          contractor:profiles!contractor_id(full_name, avatar_url, rating, category)
        `).eq('id', id).single(),
        supabase.from('project_reports').select('*, profiles!contractor_id(full_name, avatar_url)')
          .eq('project_id', id).order('created_at', { ascending: false }),
      ]);

      if (error) throw error;
      setProject(data);
      setReports(reportsData || []);
      setReportProgress(data?.progress || 0);

      if (session?.user?.id === data?.owner_id && !data?.contractor_id) {
        const { data: contractors } = await supabase.from('profiles')
          .select('id, full_name, category, avatar_url').eq('role', 'contractor').eq('is_verified', true);
        setAvailableContractors(contractors || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContractor) return;
    setAssigning(true);
    try {
      const { error } = await supabase.from('projects')
        .update({ contractor_id: selectedContractor, status: 'pending_contractor' }).eq('id', id);
      if (error) throw error;
      toast.success('Permintaan dikirim! Menunggu konfirmasi kontraktor.');
      setIsAssignModalOpen(false);
      fetchAll();
    } catch (err: any) {
      toast.error('Gagal: ' + err.message);
    } finally {
      setAssigning(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('File harus berupa gambar.'); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error('Ukuran foto maks 10MB.'); return; }
    setReportFile(file);
    setReportPreview(URL.createObjectURL(file));
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !project) return;
    if (!reportNote.trim() && !reportFile) { toast.error('Isi catatan atau lampirkan foto.'); return; }

    setSubmittingReport(true);
    try {
      let imageUrl: string | null = null;

      // Upload foto jika ada
      if (reportFile) {
        const ext = reportFile.name.split('.').pop();
        const filePath = `${id}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from('reports').upload(filePath, reportFile);
        if (uploadErr) throw uploadErr;
        const { data: { publicUrl } } = supabase.storage.from('reports').getPublicUrl(filePath);
        imageUrl = publicUrl;
      }

      // Insert laporan
      const { error: reportErr } = await supabase.from('project_reports').insert({
        project_id: id,
        contractor_id: currentUser.id,
        progress: reportProgress,
        note: reportNote,
        image_url: imageUrl,
      });
      if (reportErr) throw reportErr;

      // Update progress di tabel projects
      const { error: progressErr } = await supabase.from('projects')
        .update({ progress: reportProgress }).eq('id', id);
      if (progressErr) throw progressErr;

      toast.success('Laporan berhasil dikirim!');
      setReportNote('');
      setReportFile(null);
      setReportPreview(null);
      if (fileRef.current) fileRef.current.value = '';
      fetchAll();
    } catch (err: any) {
      toast.error('Gagal kirim laporan: ' + err.message);
    } finally {
      setSubmittingReport(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on_progress': return 'bg-blue-50 text-blue-600';
      case 'completed': return 'bg-green-50 text-green-600';
      case 'pending_contractor': return 'bg-yellow-50 text-yellow-600';
      case 'cancelled': return 'bg-red-50 text-red-600';
      default: return 'bg-orange-50 text-orange-600';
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

  const isContractor = currentUser?.id === project?.contractor_id;
  const isOwner = currentUser?.id === project?.owner_id;
  const isPendingContractor = project?.status === 'pending_contractor';

  if (loading) return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
    </div>
  );

  if (!project) return (
    <div className="min-h-[calc(100vh-5rem)] flex flex-col items-center justify-center bg-gray-50 p-4 text-center">
      <h2 className="text-3xl mb-4">PROYEK TIDAK DITEMUKAN</h2>
      <button onClick={() => router.back()} className="px-8 py-4 bg-primary text-white rounded-2xl font-bold">KEMBALI</button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 relative">

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setLightbox(null)}>
            <button className="absolute top-6 right-6 text-white/70 hover:text-white" onClick={() => setLightbox(null)}>
              <X size={32} />
            </button>
            <motion.img initial={{ scale: 0.9 }} animate={{ scale: 1 }}
              src={lightbox} alt="Laporan" className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
              onClick={e => e.stopPropagation()} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Assign Modal */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[2.5rem] p-8 max-w-lg w-full shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-medium">Tugaskan Kontraktor</h2>
              <button onClick={() => setIsAssignModalOpen(false)} className="p-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-red-50">✕</button>
            </div>
            <form onSubmit={handleAssign} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Pilih Kontraktor Terverifikasi</label>
                {availableContractors.length === 0 ? (
                  <div className="p-4 bg-yellow-50 text-yellow-700 rounded-2xl text-sm font-medium">Belum ada kontraktor terverifikasi.</div>
                ) : (
                  <select required value={selectedContractor} onChange={e => setSelectedContractor(e.target.value)}
                    className="w-full p-4 bg-gray-50 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium appearance-none">
                    <option value="">-- Pilih Kontraktor --</option>
                    {availableContractors.map(c => (
                      <option key={c.id} value={c.id}>{c.full_name} ({c.category || 'Umum'})</option>
                    ))}
                  </select>
                )}
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-gray-50">
                <button type="button" onClick={() => setIsAssignModalOpen(false)} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100">Batal</button>
                <button type="submit" disabled={assigning || availableContractors.length === 0}
                  className="px-8 py-3 rounded-xl font-bold bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20 disabled:opacity-50">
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
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-10">

          {/* Header */}
          <section>
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <span className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${getStatusColor(project.status)}`}>
                Proyek {getStatusLabel(project.status)}
              </span>
              <span className="text-gray-400 flex items-center gap-2 text-sm">
                <Calendar size={16} /> {new Date(project.created_at).toLocaleDateString('id-ID')}
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl mb-6 leading-none uppercase tracking-tight">{project.title}</h1>
            <div className="flex flex-wrap gap-8 text-gray-500">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center"><MapPin size={20} /></div>
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-gray-400">Lokasi</span>
                  <span className="text-secondary font-medium">{project.location || 'Tidak diatur'}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center"><User size={20} /></div>
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-gray-400">Pemilik</span>
                  <span className="text-secondary font-medium">{project.owner?.full_name}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Progress & Description */}
          <section className="bg-white rounded-[3rem] border border-gray-100 p-10 shadow-sm">
            <h2 className="text-2xl mb-8 font-medium uppercase tracking-tight">PROGRESS PROYEK</h2>
            <div className="mb-8">
              <div className="flex justify-between text-sm font-bold uppercase tracking-widest mb-3">
                <span className="text-gray-400">Penyelesaian</span>
                <span className="text-secondary">{project.progress}%</span>
              </div>
              <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${project.progress}%` }} className="h-full bg-primary rounded-full" />
              </div>
            </div>
            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <h3 className="text-sm font-bold text-secondary flex items-center gap-2 mb-3"><FileText size={16} /> DESKRIPSI</h3>
              <p className="text-gray-500 leading-relaxed text-sm">{project.description || 'Tidak ada deskripsi proyek.'}</p>
            </div>
          </section>

          {/* Kirim Laporan - hanya untuk kontraktor */}
          {isContractor && project.status === 'on_progress' && (
            <section className="bg-white rounded-[3rem] border border-gray-100 p-10 shadow-sm">
              <h2 className="text-2xl mb-6 font-medium uppercase tracking-tight flex items-center gap-3">
                <TrendingUp className="text-primary" size={24} /> KIRIM LAPORAN HARIAN
              </h2>
              <form onSubmit={handleSubmitReport} className="space-y-5">
                {/* Progress slider */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Update Progress</label>
                    <span className="text-lg font-bold text-primary">{reportProgress}%</span>
                  </div>
                  <input type="range" min={project.progress} max={100} value={reportProgress}
                    onChange={e => setReportProgress(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer accent-primary" />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>Saat ini: {project.progress}%</span>
                    <span>Selesai: 100%</span>
                  </div>
                </div>

                {/* Catatan */}
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Catatan Laporan</label>
                  <textarea value={reportNote} onChange={e => setReportNote(e.target.value)} rows={3}
                    placeholder="Ceritakan perkembangan hari ini, kendala, atau hal penting lainnya..."
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium resize-none" />
                </div>

                {/* Upload foto */}
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Foto Laporan (Opsional)</label>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                  {reportPreview ? (
                    <div className="relative inline-block">
                      <img src={reportPreview} alt="Preview" className="w-40 h-40 object-cover rounded-2xl border border-gray-100" />
                      <button type="button" onClick={() => { setReportFile(null); setReportPreview(null); if (fileRef.current) fileRef.current.value = ''; }}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600">
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => fileRef.current?.click()}
                      className="flex items-center gap-3 px-5 py-3 border-2 border-dashed border-gray-200 rounded-2xl text-sm text-gray-400 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all font-medium">
                      <Camera size={20} /> Lampirkan Foto
                    </button>
                  )}
                </div>

                <button type="submit" disabled={submittingReport}
                  className="w-full py-4 bg-primary text-white rounded-2xl font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2">
                  {submittingReport ? <><Loader2 size={18} className="animate-spin" /> MENGIRIM...</> : <><Send size={18} /> KIRIM LAPORAN</>}
                </button>
              </form>
            </section>
          )}

          {/* Timeline Laporan */}
          {(isContractor || isOwner) && (
            <section className="bg-white rounded-[3rem] border border-gray-100 p-10 shadow-sm">
              <h2 className="text-2xl mb-8 font-medium uppercase tracking-tight">
                LAPORAN HARIAN
                <span className="ml-3 text-sm font-bold text-gray-400">({reports.length})</span>
              </h2>

              {reports.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="text-gray-200 mx-auto mb-3" size={40} />
                  <p className="text-gray-400 text-sm">Belum ada laporan yang dikirim.</p>
                </div>
              ) : (
                <div className="relative">
                  {/* Timeline line */}
                  <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-100" />
                  <div className="space-y-8">
                    {reports.map((report, i) => (
                      <motion.div key={report.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }} className="relative flex gap-6 pl-14">
                        {/* Dot */}
                        <div className="absolute left-3 top-1 w-5 h-5 rounded-full bg-primary border-4 border-white shadow-sm" />

                        <div className="flex-1 bg-gray-50 rounded-2xl p-6 border border-gray-100">
                          <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
                            <div>
                              <span className="font-bold text-secondary text-sm">{report.profiles?.full_name || 'Kontraktor'}</span>
                              <span className="text-xs text-gray-400 ml-3">{new Date(report.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full">
                              Progress: {report.progress}%
                            </span>
                          </div>

                          {report.note && <p className="text-sm text-gray-600 leading-relaxed mb-4">{report.note}</p>}

                          {report.image_url && (
                            <div className="relative group inline-block cursor-pointer" onClick={() => setLightbox(report.image_url)}>
                              <img src={report.image_url} alt="Foto laporan" className="w-full max-w-sm h-48 object-cover rounded-xl border border-gray-100 group-hover:opacity-90 transition-opacity" />
                              <div className="absolute inset-0 rounded-xl bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <ZoomIn className="text-white" size={24} />
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-8">
          <div className="bg-secondary text-white rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
            <h2 className="text-2xl mb-8 font-medium uppercase tracking-tight">DETAIL PROYEK</h2>
            <div className="space-y-5 mb-8">
              <div className="flex justify-between items-center pb-4 border-b border-white/10">
                <span className="text-white/50 text-sm">ID Proyek</span>
                <span className="font-mono font-bold text-xs">#{project.id.slice(0, 12)}</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-white/10">
                <span className="text-white/50 text-sm">Anggaran</span>
                <span className="text-lg font-bold text-primary">
                  {project.budget ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', notation: 'compact' }).format(project.budget) : '-'}
                </span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-white/10">
                <span className="text-white/50 text-sm">Deadline</span>
                <span className="font-bold text-sm">{project.deadline ? new Date(project.deadline).toLocaleDateString('id-ID') : '-'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/50 text-sm">Laporan</span>
                <span className="font-bold">{reports.length} laporan</span>
              </div>
            </div>
            <Link
              href={project.contractor_id ? `/chat?to=${project.contractor_id}` : '/chat'}
              className="flex items-center justify-center gap-3 p-5 bg-white/5 rounded-3xl hover:bg-white/10 transition-colors"
            >
              <MessageSquare className="text-primary" size={22} />
              <span className="text-sm font-bold uppercase tracking-widest">Chat</span>
            </Link>
          </div>

          {/* Status Pembayaran Card */}
          {project.contractor_id && (
            <div className="bg-white rounded-[3rem] border border-gray-100 p-10 shadow-sm space-y-6">
              <h2 className="text-2xl font-medium uppercase tracking-tight">STATUS PEMBAYARAN</h2>
              
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <span className="text-sm font-bold uppercase tracking-wider text-gray-400">Pembayaran</span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${
                  project.payment_status === 'paid' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                }`}>
                  {project.payment_status === 'paid' ? 'Lunas' : 'Belum Bayar'}
                </span>
              </div>

              {isOwner && project.payment_status !== 'paid' && (
                <button
                  onClick={handlePayment}
                  disabled={paying}
                  className="w-full py-4 bg-primary text-white rounded-2xl font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {paying && <Loader2 size={18} className="animate-spin" />}
                  BAYAR SEKARANG
                </button>
              )}

              {isOwner && project.payment_status === 'paid' && project.status === 'on_progress' && (
                <button
                  onClick={handleCompleteAndDisburse}
                  disabled={disbursing}
                  className="w-full py-4 bg-green-600 text-white rounded-2xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-600/20 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {disbursing && <Loader2 size={18} className="animate-spin" />}
                  SELESAIKAN PROYEK & CAIRKAN
                </button>
              )}

              {project.payment_status === 'paid' && project.status === 'completed' && (
                <div className="p-4 bg-green-50 text-green-700 rounded-2xl text-xs font-medium text-center">
                  Dana proyek telah dicairkan ke kontraktor.
                </div>
              )}
            </div>
          )}

          <div className="bg-white rounded-[3rem] border border-gray-100 p-10 shadow-sm">
            <h2 className="text-2xl mb-6 font-medium uppercase tracking-tight">KONTRAKTOR</h2>
            {project.contractor ? (
              <>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center overflow-hidden">
                    {project.contractor.avatar_url
                      ? <img src={project.contractor.avatar_url} alt="" className="w-full h-full object-cover" />
                      : <Hammer size={24} className="text-gray-400" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-secondary uppercase tracking-tight">{project.contractor.full_name}</h3>
                    <div className="flex items-center gap-1 text-yellow-500 mt-1">
                      <Star size={14} fill="currentColor" />
                      <span className="text-xs font-bold text-secondary">{project.contractor.rating || '0'}</span>
                    </div>
                  </div>
                </div>
                {isPendingContractor && isOwner && (
                  <div className="mb-4 p-3 bg-yellow-50 border border-yellow-100 rounded-2xl text-xs font-medium text-yellow-700 flex items-center gap-2">
                    <span>⏳</span> Menunggu konfirmasi dari kontraktor...
                  </div>
                )}
                <Link href={`/contractors/${project.contractor_id}`}
                  className="w-full py-4 bg-gray-50 text-secondary rounded-2xl font-bold text-sm hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-2">
                  LIHAT PROFIL <ChevronRight size={16} />
                </Link>
              </>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-400 text-sm mb-4">Belum ada kontraktor yang ditugaskan.</p>
                {isOwner ? (
                  <button onClick={() => setIsAssignModalOpen(true)}
                    className="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all">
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
