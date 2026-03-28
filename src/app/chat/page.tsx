'use client';
import { useState } from 'react';
import { Search, Send, Paperclip, MoreVertical, Phone, Video, Smile, CheckCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ChatPage() {
  const [activeChat, setActiveChat] = useState(1);
  const [message, setMessage] = useState('');

  const contacts = [
    { id: 1, name: 'Budi Santoso', lastMsg: 'Kapan survey lokasi bisa dilakukan?', time: '10:24', unread: 2, online: true, avatar: 'https://i.pravatar.cc/150?u=1' },
    { id: 2, name: 'Siti Aminah', lastMsg: 'Terima kasih atas penawarannya.', time: 'Kemarin', unread: 0, online: false, avatar: 'https://i.pravatar.cc/150?u=2' },
    { id: 3, name: 'PT Bangun Sejahtera', lastMsg: 'Progress pengerjaan sudah 60%.', time: 'Selasa', unread: 0, online: true, avatar: 'https://i.pravatar.cc/150?u=3' },
    { id: 4, name: 'Andi Wijaya', lastMsg: 'Bisa kirimkan RAB terbarunya?', time: 'Senin', unread: 5, online: false, avatar: 'https://i.pravatar.cc/150?u=4' },
  ];

  const messages = [
    { id: 1, text: 'Halo Pak Budi, saya dari PT Bangun Sejahtera.', sender: 'me', time: '09:00' },
    { id: 2, text: 'Halo, saya ingin menanyakan tentang proyek renovasi rumah saya.', sender: 'them', time: '09:05' },
    { id: 3, text: 'Tentu Pak, ada yang bisa kami bantu?', sender: 'me', time: '09:06' },
    { id: 4, text: 'Kapan survey lokasi bisa dilakukan? Saya ingin segera memulai pengerjaan.', sender: 'them', time: '10:24' },
  ];

  return (
    <div className="h-[calc(100vh-80px)] flex bg-white overflow-hidden">
      {/* Sidebar */}
      <div className="w-full md:w-96 border-r border-gray-100 flex flex-col">
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-2xl mb-6">PESAN</h1>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Cari percakapan..." 
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {contacts.map((contact) => (
            <button
              key={contact.id}
              onClick={() => setActiveChat(contact.id)}
              className={`w-full p-6 flex items-center gap-4 hover:bg-gray-50 transition-all border-b border-gray-50 ${activeChat === contact.id ? 'bg-orange-50/50 border-l-4 border-l-primary' : ''}`}
            >
              <div className="relative shrink-0">
                <img src={contact.avatar} alt={contact.name} className="w-14 h-14 rounded-2xl object-cover" />
                {contact.online && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-4 border-white"></div>
                )}
              </div>
              <div className="flex-1 text-left overflow-hidden">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-secondary truncate">{contact.name}</span>
                  <span className="text-[10px] text-gray-400 font-bold">{contact.time}</span>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-xs text-gray-500 truncate">{contact.lastMsg}</p>
                  {contact.unread > 0 && (
                    <span className="bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {contact.unread}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="hidden md:flex flex-1 flex-col bg-gray-50/30">
        {/* Chat Header */}
        <div className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img src={contacts.find(c => c.id === activeChat)?.avatar} alt="Active Chat" className="w-10 h-10 rounded-xl object-cover" />
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
            </div>
            <div>
              <span className="block font-bold text-secondary">{contacts.find(c => c.id === activeChat)?.name}</span>
              <span className="text-[10px] text-green-500 font-bold uppercase tracking-widest">Online</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-gray-400 hover:text-primary transition-colors"><Phone size={20} /></button>
            <button className="p-2 text-gray-400 hover:text-primary transition-colors"><Video size={20} /></button>
            <button className="p-2 text-gray-400 hover:text-primary transition-colors"><MoreVertical size={20} /></button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] ${msg.sender === 'me' ? 'order-1' : 'order-2'}`}>
                <div className={`
                  p-4 rounded-3xl shadow-sm text-sm leading-relaxed
                  ${msg.sender === 'me' ? 'bg-primary text-white rounded-tr-none' : 'bg-white text-secondary rounded-tl-none border border-gray-100'}
                `}>
                  {msg.text}
                </div>
                <div className={`flex items-center gap-2 mt-2 text-[10px] font-bold text-gray-400 ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                  {msg.time}
                  {msg.sender === 'me' && <CheckCheck size={14} className="text-blue-500" />}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Input Area */}
        <div className="p-8 bg-white border-t border-gray-100">
          <div className="flex items-center gap-4 bg-gray-50 p-2 rounded-[2rem] border border-gray-100">
            <button className="p-3 text-gray-400 hover:text-primary transition-colors"><Smile size={22} /></button>
            <button className="p-3 text-gray-400 hover:text-primary transition-colors"><Paperclip size={22} /></button>
            <input 
              type="text" 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tulis pesan Anda di sini..." 
              className="flex-1 bg-transparent outline-none text-sm font-medium px-2"
            />
            <button className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center hover:bg-primary/90 transition-all shadow-lg shadow-primary/20">
              <Send size={20} className="ml-1" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
