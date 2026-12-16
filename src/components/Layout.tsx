'use client';
import { ReactNode, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

import { Menu, X, Hammer, LogOut, LayoutDashboard, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';

interface NavbarProps {
  userType?: 'admin' | 'contractor' | 'owner' | null;
}

export function Navbar({ userType }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    router.push('/logout');
  };

  const navLinks = [
    { name: 'Beranda', path: '/' },
    { name: 'Cari Kontraktor', path: '/contractors' },
    { name: 'Tentang Kami', path: '/about' },
  ];

  const dashboardLink = userType === 'admin' ? '/bk-manage' : userType === 'contractor' ? '/contractor' : '/dashboard';

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-primary flex items-center justify-center rounded-lg group-hover:rotate-12 transition-transform">
                <Hammer className="text-white w-6 h-6" />
              </div>
              <span className="text-2xl font-display text-secondary tracking-tighter">BANGUNKARYA</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => {
              // Special handling for homepage - only exact match
              const isActive = link.path === '/' 
                ? pathname === '/' 
                : pathname === link.path || pathname.startsWith(link.path + '/');
              return (
                <Link
                  key={link.path}
                  href={link.path}
                  className={`text-sm font-medium transition-colors hover:text-primary ${
                    isActive ? 'text-primary' : 'text-secondary/70'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
            
            {userType ? (
              <div className="flex items-center gap-4">
                <Link href={dashboardLink} className="flex items-center gap-2 px-4 py-2 bg-secondary text-white rounded-full text-sm font-medium hover:bg-secondary/90 transition-colors">
                  <LayoutDashboard size={16} />
                  Dashboard
                </Link>
                {userType === 'owner' && (
                  <Link
                    href="/dashboard/profile"
                    className={`p-2 transition-colors ${
                      pathname === '/dashboard/profile' ? 'text-primary' : 'text-secondary/70 hover:text-primary'
                    }`}
                    title="Pengaturan Profil"
                  >
                    <Settings size={20} />
                  </Link>
                )}
                <button 
                  onClick={handleLogout}
                  className="p-2 text-secondary/70 hover:text-red-500 transition-colors"
                  title="Keluar"
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link href="/login" className="text-sm font-medium text-secondary/70 hover:text-primary transition-colors">
                  Masuk
                </Link>
                <Link href="/register" className="px-6 py-2 bg-primary text-white rounded-full text-sm font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20">
                  Daftar Sekarang
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-secondary hover:text-primary transition-colors"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-gray-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navLinks.map((link) => {
                // Special handling for homepage - only exact match
                const isActive = link.path === '/' 
                  ? pathname === '/' 
                  : pathname === link.path || pathname.startsWith(link.path + '/');
                return (
                  <Link
                    key={link.path}
                    href={link.path}
                    onClick={() => setIsOpen(false)}
                    className={`block px-3 py-4 text-base font-medium border-b border-gray-50 ${
                      isActive ? 'text-primary' : 'text-secondary hover:text-primary'
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
              <div className="pt-4 flex flex-col gap-3">
                {userType ? (
                  <>
                    <Link
                      href={dashboardLink}
                      onClick={() => setIsOpen(false)}
                      className="w-full px-4 py-3 bg-secondary text-white text-center rounded-xl font-medium"
                    >
                      Dashboard
                    </Link>
                    {userType === 'owner' && (
                      <Link
                        href="/dashboard/profile"
                        onClick={() => setIsOpen(false)}
                        className="w-full px-4 py-3 text-secondary text-center font-medium border border-gray-200 rounded-xl"
                      >
                        Pengaturan Profil
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full px-4 py-3 text-red-500 text-center font-medium border border-red-100 rounded-xl bg-red-50"
                    >
                      Keluar
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setIsOpen(false)}
                      className="w-full px-4 py-3 text-secondary text-center font-medium border border-gray-200 rounded-xl"
                    >
                      Masuk
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setIsOpen(false)}
                      className="w-full px-4 py-3 bg-primary text-white text-center rounded-xl font-medium"
                    >
                      Daftar Sekarang
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="bg-secondary text-white pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-primary flex items-center justify-center rounded-lg">
                <Hammer className="text-white w-6 h-6" />
              </div>
              <span className="text-2xl font-display tracking-tighter">BANGUNKARYA</span>
            </Link>
            <p className="text-white/60 max-w-sm mb-8">
              Platform terpercaya untuk menemukan kontraktor konstruksi profesional dan terverifikasi di seluruh Indonesia. Bangun impian Anda dengan aman dan transparan.
            </p>
            <div className="flex gap-4">
              {/* Social Icons */}
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors cursor-pointer">
                <span className="sr-only">Facebook</span>
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"></path></svg>
              </div>
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors cursor-pointer">
                <span className="sr-only">Instagram</span>
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.668-.072-4.947C23.727 2.69 21.31.272 16.948.072 15.668.014 15.259 0 12 0z"></path><path d="M12 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8z"></path><path d="M18.406 4.155a1.44 1.44 0 100 2.879 1.44 1.44 0 000-2.879z"></path></svg>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="text-lg font-display mb-6">Layanan</h4>
            <ul className="space-y-4 text-white/60">
              <li><Link href="#" className="hover:text-primary transition-colors">Renovasi Rumah</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Bangun Baru</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Desain Interior</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Konsultasi Arsitek</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-display mb-6">Perusahaan</h4>
            <ul className="space-y-4 text-white/60">
              <li><Link href="#" className="hover:text-primary transition-colors">Tentang Kami</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Karir</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Kontak</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Kebijakan Privasi</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-white/40 text-sm">
          <p>© 2026 BangunKarya. All rights reserved.</p>
          <div className="flex gap-8">
            <Link href="#" className="hover:text-white transition-colors">Syarat & Ketentuan</Link>
            <Link href="#" className="hover:text-white transition-colors">Pusat Bantuan</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
