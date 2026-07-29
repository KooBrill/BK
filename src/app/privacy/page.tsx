import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Shield } from 'lucide-react';

export const metadata = {
  title: 'Kebijakan Privasi - BangunKarya'
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50 pt-8 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 mb-8 group bg-white px-5 py-3 rounded-2xl shadow-sm hover:shadow-md transition-all">
          <ArrowLeft className="text-gray-400 group-hover:text-primary transition-colors" size={20} />
          <span className="text-sm font-bold text-gray-500 group-hover:text-primary transition-colors uppercase tracking-widest">Kembali ke Beranda</span>
        </Link>
        
        <div className="bg-white rounded-[3rem] p-10 md:p-16 shadow-xl border border-gray-100">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 bg-primary/10 flex items-center justify-center rounded-2xl">
              <Shield className="text-primary w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl lg:text-5xl font-medium tracking-tight">Kebijakan Privasi</h1>
              <p className="text-gray-500 mt-2 font-medium">Terakhir Diperbarui: 27 Maret 2026</p>
            </div>
          </div>

          <div className="prose prose-lg max-w-none text-gray-600 prose-headings:font-medium prose-headings:text-secondary prose-a:text-primary space-y-8">
            <section>
              <h2 className="text-2xl text-secondary mb-4 uppercase tracking-widest text-sm font-bold border-b border-gray-100 pb-2">1. Pendahuluan</h2>
              <p>
                BangunKarya menghargai privasi dan keamanan data identitas Anda. Kebijakan Privasi ini menjelaskan bagaimana 
                informasi pribadi Anda (seperti nama, email, identitas kontraktor, rekening bank, informasi portofolio, dan nomor telepon) 
                kumpulkan, diproses, dan juga dilindungi oleh BangunKarya setiap kali Anda menggunakan platform kami.
              </p>
            </section>

            <section>
              <h2 className="text-2xl text-secondary mb-4 uppercase tracking-widest text-sm font-bold border-b border-gray-100 pb-2">2. Pengumpulan Data</h2>
              <p>
                Informasi yang kami kumpulkan meliputi (namun tidak terbatas pada): 
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-2">
                <li>Data profil akun, termasuk nama, email, dan nomor telepon seluler.</li>
                <li>Dokumen hukum untuk kontraktor yang diunggah saat tahapan verifikasi administrasi di Dashboard Admin.</li>
                <li>Data riwayat komunikasi dan pertukaran penawaran/chat yang Anda lakukan via sistem *messaging* BangunKarya (jika relevan).</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl text-secondary mb-4 uppercase tracking-widest text-sm font-bold border-b border-gray-100 pb-2">3. Penggunaan Data</h2>
              <p>
                Kami menggunakan data pribadi penguna hanya untuk keperluan operasional platform, antara lain:
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-2">
                <li>Menghubungkan Pemilik Proyek dengan Kontraktor yang bersangkutan.</li>
                <li>Melakukan verifikasi latar belakang demi kenyamanan bersama.</li>
                <li>Meningkatkan layanan antarmuka pengguna, analitik keamanan, dan fitur platform aplikasi pada masa mendatang.</li>
              </ul>
              <p className="mt-4">
                <strong>Ingat:</strong> Kami tidak pernah, dan tidak akan pernah menjual informasi dan riwayat pribadi Anda 
                kepada entitas pemasaran eksternal tanpa persetujuan Anda.
              </p>
            </section>

            <section>
              <h2 className="text-2xl text-secondary mb-4 uppercase tracking-widest text-sm font-bold border-b border-gray-100 pb-2">4. Keamanan Penyimpanan Data</h2>
              <p>
                Kami menggunakan platform dan layanan database Supabase. Semua *password* pengguna dan sandi sesi diproteksi melalui protokol hashing end-to-end 
                canggih standar industri, memastikan perlindungan dari intersepsi lalu-lintas jaringan atau serangan tidak sah.
              </p>
            </section>

            <p className="pt-8 text-sm text-gray-400 mt-12 border-t border-gray-100">
              Jika Anda ingin meminta penghapusan permanen dari basis data kami, mohon kirimkan email permintaan ke 
              <a href="mailto:privacy@bangunkarya.com" className="text-primary hover:underline ml-1">privacy@bangunkarya.com</a> dengan subjek "Penghapusan Data".
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
