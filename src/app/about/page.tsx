'use client';
import { motion } from 'framer-motion';
import { Shield, Users, Target, Award, CheckCircle2, Hammer } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="pt-20">
      {/* Hero Section */}
      <section className="relative py-32 bg-secondary overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img 
            src="https://picsum.photos/seed/about/1920/1080" 
            alt="About Background" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-6xl md:text-8xl text-white mb-6">TENTANG <br /><span className="text-primary">BANGUNKARYA</span></h1>
            <p className="text-xl text-white/60 max-w-2xl mx-auto leading-relaxed">
              Kami adalah jembatan antara impian konstruksi Anda dengan para profesional terbaik di Indonesia.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary mb-6">
                <Target size={14} />
                <span className="text-xs font-bold uppercase tracking-wider">Misi Kami</span>
              </div>
              <h2 className="text-5xl mb-8 leading-tight">MEREVOLUSI INDUSTRI <br />KONSTRUKSI INDONESIA</h2>
              <p className="text-gray-500 text-lg leading-relaxed mb-8">
                BangunKarya lahir dari kegelisahan akan sulitnya menemukan kontraktor yang jujur, transparan, dan berkualitas. Kami percaya bahwa setiap orang berhak membangun hunian impian mereka tanpa rasa takut akan penipuan atau hasil yang mengecewakan.
              </p>
              <div className="space-y-4">
                {[
                  'Verifikasi kontraktor secara menyeluruh',
                  'Sistem pembayaran yang aman dan adil',
                  'Transparansi progress proyek real-time',
                  'Standar kualitas yang terjamin'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="text-primary" size={20} />
                    <span className="font-bold text-secondary">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="rounded-[3rem] overflow-hidden shadow-2xl">
                <img 
                  src="https://picsum.photos/seed/team/800/1000" 
                  alt="Our Team" 
                  className="w-full h-auto"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute -bottom-10 -left-10 bg-primary p-10 rounded-[2.5rem] shadow-xl text-white">
                <div className="text-5xl font-display mb-1">10+</div>
                <div className="text-xs font-bold uppercase tracking-widest">Tahun Pengalaman</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-5xl mb-4">NILAI UTAMA KAMI</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">Prinsip yang mendasari setiap langkah kami dalam melayani Anda.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: 'Integritas', desc: 'Kejujuran adalah pondasi utama dalam setiap interaksi di platform kami.', icon: <Shield className="text-primary" /> },
              { title: 'Kualitas', desc: 'Hanya kontraktor dengan standar pengerjaan tinggi yang bergabung dengan kami.', icon: <Award className="text-primary" /> },
              { title: 'Inovasi', desc: 'Terus mengembangkan teknologi untuk mempermudah proses konstruksi.', icon: <Hammer className="text-primary" /> },
            ].map((value, i) => (
              <div key={i} className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-8">
                  {value.icon}
                </div>
                <h3 className="text-2xl mb-4">{value.title}</h3>
                <p className="text-gray-500 leading-relaxed">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-secondary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
            {[
              { label: 'Proyek Selesai', value: '12k+' },
              { label: 'Kontraktor Aktif', value: '2.5k+' },
              { label: 'Kota Terjangkau', value: '45+' },
              { label: 'Kepuasan Klien', value: '98%' },
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-5xl md:text-7xl font-display text-primary mb-2">{stat.value}</div>
                <div className="text-xs font-bold uppercase tracking-widest text-white/40">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
