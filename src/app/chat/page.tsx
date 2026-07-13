'use client';
import { useState, useEffect, useRef } from 'react';
import { Search, Send, MoreVertical, CheckCheck, Check, Loader2, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function ChatContent() {
  const searchParams = useSearchParams();
  const initialReceiver = searchParams?.get('to');

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConv, setActiveConv] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [search, setSearch] = useState('');
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    initChat();
  }, [initialReceiver]);

  const openConversationById = async (receiverId: string, userId: string) => {
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url, role')
      .eq('id', receiverId)
      .single();

    if (!profile) return;

    const conv = {
      ...profile,
      last_message: '',
      last_time: null,
      unread: 0,
    };

    setConversations(prev => {
      if (prev.some(c => c.id === profile.id)) return prev;
      return [conv, ...prev];
    });
    await openConversation(conv, userId);
  };

  // Auto scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Real-time subscription
  useEffect(() => {
    if (!currentUser || !activeConv) return;

    const channel = supabase
      .channel(`chat-${activeConv.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `receiver_id=eq.${currentUser.id}`,
      }, (payload) => {
        const msg = payload.new as any;
        if (msg.sender_id === activeConv.id || msg.receiver_id === activeConv.id) {
          setMessages(prev => [...prev, msg]);
          markAsRead(activeConv.id);
        }
        // Update last message in conversations
        setConversations(prev => prev.map(c =>
          c.id === msg.sender_id ? { ...c, last_message: msg.content, last_time: msg.created_at, unread: (c.unread || 0) + 1 } : c
        ));
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [currentUser, activeConv]);

  const initChat = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    setCurrentUser(session.user);
    await fetchConversations(session.user.id, initialReceiver);
  };

  const fetchConversations = async (userId: string, openReceiverId?: string | null) => {
    setLoadingConvs(true);
    try {
      // Get all unique people this user has chatted with
      const { data: sent } = await supabase
        .from('messages')
        .select('receiver_id, content, created_at, is_read')
        .eq('sender_id', userId)
        .order('created_at', { ascending: false });

      const { data: received } = await supabase
        .from('messages')
        .select('sender_id, content, created_at, is_read')
        .eq('receiver_id', userId)
        .order('created_at', { ascending: false });

      // Collect unique user IDs
      const userIds = new Set<string>();
      sent?.forEach(m => userIds.add(m.receiver_id));
      received?.forEach(m => userIds.add(m.sender_id));

      // If opening a new conversation with someone not yet chatted
      if (openReceiverId) userIds.add(openReceiverId);

      if (userIds.size === 0) {
        setLoadingConvs(false);
        return;
      }

      // Fetch profiles
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url, role')
        .in('id', Array.from(userIds));

      // Build conversation list with last message
      const convList = await Promise.all((profiles || []).map(async (profile) => {
        const { data: lastMsg } = await supabase
          .from('messages')
          .select('content, created_at, sender_id, is_read')
          .or(`and(sender_id.eq.${userId},receiver_id.eq.${profile.id}),and(sender_id.eq.${profile.id},receiver_id.eq.${userId})`)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        const { count: unreadCount } = await supabase
          .from('messages')
          .select('*', { count: 'exact', head: true })
          .eq('sender_id', profile.id)
          .eq('receiver_id', userId)
          .eq('is_read', false);

        return {
          ...profile,
          last_message: lastMsg?.content || '',
          last_time: lastMsg?.created_at || null,
          unread: unreadCount || 0,
        };
      }));

      // Sort by last message time
      convList.sort((a, b) => new Date(b.last_time || 0).getTime() - new Date(a.last_time || 0).getTime());
      setConversations(convList);

      // Auto-open conversation
      if (openReceiverId) {
        const target = convList.find(c => c.id === openReceiverId);
        if (target) {
          await openConversation(target, userId);
        } else {
          await openConversationById(openReceiverId, userId);
        }
      } else if (convList.length > 0) {
        await openConversation(convList[0], userId);
      }
    } catch (err) {
      console.error('Error fetching conversations:', err);
    } finally {
      setLoadingConvs(false);
    }
  };

  const openConversation = async (conv: any, userId?: string) => {
    setActiveConv(conv);
    setLoadingMsgs(true);
    const uid = userId || currentUser?.id;
    try {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${uid},receiver_id.eq.${conv.id}),and(sender_id.eq.${conv.id},receiver_id.eq.${uid})`)
        .order('created_at', { ascending: true });

      setMessages(data || []);
      await markAsRead(conv.id, uid);

      // Reset unread count
      setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, unread: 0 } : c));
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMsgs(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const markAsRead = async (senderId: string, userId?: string) => {
    const uid = userId || currentUser?.id;
    await supabase.from('messages')
      .update({ is_read: true })
      .eq('sender_id', senderId)
      .eq('receiver_id', uid)
      .eq('is_read', false);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentUser || !activeConv || sending) return;

    const content = newMessage.trim();
    setNewMessage('');
    setSending(true);

    // Optimistic update
    const optimistic = {
      id: `temp-${Date.now()}`,
      sender_id: currentUser.id,
      receiver_id: activeConv.id,
      content,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimistic]);

    try {
      const { data, error } = await supabase.from('messages').insert({
        sender_id: currentUser.id,
        receiver_id: activeConv.id,
        content,
      }).select().single();

      if (error) throw error;

      // Replace optimistic with real
      setMessages(prev => prev.map(m => m.id === optimistic.id ? data : m));

      // Update last message in sidebar
      setConversations(prev => prev.map(c =>
        c.id === activeConv.id ? { ...c, last_message: content, last_time: data.created_at } : c
      ));
    } catch (err: any) {
      // Remove optimistic on error
      setMessages(prev => prev.filter(m => m.id !== optimistic.id));
      setNewMessage(content);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 86400000) return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    if (diff < 604800000) return d.toLocaleDateString('id-ID', { weekday: 'short' });
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  };

  const formatMsgTime = (iso: string) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  const filtered = conversations.filter(c =>
    !search || c.full_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="pt-20 h-screen overflow-hidden">
      <div className="h-full flex bg-white overflow-hidden">

      {/* Sidebar */}
      <div className={`${activeConv ? 'hidden md:flex' : 'flex'} w-full md:w-96 border-r border-gray-100 flex-col`}>
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-2xl mb-4">PESAN</h1>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder="Cari percakapan..." value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 text-sm" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loadingConvs ? (
            <div className="flex justify-center items-center h-32">
              <Loader2 className="animate-spin text-primary" size={28} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center px-6">
              <MessageSquare className="text-gray-200 mb-3" size={40} />
              <p className="text-gray-400 text-sm">Belum ada percakapan.</p>
            </div>
          ) : filtered.map((conv) => (
            <button key={conv.id} onClick={() => openConversation(conv)}
              className={`w-full p-5 flex items-center gap-4 hover:bg-gray-50 transition-all border-b border-gray-50 text-left
                ${activeConv?.id === conv.id ? 'bg-orange-50/60 border-l-4 border-l-primary' : ''}`}>
              <div className="relative shrink-0">
                <div className="w-12 h-12 rounded-2xl bg-gray-100 overflow-hidden flex items-center justify-center font-bold text-primary">
                  {conv.avatar_url
                    ? <img src={conv.avatar_url} alt={conv.full_name} className="w-full h-full object-cover" />
                    : conv.full_name?.charAt(0) || '?'}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-0.5">
                  <span className="font-bold text-secondary text-sm truncate">{conv.full_name}</span>
                  {conv.last_time && <span className="text-[10px] text-gray-400 font-bold shrink-0 ml-2">{formatTime(conv.last_time)}</span>}
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-xs text-gray-400 truncate">{conv.last_message || 'Mulai percakapan...'}</p>
                  {conv.unread > 0 && (
                    <span className="bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full ml-2 shrink-0">{conv.unread}</span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      {activeConv ? (
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-6 shrink-0">
            <div className="flex items-center gap-4">
              <button onClick={() => setActiveConv(null)} className="md:hidden p-2 text-gray-400 hover:text-primary">
                ←
              </button>
              <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden flex items-center justify-center font-bold text-primary">
                {activeConv.avatar_url
                  ? <img src={activeConv.avatar_url} alt="" className="w-full h-full object-cover" />
                  : activeConv.full_name?.charAt(0)}
              </div>
              <div>
                <span className="block font-bold text-secondary">{activeConv.full_name}</span>
                <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
                  {activeConv.role === 'contractor' ? 'Kontraktor' : activeConv.role === 'admin' ? 'Admin' : 'Pemilik Proyek'}
                </span>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/30">
            {loadingMsgs ? (
              <div className="flex justify-center items-center h-full">
                <Loader2 className="animate-spin text-primary" size={28} />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <MessageSquare className="text-gray-200 mb-3" size={48} />
                <p className="text-gray-400">Belum ada pesan. Mulai percakapan!</p>
              </div>
            ) : (
              <>
                {messages.map((msg, i) => {
                  const isMe = msg.sender_id === currentUser?.id;
                  const showDate = i === 0 || new Date(msg.created_at).toDateString() !== new Date(messages[i-1].created_at).toDateString();
                  return (
                    <div key={msg.id}>
                      {showDate && (
                        <div className="flex justify-center my-4">
                          <span className="text-[10px] font-bold text-gray-400 bg-white px-4 py-1.5 rounded-full border border-gray-100">
                            {new Date(msg.created_at).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
                          </span>
                        </div>
                      )}
                      <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                        className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                          <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm
                            ${isMe ? 'bg-primary text-white rounded-tr-none' : 'bg-white text-secondary rounded-tl-none border border-gray-100'}`}>
                            {msg.content}
                          </div>
                          <div className={`flex items-center gap-1 mt-1 text-[10px] font-bold text-gray-400 ${isMe ? 'justify-end' : 'justify-start'}`}>
                            {formatMsgTime(msg.created_at)}
                            {isMe && (msg.is_read
                              ? <CheckCheck size={12} className="text-blue-400" />
                              : <Check size={12} className="text-gray-300" />)}
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100">
            <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-[2rem] border border-gray-100">
              <input ref={inputRef} type="text" value={newMessage} onChange={e => setNewMessage(e.target.value)}
                placeholder="Tulis pesan..." className="flex-1 bg-transparent outline-none text-sm font-medium py-2" />
              <button type="submit" disabled={!newMessage.trim() || sending}
                className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-40 shrink-0">
                {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} className="ml-0.5" />}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 items-center justify-center bg-gray-50/30 flex-col gap-4">
          <MessageSquare className="text-gray-200" size={64} />
          <p className="text-gray-400 font-medium">Pilih percakapan untuk memulai</p>
        </div>
      )}
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={
      <div className="pt-20 h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    }>
      <ChatContent />
    </Suspense>
  );
}
