'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, MapPin, Star, CheckCircle2, MessageSquare, Hammer, Send, Loader2, ZoomIn, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { toast } from 'react-hot-toast';

export default function ContractorDetail() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();

  const [contractor, setContractor] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [portfolio, setPortfolio] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);
  const [existingReview, setExistingReview] = useState<any>(null);
  const [lightbox, setLightbox] = useState<any>(null);

  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchAll();
  }, [id]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setCurrentUser(session.user);
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).single();
        setCurrentUserRole(profile?.role || null);
      }

      const [{ data: contractorData, error }, { data: reviewsData }, { data: portfolioData }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', id).eq('role', 'contractor').single(),
        supabase.from('reviews').select('*, profiles!owner_id(full_name, avatar_url)').eq('contractor_id', id).order('created_at', { ascending: false }),
        supabase.from('portfolio').select('*').eq('contractor_id', id).order('created_at', { ascending: false }),
      ]);

      if (error) throw error;
      setContractor(contractorData);
      setReviews(reviewsData || []);
      setPortfolio(portfolioData || []);

      if (session) {
        const existing = reviewsData?.find(r => r.owner_id === session.user.id);
        if (existing) { setExistingReview(existing); setReviewForm({ rating: existing.rating, comment: existing.comment }); }
      }
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) { toast.error('Login dulu untuk memberikan ulasan.'); return; }
    if (!reviewForm.comment.trim()) { toast.error('Komentar tidak boleh kosong.'); return; }

    setSubmitting(true);
    try {
      if (existingReview) {
        // Update existing review
        const { error } = await supabase
          .from('reviews')
          .update({ rating: reviewForm.rating, comment: reviewForm.comment })
          .eq('id', existingReview.id);
        if (error) throw error;
        toast.success('Ulasan berhasil diperbarui!');
      } else {
        // Insert new review
        const { error } = await supabase
          .from('reviews')
          .insert({ contractor_id: id, owner_id: currentUser.id, rating: reviewForm.rating, comment: reviewForm.comment });
        if (error) throw error;
        toast.success('Ulasan berhasil dikirim!');
      }
      setShowForm(false);
      fetchAll();
    } catch (err: any) {
      toast.error('Gagal mengirim ulasan: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!contractor) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4 text-center">
        <h2 className="text-3xl mb-4">KONTRAKTOR TIDAK DITEMUKAN</h2>
        <p className="text-gray-500 mb-8">Maaf, kontraktor yang Anda cari tidak tersedia.</p>
        <button onClick={() => router.back()} className="px-8 py-4 bg-primary text-white rounded-2xl font-bold">KEMBALI</button>
      </div>
    );
  }

  const canReview = currentUser && currentUserRole === 'owner' && currentUser.id !== id;

  return (
    <div className="pt-8 pb-20 min-h-screen bg-gray-50">
      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setLightbox(null)}
          >
            <button className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors" onClick={() => setLightbox(null)}>
              <X size={32} />
            </button>
            <motion.img
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              src={lightbox.image_url}
              alt={lightbox.title}
              className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
            {lightbox.title && (
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-black/60 text-white px-6 py-2 rounded-full text-sm font-medium">
                {lightbox.title}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button onClick={() => router.back()} className="inline-flex items-center gap-2 text-gray-400 hover:text-primary transition-colors mb-8 group">
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-bold uppercase tracking-wider">Kembali</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-10">

            {/* Profile Card */}
            <section className="bg-white rounded-[3rem] border border-gray-100 p-10 shadow-sm">
              <div className="flex flex-col md:flex-row gap-10 items-start">
                <div className="w-40 h-40 rounded-[2rem] bg-gray-50 flex items-center justify-center shrink-0 shadow-inner overflow-hidden border border-gray-100">
                  {contractor.avatar_url ? (
                    <img src={contractor.avatar_url} alt={contractor.full_name} className="w-full h-full object-cover" />
                  ) : (
                    <Hammer size={48} className="text-gray-300" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-4 mb-4">
                    <span className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest bg-primary/10 text-primary">
                      {contractor.category || 'Kontraktor Umum'}
                    </span>
                    {contractor.is_verified && (
                      <span className="text-primary flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest">
                        <CheckCircle2 size={16} /> Terverifikasi
                      </span>
                    )}
                  </div>
                  <h1 className="text-4xl md:text-5xl mb-4 font-medium tracking-tight text-secondary">{contractor.full_name}</h1>
                  <div className="flex items-center gap-2 text-gray-500 text-sm mb-6 font-medium">
                    <MapPin size={18} className="text-primary" />
                    {contractor.location || 'Lokasi tidak tersedia'}
                  </div>
                  <div className="flex gap-6 border-t border-gray-100 pt-6">
                    <div>
                      <span className="text-3xl font-bold text-secondary flex items-center gap-2">
                        {contractor.rating || '0'} <Star className="text-yellow-400 fill-yellow-400" size={24} />
                      </span>
                      <span className="text-xs text-gray-400 uppercase tracking-widest font-bold">Rating</span>
                    </div>
                    <div>
                      <span className="block text-3xl font-bold text-secondary">{contractor.reviews_count || '0'}</span>
                      <span className="text-xs text-gray-400 uppercase tracking-widest font-bold">Ulasan</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Bio */}
            <section className="bg-white rounded-[3rem] border border-gray-100 p-10 shadow-sm">
              <h2 className="text-2xl mb-6 font-medium uppercase tracking-tight">TENTANG KAMI</h2>
              {contractor.bio ? (
                <p className="text-gray-500 leading-relaxed whitespace-pre-line">{contractor.bio}</p>
              ) : (
                <p className="italic text-gray-400">Kontraktor ini belum menambahkan deskripsi.</p>
              )}
            </section>

            {/* Portfolio Section */}
            {portfolio.length > 0 && (
              <section className="bg-white rounded-[3rem] border border-gray-100 p-10 shadow-sm">
                <h2 className="text-2xl mb-8 font-medium uppercase tracking-tight">
                  FOTO PORTFOLIO
                  <span className="ml-3 text-sm font-bold text-gray-400">({portfolio.length})</span>
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {portfolio.map((item, i) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="relative group aspect-square rounded-2xl overflow-hidden bg-gray-100 cursor-pointer"
                      onClick={() => setLightbox(item)}
                    >
                      <img src={item.image_url} alt={item.title || 'Portfolio'} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <ZoomIn className="text-white" size={28} />
                      </div>
                      {item.title && (
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                          <p className="text-white text-xs font-medium truncate">{item.title}</p>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {/* Reviews Section */}
            <section className="bg-white rounded-[3rem] border border-gray-100 p-10 shadow-sm">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-medium uppercase tracking-tight">
                  ULASAN KLIEN
                  <span className="ml-3 text-sm font-bold text-gray-400">({reviews.length})</span>
                </h2>
                {canReview && (
                  <button
                    onClick={() => setShowForm(!showForm)}
                    className="px-5 py-2.5 bg-primary text-white rounded-xl text-xs font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
                  >
                    {existingReview ? 'EDIT ULASAN' : '+ TULIS ULASAN'}
                  </button>
                )}
                {!currentUser && (
                  <Link href="/login" className="text-xs font-bold text-primary hover:underline">
                    Login untuk memberi ulasan
                  </Link>
                )}
              </div>

              {/* Review Form */}
              <AnimatePresence>
                {showForm && canReview && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <form onSubmit={handleSubmitReview} className="bg-gray-50 rounded-2xl p-6 mb-8 border border-gray-100">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
                        {existingReview ? 'Edit Ulasan Anda' : 'Tulis Ulasan Anda'}
                      </p>

                      {/* Star Rating */}
                      <div className="flex items-center gap-2 mb-4">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-2">Rating:</span>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewForm(f => ({ ...f, rating: star }))}
                            className="transition-transform hover:scale-110"
                          >
                            <Star
                              size={28}
                              className={star <= reviewForm.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
                            />
                          </button>
                        ))}
                        <span className="text-sm font-bold text-secondary ml-2">{reviewForm.rating}/5</span>
                      </div>

                      <textarea
                        required
                        value={reviewForm.comment}
                        onChange={(e) => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                        rows={3}
                        placeholder="Ceritakan pengalaman Anda bekerja sama dengan kontraktor ini..."
                        className="w-full px-4 py-3 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium resize-none mb-4"
                      />

                      <div className="flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => setShowForm(false)}
                          className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-200 transition-colors"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 flex items-center gap-2"
                        >
                          {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                          {submitting ? 'MENGIRIM...' : 'KIRIM ULASAN'}
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Reviews List */}
              {reviews.length === 0 ? (
                <div className="text-center py-12">
                  <Star className="text-gray-200 mx-auto mb-3" size={40} />
                  <p className="text-gray-400">Belum ada ulasan untuk kontraktor ini.</p>
                  {canReview && (
                    <button onClick={() => setShowForm(true)} className="mt-4 text-primary font-bold text-sm hover:underline">
                      Jadilah yang pertama memberi ulasan
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <motion.div
                      key={review.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-4"
                    >
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold text-primary shrink-0 overflow-hidden">
                        {review.profiles?.avatar_url ? (
                          <img src={review.profiles.avatar_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          review.profiles?.full_name?.charAt(0) || 'U'
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-secondary text-sm">{review.profiles?.full_name || 'Pengguna'}</span>
                          <span className="text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString('id-ID')}</span>
                        </div>
                        <div className="flex items-center gap-1 mb-2">
                          {[1,2,3,4,5].map(s => (
                            <Star key={s} size={14} className={s <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'} />
                          ))}
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-8">
            <div className="bg-secondary text-white rounded-[3rem] p-10 shadow-2xl relative overflow-hidden text-center flex flex-col items-center">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
              <h2 className="text-2xl mb-2 font-medium uppercase tracking-tight">Tertarik bekerja sama?</h2>
              <p className="text-white/60 mb-10 text-sm">Konsultasikan kebutuhan proyek impian Anda hari ini.</p>
              <Link
                href={`/project/new?contractor=${contractor.id}`}
                className="w-full py-5 bg-primary text-white rounded-2xl font-bold text-sm tracking-wider hover:bg-white hover:text-primary transition-all flex items-center justify-center gap-2 shadow-xl shadow-primary/20 mb-4"
              >
                KONSULTASI SEKARANG
              </Link>
              <Link
                href={`/chat?to=${contractor.id}`}
                className="w-full py-4 bg-white/10 text-white rounded-2xl font-bold text-sm hover:bg-white/20 transition-all flex items-center justify-center gap-2"
              >
                <MessageSquare size={18} /> TINGGALKAN PESAN
              </Link>
            </div>

            <div className="bg-white rounded-[3rem] border border-gray-100 p-10 shadow-sm">
              <h2 className="text-xl mb-6 font-medium uppercase tracking-tight">INFORMASI KONTAK</h2>
              <div className="space-y-5">
                {contractor.phone && (
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Nomor Telepon</span>
                    <span className="text-secondary font-medium">{contractor.phone}</span>
                  </div>
                )}
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Range Harga</span>
                  <span className="text-primary font-bold">{contractor.price_range || 'Bervariasi'}</span>
                </div>
              </div>
            </div>

            {/* Rating Summary */}
            {reviews.length > 0 && (
              <div className="bg-white rounded-[3rem] border border-gray-100 p-10 shadow-sm">
                <h2 className="text-xl mb-6 font-medium uppercase tracking-tight">RINGKASAN RATING</h2>
                <div className="text-center mb-6">
                  <div className="text-6xl font-bold text-secondary">{contractor.rating || '0'}</div>
                  <div className="flex justify-center gap-1 my-2">
                    {[1,2,3,4,5].map(s => (
                      <Star key={s} size={18} className={s <= Math.round(contractor.rating || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'} />
                    ))}
                  </div>
                  <p className="text-xs text-gray-400">dari {contractor.reviews_count || 0} ulasan</p>
                </div>
                {[5,4,3,2,1].map(star => {
                  const count = reviews.filter(r => r.rating === star).length;
                  const pct = reviews.length ? (count / reviews.length) * 100 : 0;
                  return (
                    <div key={star} className="flex items-center gap-3 mb-2">
                      <span className="text-xs font-bold text-gray-400 w-4">{star}</span>
                      <Star size={12} className="text-yellow-400 fill-yellow-400 shrink-0" />
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-gray-400 w-4">{count}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
