'use client';

import React, { useState } from 'react';
import { Send, Paperclip, Check, Clock, User, ShieldCheck, Phone, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { translations } from '@/lib/translations';
import { getChannelMessages, sendMessage, ApiMessage } from '@/services/api';

interface MessageItem {
  id: string;
  sender_role: string;
  sender_name: string;
  content: string;
  timestamp: string;
  attachment?: { title: string; type: string };
}

export function ChatCenter() {
  const { language, currentRole, currentPersona, setQuickNotification } = useAppStore();
  const t = translations[language];

  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: 'm1',
      sender_role: 'CLIENT',
      sender_name: 'K. Vikram & Ananya Reddy',
      content: 'Good morning Venkatesh garu! We reviewed the latest photos of the marble flooring in the living room. It looks fantastic. Can you confirm if we can visit the site this Saturday morning?',
      timestamp: 'Today, 09:15 AM'
    },
    {
      id: 'm2',
      sender_role: 'BUILDER',
      sender_name: 'C. Venkatesh Rao (Sri Balaji Mega Infra)',
      content: 'Namaskaram Vikram garu! Yes, Saturday between 10:00 AM and 1:00 PM is perfect. Engineer Kavita Reddy and I will be on site to walk you through the living room atrium and balcony progress.',
      timestamp: 'Today, 09:30 AM'
    },
    {
      id: 'm3',
      sender_role: 'CLIENT',
      sender_name: 'K. Vikram & Ananya Reddy',
      content: 'Wonderful, thank you Venkatesh garu! Could you also make sure the moisture test report is ready for our records?',
      timestamp: 'Today, 09:42 AM'
    },
    {
      id: 'm4',
      sender_role: 'BUILDER',
      sender_name: 'C. Venkatesh Rao (Sri Balaji Mega Infra)',
      content: 'Absolutely! I have attached the certified subfloor moisture testing report below. Passed with 8.2% moisture, well below the 12% limit.',
      timestamp: 'Today, 09:55 AM',
      attachment: { title: 'Moisture_Test_Certificate_Approved.pdf', type: 'DOCUMENT' }
    }
  ]);

  const [inputMessage, setInputMessage] = useState('');

  React.useEffect(() => {
    getChannelMessages('chan_vance_builder')
      .then((data) => {
        if (data && data.length > 0) {
          setMessages(
            data.map((m) => ({
              id: m.id,
              sender_role: m.sender_id === 'usr_client' ? 'CLIENT' : 'BUILDER',
              sender_name: m.sender_name || (m.sender_id === 'usr_client' ? 'K. Vikram & Ananya Reddy' : 'C. Venkatesh Rao (Sri Balaji Mega Infra)'),
              content: m.content,
              timestamp: m.sent_at ? new Date(m.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Today',
              attachment: m.attachment_urls && m.attachment_urls.length > 0 ? { title: 'Moisture_Test_Certificate_Approved.pdf', type: 'DOCUMENT' } : undefined,
            }))
          );
        }
      })
      .catch((err) => {
        console.warn('Messages fallback:', err);
      });
  }, []);

  const quickQuestions = [
    'Can we visit the construction site this weekend?',
    'When will the next milestone be ready for inspection?',
    'Can you send a photo of the master bedroom ceiling?',
  ];

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim()) return;

    const optimisticId = `m_${Date.now()}`;
    const newMsg: MessageItem = {
      id: optimisticId,
      sender_role: currentRole,
      sender_name: currentPersona.name,
      content: text,
      timestamp: 'Just now'
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputMessage('');
    setQuickNotification('Message sent to Builder C. Venkatesh Rao');

    try {
      const res = await sendMessage(text, 'usr_builder', 'chan_vance_builder');
      if (res && res.reply) {
        const replyMsg: MessageItem = {
          id: res.reply.id || `m_reply_${Date.now()}`,
          sender_role: 'BUILDER',
          sender_name: res.reply.sender_name || 'C. Venkatesh Rao (Sri Balaji Mega Infra)',
          content: res.reply.content,
          timestamp: 'Just now',
          attachment: res.reply.attachment_urls && res.reply.attachment_urls.length > 0 ? { title: 'Moisture_Test_Certificate_Approved.pdf', type: 'DOCUMENT' } : undefined,
        };
        setMessages((prev) => [...prev, replyMsg]);
        setQuickNotification('New reply received from Builder C. Venkatesh Rao');
      }
    } catch (err: any) {
      console.warn('Message send error:', err);
    }
  };

  return (
    <div className="customer-card rounded-2xl h-[640px] flex flex-col overflow-hidden bg-white border border-border-subtle">
      {/* Header */}
      <div className="p-4 sm:p-5 bg-ivory-100 border-b border-border-subtle flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-border-medium">
              <img
                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=80"
                alt="C. Venkatesh Rao"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="w-3 h-3 rounded-full bg-forest-700 border-2 border-white absolute bottom-0 right-0"></span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-serif text-base font-bold text-charcoal-900">
                C. Venkatesh Rao
              </h4>
              <span className="text-[10px] font-bold uppercase bg-forest-50 text-forest-800 px-2 py-0.5 rounded border border-forest-100">
                Verified Builder
              </span>
            </div>
            <span className="text-xs text-charcoal-600 block">
              Sri Balaji Mega Infra • Managing your Plot #01 Villa Construction
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="tel:18007568360"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-border-subtle text-charcoal-700 hover:text-forest-700 text-xs font-semibold shadow-xs"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call Builder</span>
          </a>
        </div>
      </div>

      {/* Quick Questions Chips */}
      <div className="p-2.5 bg-ivory-50 border-b border-border-subtle flex items-center gap-2 overflow-x-auto scrollbar-none">
        <span className="text-[11px] font-bold text-charcoal-500 whitespace-nowrap pl-2">
          Quick Questions:
        </span>
        {quickQuestions.map((q, i) => (
          <button
            key={i}
            onClick={() => handleSend(q)}
            className="px-3 py-1 rounded-full bg-white hover:bg-forest-50 hover:text-forest-800 border border-border-subtle text-[11px] text-charcoal-700 font-medium whitespace-nowrap transition-colors cursor-pointer"
          >
            "{q}"
          </button>
        ))}
      </div>

      {/* Message Feed */}
      <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-white">
        {messages.map((msg) => {
          const isMe = msg.sender_role === currentRole;
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center gap-2 mb-1 text-[11px] text-charcoal-500">
                <span className="font-semibold text-charcoal-800">{msg.sender_name}</span>
                <span>•</span>
                <span>{msg.timestamp}</span>
              </div>

              <div
                className={`max-w-lg p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  isMe
                    ? 'bg-forest-700 text-white rounded-tr-xs shadow-soft'
                    : 'bg-ivory-100 text-charcoal-900 border border-border-subtle rounded-tl-xs'
                }`}
              >
                <p>{msg.content}</p>

                {msg.attachment && (
                  <div
                    className={`mt-2.5 p-2 rounded-lg flex items-center gap-2 text-xs font-medium cursor-pointer ${
                      isMe
                        ? 'bg-forest-800 text-white'
                        : 'bg-white text-forest-700 border border-border-subtle'
                    }`}
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <span className="truncate">{msg.attachment.title}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Input Bar */}
      <div className="p-3.5 bg-ivory-100 border-t border-border-subtle flex items-center gap-2">
        <button
          onClick={() => setQuickNotification('Attachment uploaded: Site_Question_Photo.jpg')}
          className="p-2.5 rounded-xl bg-white border border-border-subtle text-charcoal-600 hover:text-forest-700 transition-colors cursor-pointer"
          title="Attach Photo or Document"
        >
          <Paperclip className="w-4 h-4" />
        </button>

        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend();
          }}
          placeholder="Write your question to Builder C. Venkatesh Rao..."
          className="flex-1 px-4 py-2.5 bg-white border border-border-subtle rounded-xl text-xs sm:text-sm focus:outline-forest-700 text-charcoal-900 placeholder-charcoal-400"
        />

        <button
          onClick={() => handleSend()}
          className="px-4 py-2.5 bg-forest-700 hover:bg-forest-800 text-white rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 shadow-soft cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </div>
    </div>
  );
}
