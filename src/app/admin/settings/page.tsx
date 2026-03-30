'use client';
import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'react-hot-toast';
import { User, Phone, Save, ShieldCheck, Camera, Loader2 } from 'lucide-react';

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      setUserId(session.user.id);

      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, phone, avatar_url')
        .eq('id', session.user.id)
        .single();

      if (profile) {
        const names = (profile.full_name || '').split(' ');
        setFormData({
          firstName: names[0] || '',
          lastName: names.slice(1).join(' ') || '',
          phone: profile.phone || ''
        });
        setAvatarUrl(profile.avatar_url || '');
      }
    } catch (err) {
      console.error('Error fetching profile', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;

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

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', userId);

      if (updateError) throw updateError;

      setAvatarUrl(`${publicUrl}?t=${Date.now()}`);
      toast.success('Foto profil berhasil diperbarui!');
    } catch (err: any) {
      toast.error('Gagal upload foto: ' + err.message);
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    try {
      const fullName = `${formData.firstName} ${formData.lastName}`.trim();
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: fullName, phone: formData.phone })
        .eq('id', userId);

      if (error) throw error;
      toast.success('Profil berhasil diperbarui!');
    } catch (err: any) {
      toast.error('Gagal memperbarui profil: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display text-secondary mb-2">Pengaturan Profil</h1>
        <p className="text-gray-500">Kelola informasi pribadi dan preferensi akun Admin Anda.</p>
      </div>

      {loading ? (
        <div className="animate-pulse h-64 bg-gray-100 rounded-[2rem]"></div>
      ) : (
        <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-sm border border-gray-100">

          {/* Avatar Section */}
          <div className="flex items-center gap-6 mb-10 pb-8 border-b border-gray-50">
            <div className="relative group shrink-0">
              <div className="w-24 h-24 rounded-2xl border-4 border-gray-50 shadow-sm overflow-hidden bg-gray-100 flex items-center justify-center text-gray-400">
                {uploadingAvatar ? (
                  <Loader2 className="animate-spin text-primary" size={32} />
                ) : avatarUrl ? (
                  <img src={avatarUrl} alt="Admin" className="w-full h-full object-cover" />
                ) : (
                  <User size={40} />
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
              >
                <Camera className="text-white" size={22} />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />

            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-xl font-bold text-secondary">{formData.firstName} {formData.lastName}</h2>
                <ShieldCheck className="text-primary w-5 h-5" />
              </div>
              <p className="text-gray-400 text-sm font-medium mb-2">Administrator Sistem</p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="px-4 py-1.5 bg-gray-100 text-secondary rounded-lg text-xs font-bold hover:bg-gray-200 transition-colors disabled:opacity-50 flex items-center gap-1.5"
              >
                <Camera size={14} />
                {uploadingAvatar ? 'MENGUPLOAD...' : 'GANTI FOTO'}
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Nama Depan</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-xl border border-transparent focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Nama Belakang</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-xl border border-transparent focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Nomor Telepon</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-xl border border-transparent focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium"
                />
              </div>
            </div>

            <div className="pt-6">
              <button
                type="submit"
                disabled={saving}
                className="px-8 py-4 bg-secondary text-white rounded-xl font-bold flex items-center gap-2 hover:bg-secondary/90 shadow-lg shadow-secondary/20 transition-all disabled:opacity-50"
              >
                {saving ? <><Loader2 className="animate-spin" size={20} /> MENYIMPAN...</> : <><Save size={20} /> SIMPAN PERUBAHAN</>}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
