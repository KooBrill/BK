'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Session } from '@supabase/supabase-js';
import { usePathname, useRouter } from 'next/navigation';
import { Navbar, Footer } from '@/components/Layout';
import DashboardLayout from '@/components/DashboardLayout';
import { Toaster } from 'react-hot-toast';

type Profile = {
  id: string;
  role: string | null;
  [key: string]: any;
};

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [userProfile, setUserProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else {
        setUserProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Re-fetch profile on page navigation so name/avatar updates reflect immediately
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) fetchProfile(session.user.id);
    });
  }, [pathname]);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) throw error;
      setUserProfile(data);
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const isAuthPage = pathname === '/login' || pathname === '/register';
  const isAdminPage = pathname === '/bk-manage' || pathname.startsWith('/bk-manage/');
  const isContractorPage =
    pathname === '/contractor' || pathname.startsWith('/contractor/');
  const isOwnerPage = pathname.startsWith('/dashboard');
  const isChatPage = pathname === '/chat';
  
  // Public pages that don't need auth check
  const isPublicPage = pathname === '/' || 
                       pathname === '/about' || 
                       pathname === '/terms' ||
                       pathname === '/privacy' ||
                       pathname === '/cookies' ||
                       pathname === '/categories' ||
                       pathname.startsWith('/contractors') || // Contractors list & detail are public
                       pathname.startsWith('/project/') || // Project detail is public (for sharing)
                       pathname.startsWith('/payment/') || // Payment success/failed pages (Xendit redirect)
                       pathname.startsWith('/forgot-password') ||
                       pathname.startsWith('/reset-password') ||
                       pathname.startsWith('/verify');

  // Only show loading spinner for protected pages
  if (loading && !isPublicPage && !isAuthPage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Protected Route Logic
  if (!session && (isAdminPage || isContractorPage || isOwnerPage || isChatPage)) {
    const returnUrl =
      typeof window !== 'undefined'
        ? window.location.pathname + window.location.search
        : pathname;
    router.push(`/login?redirect=${encodeURIComponent(returnUrl)}`);
    return null;
  }

  if (isAdminPage && userProfile?.role !== 'admin') {
    router.push('/');
    return null;
  }

  if (isContractorPage && userProfile?.role !== 'contractor') {
    router.push('/');
    return null;
  }

  if (isOwnerPage && userProfile?.role && userProfile.role !== 'owner') {
    router.push('/');
    return null;
  }

  if (isAuthPage) {
    return <>{children}</>;
  }

  if (isAdminPage) {
    return (
      <DashboardLayout userType="admin" fullName={userProfile?.full_name} avatarUrl={userProfile?.avatar_url}>
        {children}
      </DashboardLayout>
    );
  }

  if (isContractorPage) {
    return (
      <DashboardLayout userType="contractor" fullName={userProfile?.full_name} avatarUrl={userProfile?.avatar_url}>
        {children}
      </DashboardLayout>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Toaster position="top-center" toastOptions={{ className: 'font-bold text-sm' }} />
      <Navbar userType={userProfile?.role as 'admin' | 'contractor' | 'owner' | null | undefined} />
      <main className="flex-grow pt-20">
        {children}
      </main>
      {!isChatPage && <Footer />}
    </div>
  );
}
