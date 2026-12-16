'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, CheckCircle2, Clock, MapPin, Star } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function AdminContractors() {
  const [contractors, setContractors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchContractors();
  }, []);

  const fetchContractors = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('profiles')
        .select('*')
        .eq('role', 'contractor')
        .order('created_at', { ascending: false });

      const { data, error } = await query;
      if (error) throw error;
      setContractors(data || []);
    } catch (err) {
      console.error('Error fetching contractors:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id: string, currentStatus: boolean, name: string) => {
    if (!confirm(`${currentStatus ? 'Cabut verifikasi' : 'Verifikasi'} kontraktor ${name}?`)) return;
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_verified: !currentStatus })
        .eq('id', id);

      if (error) throw error;
      toast.success(`Berhasil ${currentStatus ? 'mencabut verifikasi' : 'memverifikasi'} ${name}`);
      fetchContractors();
    } catch (err: any) {
      toast.error('Gagal: ' + err.message);
    }
  };

  const filtered = contractors.filter(c =>
    !search || c.full_name?.toLowerCase().includes(search.toLowerCase()) || c.location?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-3xl font-medium uppercase tracking-tight">Manajemen Kontraktor</h1>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Cari nama atau lokasi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium"
          />
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-20 flex justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-20 text-center text-gray-400">
            {search ? 'Tidak ada kontraktor yang cocok.' : 'Belum ada kontraktor terdaftar.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="text-left px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Kontraktor</th>
                  <th className="text-left px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Kategori</th>
                  <th className="text-left px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Lokasi</th>
                  <th className="text-left px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Rating</th>
                  <th className="text-left px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-8 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((contractor) => (
                  <motion.tr
                    key={contractor.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold text-primary overflow-hidden shrink-0">
                          {contractor.avatar_url ? (
                            <img src={contractor.avatar_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            contractor.full_name?.charAt(0) || 'K'
                          )}
                        </div>
                        <div>
                          <span className="font-bold text-secondary block">{contractor.full_name}</span>
                          <span className="text-xs text-gray-400">{contractor.phone || '-'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm text-gray-500">{contractor.category || 'Umum'}</td>
                    <td className="px-8 py-5 text-sm text-gray-500">
                      <span className="flex items-center gap-1"><MapPin size={14} /> {contractor.location || '-'}</span>
                    </td>
                    <td className="px-8 py-5 text-sm">
                      <span className="flex items-center gap-1 text-yellow-500 font-bold">
                        <Star size={14} fill="currentColor" /> {contractor.rating || '0'}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                        contractor.is_verified ? 'bg-green-50 text-green-600' : 'bg-yellow-50 text-yellow-600'
                      }`}>
                        {contractor.is_verified ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                        {contractor.is_verified ? 'Verified' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/contractors/${contractor.id}`} className="px-4 py-2 rounded-xl text-xs font-bold bg-gray-100 text-secondary hover:bg-gray-200 transition-all">
                          LIHAT
                        </Link>
                        <button
                          onClick={() => handleVerify(contractor.id, contractor.is_verified, contractor.full_name)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                            contractor.is_verified
                              ? 'bg-red-50 text-red-600 hover:bg-red-100'
                              : 'bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20'
                          }`}
                        >
                          {contractor.is_verified ? 'CABUT' : 'VERIFIKASI'}
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
