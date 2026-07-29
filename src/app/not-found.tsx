import Link from 'next/link';

import { Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-5rem)] flex flex-col items-center justify-center bg-gray-50 px-4">
      <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
      <p className="text-xl text-gray-600 mb-8 text-center max-w-md">
        Oops! Halaman yang Anda cari tidak ditemukan. Mungkin Anda salah mengetik URL atau URL sudah dihapus.
      </p>
      <Link 
        href="/" 
        className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
      >
        <Home className="w-5 h-5" />
        Kembali ke Beranda
      </Link>
    </div>
  );
}
