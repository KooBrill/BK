'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Save, User, Briefcase, Camera, Loader2, Plus, Trash2, ImagePlus } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';

export default function ContractorSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingPortfolio, setUploadingPortfolio] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [portfolio, setPortfolio] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const portfolioInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    full_name: '', phone: '', category: '',
    avatar_url: '', bio: '', location: '', price_range: '',
  });

  const router = useRouter();

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.replace('/login'); return; }
      setUserId(session.user.id);

      const [{ data }, { data: portfolioData }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', session.user.id).single(),
        supabase.from('portfolio').select('*').eq('contractor_id', session.user.id).order('created_at', { ascending: false }),
      ]);

      if (data) {
        setFormData({
          full_name: data.full_name || '', phone: data.phone || '',
          category: data.category || '', avatar_url: data.avatar_url || '',
          bio: data.bio || '', location: data.location || '', price_range: data.price_range || '',
        });
      }
      setPortfolio(portfolioData || []);
    } catch (err: any) {
      toast.error('Gagal memuat profil');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;
    if (!file.type.startsWith('image/')) { toast.error('File harus berupa gambar.'); return; }
    if (file.size > 2 * 1024 * 1024) { toast.error('Ukuran foto maksimal 2MB.'); return; }

    setUploadingAvatar(true);
    try {
      const ext = file.name.split('.').pop();
      const filePath = `${userId}/avatar.${ext}`;
      const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(filePath);
      await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', userId);
      setFormData(prev => ({ ...prev, avatar_url: `${publicUrl}?t=${Date.now()}` }));
      toast.success('Foto profil berhasil diperbarui!');
    } catch (err: any) {
      toast.error('Gagal upload foto: ' + err.message);
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePortfolioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !userId) return;

    // max 5 foto portfolio
    if (portfolio.length + files.length > 10) {
      toast.error('Maksimal 10 foto portfolio.');
      return;
    }

    setUploadingPortfolio(true);
    try {
      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;
        if (file.size > 5 * 1024 * 1024) { toast.error(`${file.name} terlalu besar (maks 5MB).`); continue; }

        const ext = file.name.split('.').pop();
        const filePath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

        const { error: uploadError } = await supabase.storage.from('portfolio').upload(filePath, file);
        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage.from('portfolio').getPublicUrl(filePath);

        const { error: insertError } = await supabase.from('portfolio').insert({
          contractor_id: userId,
          image_url: publicUrl,
          title: file.name.replace(/\.[^/.]+$/, ''),
        });
        if (insertError) throw insertError;
      }
      toast.success('Foto portfolio berhasil diupload!');
      fetchProfile();
    } catch (err: any) {
      toast.error('Gagal upload portfolio: ' + err.message);
    } finally {
      setUploadingPortfolio(false);
      if (portfolioInputRef.current) portfolioInputRef.current.value = '';
    }
  };

  const handleDeletePortfolio = async (item: any) => {
    if (!confirm('Hapus foto ini dari portfolio?')) return;
    try {
      // Extract storage path from URL
      const url = new URL(item.image_url);
      const pathParts = url.pathname.split('/portfolio/');
      if (pathParts[1]) {
        await supabase.storage.from('portfolio').remove([pathParts[1]]);
      }
      await supabase.from('portfolio').delete().eq('id', item.id);
      toast.success('Foto dihapus.');
      setPortfolio(prev => prev.filter(p => p.id !== item.id));
    } catch (err: any) {
      toast.error('Gagal menghapus: ' + err.message);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    try {
      const { error } = await supabase.from('profiles').update({
        full_name: formData.full_name, phone: formData.phone,
        category: formData.category, bio: formData.bio,
        location: formData.location, price_range: formData.price_range,
      }).eq('id', userId);
      if (error) throw error;
      toast.success('Profil berhasil diperbarui!');
    } catch (err: any) {
      toast.error(err.message || 'Gagal menyimpan profil');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-center bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
        <div>
          <h1 className="text-3xl font-medium tracking-tight uppercase mb-2">PENGATURAN PROFIL</h1>
          <p className="text-gray-500">Lengkapi profil Anda agar lebih mudah diverifikasi dan dipercaya klien.</p>
        </div>
        <Link href="/contractor" className="px-6 py-3 text-sm font-bold bg-gray-100 text-secondary hover:bg-gray-200 rounded-xl transition-colors">
          KEMBALI
        </Link>
      </div>

      {/* Profile Form */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Avatar */}
            <div className="md:w-1/3 flex flex-col items-center gap-4">
              <div className="relative group">
                <div className="w-40 h-40 bg-gray-100 rounded-full border-4 border-white shadow-xl overflow-hidden flex items-center justify-center text-gray-400">
                  {uploadingAvatar ? <Loader2 className="animate-spin text-primary" size={40} /> :
                    formData.avatar_url ? <img src={formData.avatar_url} alt="Avatar" className="w-full h-full object-cover" /> :
                    <User size={64} />}
                </div>
                <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploadingAvatar}
                  className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed">
                  <Camera className="text-white" size={28} />
                  <span className="text-white text-xs font-bold">GANTI FOTO</span>
                </button>
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploadingAvatar}
                className="px-5 py-2 bg-gray-100 text-secondary rounded-xl text-xs font-bold hover:bg-gray-200 transition-colors disabled:opacity-50 flex items-center gap-2">
                <Camera size={16} /> {uploadingAvatar ? 'MENGUPLOAD...' : 'UPLOAD FOTO'}
              </button>
              <p className="text-[10px] text-gray-400 text-center">JPG, PNG, WebP. Maks 2MB.</p>
            </div>

            {/* Fields */}
            <div className="md:w-2/3 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Nama Lengkap / Perusahaan</label>
                  <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm font-medium" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">No. WhatsApp</label>
                  <input type="text" name="phone" value={formData.phone} onChange={handleChange} required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm font-medium" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Lokasi</label>
                  <input type="text" name="location" value={formData.location} onChange={handleChange} placeholder="Cth: Jakarta Selatan"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm font-medium" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Range Harga</label>
                  <input type="text" name="price_range" value={formData.price_range} onChange={handleChange} placeholder="Cth: Rp 50jt - 500jt"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm font-medium" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Kategori Spesialisasi</label>
                <div className="relative">
                  <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <select name="category" value={formData.category} onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm font-medium appearance-none">
                    <option value="">Pilih Kategori...</option>
                    <option value="Kontraktor Umum">Kontraktor Umum</option>
                    <option value="Desain Interior">Desain Interior</option>
                    <option value="Arsitektur">Arsitektur</option>
                    <option value="Renovasi Rumah">Renovasi Rumah</option>
                    <option value="Baja & Kanopi">Baja & Kanopi</option>
                    <option value="Mekanikal & Elektrikal">Mekanikal & Elektrikal</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Bio / Deskripsi</label>
                <textarea name="bio" value={formData.bio} onChange={handleChange} rows={4}
                  placeholder="Ceritakan tentang layanan, pengalaman, dan keunggulan Anda..."
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm font-medium resize-none" />
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-50 flex justify-end">
            <button type="submit" disabled={saving}
              className="px-8 py-4 bg-primary text-white font-bold rounded-2xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 flex items-center gap-2">
              {saving ? <><Loader2 className="animate-spin" size={20} /> MENYIMPAN...</> : <><Save size={20} /> SIMPAN PERUBAHAN</>}
            </button>
          </div>
        </form>
      </div>

      {/* Portfolio Section */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-medium uppercase tracking-tight">FOTO PORTFOLIO</h2>
            <p className="text-gray-400 text-sm mt-1">Upload foto hasil pekerjaan Anda. Maks 10 foto, 5MB per foto.</p>
          </div>
          <div>
            <input ref={portfolioInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handlePortfolioUpload} />
            <button type="button" onClick={() => portfolioInputRef.current?.click()} disabled={uploadingPortfolio || portfolio.length >= 10}
              className="px-5 py-3 bg-primary text-white rounded-xl text-sm font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 flex items-center gap-2">
              {uploadingPortfolio ? <><Loader2 size={16} className="animate-spin" /> MENGUPLOAD...</> : <><ImagePlus size={16} /> TAMBAH FOTO</>}
            </button>
          </div>
        </div>

        {portfolio.length === 0 ? (
          <button type="button" onClick={() => portfolioInputRef.current?.click()} disabled={uploadingPortfolio}
            className="w-full border-2 border-dashed border-gray-200 rounded-2xl p-12 flex flex-col items-center gap-3 hover:border-primary hover:bg-primary/5 transition-all group">
            <ImagePlus className="text-gray-300 group-hover:text-primary transition-colors" size={40} />
            <p className="text-gray-400 font-medium text-sm">Klik untuk upload foto hasil pekerjaan</p>
            <p className="text-gray-300 text-xs">JPG, PNG, WebP — Maks 5MB per foto</p>
          </button>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {portfolio.map((item) => (
              <div key={item.id} className="relative group aspect-square rounded-2xl overflow-hidden bg-gray-100">
                <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button onClick={() => handleDeletePortfolio(item)}
                    className="p-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
                {item.title && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                    <p className="text-white text-xs font-medium truncate">{item.title}</p>
                  </div>
                )}
              </div>
            ))}
            {portfolio.length < 10 && (
              <button type="button" onClick={() => portfolioInputRef.current?.click()} disabled={uploadingPortfolio}
                className="aspect-square rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-2 hover:border-primary hover:bg-primary/5 transition-all group disabled:opacity-50">
                <Plus className="text-gray-300 group-hover:text-primary transition-colors" size={28} />
                <span className="text-xs text-gray-400 font-medium">Tambah</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}


export default function ContractorSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    category: '',
    avatar_url: '',
    bio: '',
    location: '',
    price_range: '',
  });

  const router = useRouter();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.replace('/login'); return; }
      setUserId(session.user.id);

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (error) throw error;

      if (data) {
        setFormData({
          full_name: data.full_name || '',
          phone: data.phone || '',
          category: data.category || '',
          avatar_url: data.avatar_url || '',
          bio: data.bio || '',
          location: data.location || '',
          price_range: data.price_range || '',
        });
      }
    } catch (err: any) {
      toast.error('Gagal memuat profil');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;

    // Validate file type and size (max 2MB)
    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Ukuran foto maksimal 2MB.');
      return;
    }

    setUploadingAvatar(true);
    try {
      const ext = file.name.split('.').pop();
      const filePath = `${userId}/avatar.${ext}`;

      // Upload to Supabase Storage bucket "avatars"
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // Add cache-busting param so browser reloads the image
      const urlWithCacheBust = `${publicUrl}?t=${Date.now()}`;

      // Save to profile
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', userId);

      if (updateError) throw updateError;

      setFormData(prev => ({ ...prev, avatar_url: urlWithCacheBust }));
      toast.success('Foto profil berhasil diperbarui!');
    } catch (err: any) {
      toast.error('Gagal upload foto: ' + err.message);
    } finally {
      setUploadingAvatar(false);
      // Reset input so same file can be re-selected
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          phone: formData.phone,
          category: formData.category,
          bio: formData.bio,
          location: formData.location,
          price_range: formData.price_range,
        })
        .eq('id', userId);

      if (error) throw error;
      toast.success('Profil berhasil diperbarui!');
    } catch (err: any) {
      toast.error(err.message || 'Gagal menyimpan profil');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-center bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
        <div>
          <h1 className="text-3xl font-medium tracking-tight uppercase mb-2">PENGATURAN PROFIL</h1>
          <p className="text-gray-500">Lengkapi profil Anda agar lebih mudah diverifikasi dan dipercaya klien.</p>
        </div>
        <Link href="/contractor" className="px-6 py-3 text-sm font-bold bg-gray-100 text-secondary hover:bg-gray-200 rounded-xl transition-colors">
          KEMBALI
        </Link>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="flex flex-col md:flex-row gap-8">

            {/* Avatar Upload */}
            <div className="md:w-1/3 flex flex-col items-center gap-4">
              <div className="relative group">
                <div className="w-40 h-40 bg-gray-100 rounded-full border-4 border-white shadow-xl overflow-hidden flex items-center justify-center text-gray-400">
                  {uploadingAvatar ? (
                    <Loader2 className="animate-spin text-primary" size={40} />
                  ) : formData.avatar_url ? (
                    <img src={formData.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <User size={64} />
                  )}
                </div>
                {/* Overlay click to upload */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingAvatar}
                  className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Camera className="text-white" size={28} />
                  <span className="text-white text-xs font-bold">GANTI FOTO</span>
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="px-5 py-2 bg-gray-100 text-secondary rounded-xl text-xs font-bold hover:bg-gray-200 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                <Camera size={16} />
                {uploadingAvatar ? 'MENGUPLOAD...' : 'UPLOAD FOTO'}
              </button>
              <p className="text-[10px] text-gray-400 text-center">JPG, PNG, WebP. Maks 2MB.</p>
            </div>

            {/* Form Fields */}
            <div className="md:w-2/3 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Nama Lengkap / Perusahaan</label>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">No. WhatsApp</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Lokasi</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Cth: Jakarta Selatan"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Range Harga</label>
                  <input
                    type="text"
                    name="price_range"
                    value={formData.price_range}
                    onChange={handleChange}
                    placeholder="Cth: Rp 50jt - 500jt"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Kategori Spesialisasi</label>
                <div className="relative">
                  <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm font-medium appearance-none"
                  >
                    <option value="">Pilih Kategori...</option>
                    <option value="Kontraktor Umum">Kontraktor Umum</option>
                    <option value="Desain Interior">Desain Interior</option>
                    <option value="Arsitektur">Arsitektur</option>
                    <option value="Renovasi Rumah">Renovasi Rumah</option>
                    <option value="Baja & Kanopi">Baja & Kanopi</option>
                    <option value="Mekanikal & Elektrikal">Mekanikal & Elektrikal</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Bio / Deskripsi</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Ceritakan tentang layanan, pengalaman, dan keunggulan Anda..."
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm font-medium resize-none"
                />
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-50 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-4 bg-primary text-white font-bold rounded-2xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 flex items-center gap-2"
            >
              {saving ? (
                <><Loader2 className="animate-spin" size={20} /> MENYIMPAN...</>
              ) : (
                <><Save size={20} /> SIMPAN PERUBAHAN</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
