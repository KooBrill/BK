import React from 'react';
import type { Metadata } from 'next';
import '@/index.css';
import ClientLayout from './ClientLayout';

export const metadata: Metadata = {
  title: 'BangunKarya',
  description: 'Platform penghubung kontraktor konstruksi terverifikasi dengan pemilik proyek di Indonesia.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
