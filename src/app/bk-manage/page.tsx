'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Briefcase, TrendingUp, DollarSign, Star, MoreVertical, CheckCircle2, Clock, XCircle, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any[]>([]);
  const [recentContractors, setRecentContractors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // Fetch Stats
      const { count: contractorCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'contractor');

      const { count: projectCount } = await supabase
        .from('projects')
        .select('*', { count: 'exact', head: true });

      const { data: projectsData } = await supabase
        .from('projects')
        .select('budget');
      
      const totalBudget = projectsData?.reduce((acc, curr) => acc + (Number(curr.budget) || 0), 0) || 0;

      setStats([
        { name: 'Total Kontraktor', value: contractorCount?.toString() || '0', icon: <Users />, color: 'bg-blue-500' },
        { name: 'Total Proyek', value: projectCount?.toString() || '0', icon: <Briefcase />, color: 'bg-orange-500' },
        { name: 'Nilai Proyek', value: new Intl.NumberFormat('id-ID', { notation: 'compact' }).format(totalBudget), icon: <DollarSign />, color: 'bg-green-500' },
        { name: 'Admin Terdaftar', value: '1', icon: <ShieldCheck />, color: 'bg-purple-500' },
      ]);

      // Fetch Recent Contractors
      const { data: contractorsData } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'contractor')
        .order('created_at', { ascending: false })
        .limit(5);
      
      setRecentContractors(contractorsData || []);

    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id: string, currentStatus: boolean, contractorName: string) => {
    if (!confirm(`Apakah Anda yakin ingin ${currentStatus ? 'mencabut verifikasi' : 'memverifikasi'} kontraktor ${contractorName}?`)) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_verified: !currentStatus })
        .eq('id', id);

      if (error) throw error;
      
      alert(`Berhasil ${currentStatus ? 'mencabut verifikasi' : 'memverifikasi'} kontraktor ${contractorName}!`);
      // Refresh data
      fetchAdminData();
    } catch (err: any) {
      alert('Gagal mengupdate status: ' + err.message);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl mb-2 font-medium uppercase tracking-tight">OVERVIEW PANEL</h1>
        <p className="text-gray-500">Selamat datang kembali, Admin. Berikut adalah ringkasan platform hari ini.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`w-12 h-12 ${stat.color} text-white rounded-2xl flex items-center justify-center shadow-lg shadow-current/20`}>
                {stat.icon}
              </div>
            </div>
            <div className="text-2xl font-display mb-1">{stat.value}</div>
            <div className="text-sm text-gray-400 font-medium">{stat.name}</div>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contractor Table */}
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-gray-50 flex justify-between items-center">
            <h2 className="text-xl font-medium">KONTRAKTOR TERBARU</h2>
            <button className="text-primary font-bold text-sm hover:underline">LIHAT SEMUA</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="text-left px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Nama Perusahaan</th>
                  <th className="text-left px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Kategori</th>
                  <th className="text-left px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-8 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-8 py-20 text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mx-auto"></div>
                    </td>
                  </tr>
                ) : recentContractors.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-8 py-20 text-center text-gray-400">Belum ada kontraktor terdaftar.</td>
                  </tr>
                ) : (
                  recentContractors.map((contractor) => (
                    <tr key={contractor.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-display text-primary overflow-hidden">
                            {contractor.avatar_url ? (
                              <img src={contractor.avatar_url} alt="" className="w-full h-full object-cover" />
                            ) : (
                              contractor.full_name?.charAt(0) || 'K'
                            )}
                          </div>
                          <span className="font-bold text-secondary">{contractor.full_name}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-sm text-gray-500">{contractor.category || 'Umum'}</td>
                      <td className="px-8 py-6">
                        <span className={`
                          inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold
                          ${contractor.is_verified ? 'bg-green-50 text-green-600' : 'bg-yellow-50 text-yellow-600'}
                        `}>
                          {contractor.is_verified ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                          {contractor.is_verified ? 'Verified' : 'Pending'}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-right">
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
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity Feed / Platform Info */}
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8">
          <h2 className="text-xl mb-8 font-medium">INFO PLATFORM</h2>
          <div className="space-y-6">
            <div className="p-6 rounded-3xl bg-primary/5 border border-primary/10">
              <h4 className="font-bold text-primary mb-2">Sistem Sehat</h4>
              <p className="text-xs text-primary/70 leading-relaxed">
                Platform BangunKarya terhubung dengan Supabase self-hosted. Semua data tersinkronisasi secara real-time.
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Database Status</span>
                <span className="text-green-500 font-bold flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  Online
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Auth Service</span>
                <span className="text-green-500 font-bold">Active</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Storage</span>
                <span className="text-green-500 font-bold">Connected</span>
              </div>
            </div>
          </div>
          
          <div className="mt-12 pt-8 border-t border-gray-50">
            <button className="w-full py-4 bg-secondary text-white rounded-2xl text-sm font-bold hover:bg-primary transition-all">
              PENGATURAN SISTEM
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
