'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Save, User, Briefcase, MapPin, Link as LinkIcon, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function ContractorSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    category: '',
    avatar_url: '',
    bio: ''
  });

  const router = useRouter();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.replace('/login');
        return;
      }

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
          bio: data.bio || ''
        });
      }
    } catch (err: any) {
      console.error('Error fetching profile:', err);
      setMessage({ text: 'Gagal memuat profil', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ text: '', type: '' });

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Anda belum login');

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          phone: formData.phone,
          category: formData.category,
          avatar_url: formData.avatar_url,
          bio: formData.bio
        })
        .eq('id', session.user.id);

      if (error) throw error;

      setMessage({ text: 'Profil berhasil diperbarui!', type: 'success' });
    } catch (err: any) {
      setMessage({ text: err.message || 'Gagal menyimpan profil', type: 'error' });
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
          <p className="text-gray-500">Lengkapi profil Anda agar lebih mudah diverifikasi oleh Admin dan dipercaya klien.</p>
        </div>
        <Link href="/contractor" className="px-6 py-3 text-sm font-bold bg-gray-100 text-secondary hover:bg-gray-200 rounded-xl transition-colors">
          KEMBALI KE DASHBOARD
        </Link>
      </div>

      {message.text && (
        <div className={`p-4 rounded-2xl flex items-center gap-3 font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          <AlertCircle size={20} />
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          <div className="flex flex-col md:flex-row gap-8">
            {/* Left Col - Avatar Preview */}
            <div className="md:w-1/3 flex flex-col items-center space-y-4">
              <div className="w-40 h-40 bg-gray-100 rounded-full border-4 border-white shadow-xl overflow-hidden flex items-center justify-center text-gray-400">
                {formData.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={formData.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User size={64} />
                )}
              </div>
              <div className="w-full">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Link Foto Profil (URL)</label>
                <div className="relative">
                  <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="url"
                    name="avatar_url"
                    value={formData.avatar_url}
                    onChange={handleChange}
                    placeholder="https://contoh.com/foto.jpg"
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm font-medium"
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-2">*Gunakan link gambar langsung untuk sementara.</p>
              </div>
            </div>

            {/* Right Col - Form Fields */}
            <div className="md:w-2/3 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Deskripsi / Bio Singkat</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Ceritakan tentang layanan Anda, pengalaman, dan keunggulan kompetitif..."
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm font-medium resize-none"
                />
              </div>

            </div>
          </div>

          <div className="pt-6 border-t border-gray-50 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-4 bg-primary text-white font-bold rounded-2xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                  MENYIMPAN...
                </>
              ) : (
                <>
                  <Save size={20} />
                  SIMPAN PERUBAHAN
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
