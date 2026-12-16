'use client';
import { ReactNode, useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Toaster } from 'react-hot-toast';

import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  MessageSquare, 
  Settings, 
  LogOut, 
  Bell, 
  Search,
  Menu,
  X,
  Hammer
} from 'lucide-react';

interface DashboardLayoutProps {
  children: ReactNode;
  userType: 'admin' | 'contractor';
  avatarUrl?: string;
  fullName?: string;
}

export default function DashboardLayout({ children, userType, avatarUrl, fullName }: DashboardLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      let query;
      if (userType === 'contractor') {
        // Notif untuk kontraktor: proyek baru yang menunggu konfirmasi
        query = supabase
          .from('projects')
          .select('id, title, status, created_at, profiles!owner_id(full_name)')
          .eq('contractor_id', session.user.id)
          .eq('status', 'pending_contractor')
          .order('created_at', { ascending: false })
          .limit(5);
      } else {
        // Notif untuk admin: kontraktor baru yang belum diverifikasi
        query = supabase
          .from('profiles')
          .select('id, full_name, created_at, category')
          .eq('role', 'contractor')
          .eq('is_verified', false)
          .order('created_at', { ascending: false })
          .limit(5);
      }

      const { data } = await query;
      setNotifications(data || []);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  const adminLinks = [
    { name: 'Overview', path: '/bk-manage', icon: <LayoutDashboard size={20} /> },
    { name: 'Kontraktor', path: '/bk-manage/contractors', icon: <Users size={20} /> },
    { name: 'Proyek', path: '/bk-manage/projects', icon: <Briefcase size={20} /> },
    { name: 'Pengaturan', path: '/bk-manage/settings', icon: <Settings size={20} /> },
  ];

  const contractorLinks = [
    { name: 'Dashboard', path: '/contractor', icon: <LayoutDashboard size={20} /> },
    { name: 'Proyek Saya', path: '/contractor/projects', icon: <Briefcase size={20} /> },
    { name: 'Permintaan', path: '/contractor/requests', icon: <Bell size={20} /> },
    { name: 'Profil', path: '/contractor/profile', icon: <Settings size={20} /> },
  ];

  const links = userType === 'admin' ? adminLinks : contractorLinks;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Toaster position="top-center" toastOptions={{ className: 'font-bold text-sm' }} />
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-secondary text-white transition-transform duration-300 transform
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:inset-0
      `}>
        <div className="h-full flex flex-col">
          <div className="p-8 flex items-center gap-3">
            <div className="w-10 h-10 bg-primary flex items-center justify-center rounded-lg">
              <Hammer className="text-white w-6 h-6" />
            </div>
            <span className="text-2xl font-display tracking-tighter">BANGUNKARYA</span>
          </div>

          <nav className="flex-1 px-4 space-y-2">
            {links.map((link) => (
              <Link
                key={link.path}
                href={link.path}
                className={`
                  flex items-center gap-4 px-4 py-4 rounded-2xl transition-all font-medium
                  ${pathname === link.path 
                    ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                    : 'text-white/60 hover:bg-white/5 hover:text-white'}
                `}
              >
                {link.icon}
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t border-white/5">
            <button className="flex items-center gap-4 w-full px-4 py-4 rounded-2xl text-white/60 hover:bg-red-500/10 hover:text-red-500 transition-all font-medium" onClick={handleLogout}>
              <LogOut size={20} />
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 text-secondary"
            >
              {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div className="relative hidden md:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Cari sesuatu..." 
                className="pl-12 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 w-80"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="relative p-2 text-gray-400 hover:text-primary transition-colors"
              >
                <Bell size={22} />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                    {notifications.length}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-50 flex justify-between items-center">
                    <span className="font-bold text-secondary text-sm uppercase tracking-wider">Notifikasi</span>
                    <span className="text-xs text-gray-400">{notifications.length} baru</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-gray-400 text-sm">Tidak ada notifikasi baru.</div>
                    ) : notifications.map((notif) => (
                      <Link
                        key={notif.id}
                        href={userType === 'contractor' ? `/project/${notif.id}` : `/bk-manage/contractors`}
                        onClick={() => setIsNotifOpen(false)}
                        className="flex items-start gap-3 px-5 py-4 hover:bg-gray-50 transition-colors"
                      >
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                          <Bell size={14} className="text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-secondary truncate">
                            {userType === 'contractor' ? notif.title : notif.full_name}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {userType === 'contractor'
                              ? `Permintaan proyek baru dari ${(notif as any).profiles?.full_name || 'klien'}`
                              : `Kontraktor baru menunggu verifikasi`}
                          </p>
                          <p className="text-[10px] text-gray-300 mt-1">
                            {new Date(notif.created_at).toLocaleDateString('id-ID')}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                  <div className="px-5 py-3 border-t border-gray-50">
                    <Link
                      href={userType === 'contractor' ? '/contractor/requests' : '/bk-manage/contractors'}
                      onClick={() => setIsNotifOpen(false)}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      Lihat semua →
                    </Link>
                  </div>
                </div>
              )}
            </div>
            <Link href={userType === 'admin' ? '/bk-manage/settings' : '/contractor/profile'} className="flex items-center gap-3 pl-6 border-l border-gray-100 hover:opacity-80 transition-opacity cursor-pointer">
              <div className="text-right hidden sm:block">
                <span className="block text-sm font-bold text-secondary">
                  {fullName ? fullName : (userType === 'admin' ? 'Admin Panel' : 'PT Bangun Sejahtera')}
                </span>
                <span className="block text-xs text-gray-400">
                  {userType === 'admin' ? 'Super Admin' : 'Kontraktor Utama'}
                </span>
              </div>
              <div className="w-10 h-10 rounded-full border-2 border-primary/20 overflow-hidden flex justify-center items-center bg-gray-100 text-primary font-bold">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  (fullName?.charAt(0) || 'U').toUpperCase()
                )}
              </div>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
