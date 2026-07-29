import React from 'react';
import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';

export const metadata = {
  title: 'Syarat & Ketentuan - BangunKarya'
};

export default function TermsPage() {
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
              <FileText className="text-primary w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl lg:text-5xl font-medium tracking-tight">Syarat & Ketentuan</h1>
              <p className="text-gray-500 mt-2 font-medium">Terakhir Diperbarui: 27 Maret 2026</p>
            </div>
          </div>

          <div className="prose prose-lg max-w-none text-gray-600 prose-headings:font-medium prose-headings:text-secondary prose-a:text-primary space-y-8">
            <section>
              <h2 className="text-2xl text-secondary mb-4 uppercase tracking-widest text-sm font-bold border-b border-gray-100 pb-2">1. Pendahuluan</h2>
              <p>
                Selamat datang di BangunKarya. Dengan mengakses dan menggunakan layanan platform kami ("Platform"), Anda ("Pengguna", "Klien", atau "Kontraktor") 
                dianggap telah membaca, memahami, dan menyetujui seluruh isi Syarat & Ketentuan ini. Jika Anda tidak menyetujui syarat-syarat ini, harap berhenti 
                menggunakan Platform kami.
              </p>
            </section>

            <section>
              <h2 className="text-2xl text-secondary mb-4 uppercase tracking-widest text-sm font-bold border-b border-gray-100 pb-2">2. Definisi Pengguna</h2>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Pemilik Proyek (Klien)</strong>: Pengguna terdaftar yang mencari dan mempekerjakan kontraktor untuk proyek konstruksi mereka.</li>
                <li><strong>Kontraktor</strong>: Pengguna terdaftar yang menyediakan jasa konstruksi, desain, atau pembangunan dan telah melewati verifikasi oleh pihak BangunKarya.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl text-secondary mb-4 uppercase tracking-widest text-sm font-bold border-b border-gray-100 pb-2">3. Layanan Kami</h2>
              <p>
                BangunKarya berfungsi semata-mata sebagai platform teknologi penengah yang menghubungkan Pemilik Proyek dengan Kontraktor. 
                Kami tidak menyediakan layanan konstruksi secara langsung. Oleh karena itu, BangunKarya tidak bertanggung jawab atas kualitas 
                pekerjaan akhir, keterlambatan material, atau kecelakan kerja yang terjadi di lapangan.
              </p>
            </section>

            <section>
              <h2 className="text-2xl text-secondary mb-4 uppercase tracking-widest text-sm font-bold border-b border-gray-100 pb-2">4. Pembayaran & Sistem Escrow</h2>
              <p>
                Demi keamanan kedua belah pihak, seluruh transaksi dilakukan menggunakan Sistem Escrow rekening bersama BangunKarya. 
                Dana yang disetorkan Klien akan ditahan dengan aman dan hanya dicairkan kepada Kontraktor ketika progress proyek 
                telah mencapai target yang disepakati (milestone) dan disetujui bersama.
              </p>
            </section>

            <section>
              <h2 className="text-2xl text-secondary mb-4 uppercase tracking-widest text-sm font-bold border-b border-gray-100 pb-2">5. Verifikasi Transparansi</h2>
              <p>
                Seluruh penilaian (rating) dan portofolio proyek yang tampil di aplikasi merupakan hasil asli dari proyek nyata. 
                Pemalsuan review, rating bodong, maupun pencurian foto portofolio pengguna lain adalah pelanggaran keras dan 
                akan berujung pada pemblokiran akun secara permanen.
              </p>
            </section>

            <p className="pt-8 text-sm text-gray-400 mt-12 border-t border-gray-100">
              Pertanyaan lebih lanjut mengenai Syarat & Ketentuan dapat dikirimkan ke 
              <a href="mailto:support@bangunkarya.com" className="text-primary hover:underline ml-1">support@bangunkarya.com</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
