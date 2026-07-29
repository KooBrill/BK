import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Cookie } from 'lucide-react';

export const metadata = {
  title: 'Kebijakan Cookies - BangunKarya'
};

export default function CookiesPage() {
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
              <Cookie className="text-primary w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl lg:text-5xl font-medium tracking-tight">Kebijakan Cookies</h1>
              <p className="text-gray-500 mt-2 font-medium">Terakhir Diperbarui: 27 Maret 2026</p>
            </div>
          </div>

          <div className="prose prose-lg max-w-none text-gray-600 prose-headings:font-medium prose-headings:text-secondary prose-a:text-primary space-y-8">
            <section>
              <h2 className="text-2xl text-secondary mb-4 uppercase tracking-widest text-sm font-bold border-b border-gray-100 pb-2">1. Pendahuluan</h2>
              <p>
                Kebijakan Cookies ini menjelaskan apa itu *cookies*, bagaimana BangunKarya menggunakan *cookies* pada situs web 
                dan aplikasi kami, serta hak Anda untuk mengontrol penggunaannya.
              </p>
            </section>

            <section>
              <h2 className="text-2xl text-secondary mb-4 uppercase tracking-widest text-sm font-bold border-b border-gray-100 pb-2">2. Apa itu Cookies?</h2>
              <p>
                *Cookies* adalah file teks kecil yang disimpan pada peramban web atau perangkat Anda saat Anda berinteraksi dengan sebuah 
                situs web atau aplikasi mobile. *Cookies* memungkinkan situs untuk mengingat tindakan dan preferensi sesi Anda dalam waktu ke waktu.
              </p>
            </section>

            <section>
              <h2 className="text-2xl text-secondary mb-4 uppercase tracking-widest text-sm font-bold border-b border-gray-100 pb-2">3. Bagaimana Kami Menggunakan Cookies?</h2>
              <p>
                BangunKarya utamanya menggunakan *Cookies* untuk keamanan sesi (Session). Sebagai contoh:
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-2">
                <li><strong>Cookies Esensial:</strong> Digunakan oleh Supabase Auth untuk menjaga Anda tetap masuk (Login) ke akun Anda dan memastikan keamanan proses otentikasi.</li>
                <li><strong>Cookies Fungsional:</strong> Mungkin digunakan untuk menyimpan setelan tampilan antarmuka (UI) sementara Anda.</li>
                <li><strong>Cookies Analitik (Tergantung Konfigurasi):</strong> Jika digunakan, hanya bersifat agregat/anonim untuk membantu kami memahami bagian sistem mana yang berkinerja paling lambat sehingga kami dapat meningkatkannya.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl text-secondary mb-4 uppercase tracking-widest text-sm font-bold border-b border-gray-100 pb-2">4. Cara Mengelola Cookies Anda</h2>
              <p>
                Anda memiliki hak untuk memutuskan apakah ingin menerima atau menolak *cookies* (non-esensial). 
                Mayoritas browser bawaan menerima cookies secara langsung, tetapi Anda bisa menyesuaikan pengaturan peramban Anda untuk menolaknya kapan saja. 
                Perlu dicatat bila privasi peramban disetel sangat ketat dan memblokir seluruh akses *cookies* Esensial, Anda mungkin tidak akan dapat masuk (Login) ke dalam 
                dashboard platform kami dengan sempurna.
              </p>
            </section>
            
            <p className="pt-8 text-sm text-gray-400 mt-12 border-t border-gray-100">
              Mempunyai pertanyaan ekstra seputar cara kerja privasi cookies kami? Silakan baca laman <Link href="/privacy">Kebijakan Privasi</Link>, atau 
              kirim surel kepada <a href="mailto:privacy@bangunkarya.com" className="text-primary hover:underline ml-1">privacy@bangunkarya.com</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
