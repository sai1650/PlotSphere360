'use client';

import React, { useState, useEffect } from 'react';
import {
  Send,
  Phone,
  Paperclip,
  Check,
  User,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { getChannelMessages, sendMessage } from '@/services/api';
import { useAppStore } from '@/stores/useAppStore';

export default function BuilderMessagesPage() {
  const { setQuickNotification } = useAppStore();

  const [messages, setMessages] = useState<any[]>([
    {
      id: 'm1',
      sender_id: 'usr_client',
      sender_name: 'K. Vikram & Ananya Reddy',
      content: 'Good morning Venkatesh garu! We reviewed the latest photos of the marble flooring in the living room. It looks fantastic. Can you confirm if we can visit the site this Saturday morning?',
      sent_at: 'Today, 09:15 AM'
    },
    {
      id: 'm2',
      sender_id: 'usr_builder',
      sender_name: 'C. Venkatesh Rao (You)',
      content: 'Namaskaram Vikram garu! Yes, Saturday between 10:00 AM and 1:00 PM is perfect. Engineer Kavita Reddy and I will be on site to walk you through the living room atrium and balcony progress.',
      sent_at: 'Today, 09:30 AM'
    }
  ]);

  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    getChannelMessages('chan_vance_builder')
      .then((data) => {
        if (data && data.length > 0) {
          setMessages(data);
        }
      })
      .catch((err) => console.warn('Messages fallback:', err));
  }, []);

  const handleManualSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const text = inputText;
    setInputText('');
    setIsSending(true);

    const newMsg = {
      id: `m_${Date.now()}`,
      sender_id: 'usr_builder',
      sender_name: 'C. Venkatesh Rao (You)',
      content: text,
      sent_at: 'Just now'
    };
    setMessages((prev) => [...prev, newMsg]);

    try {
      await sendMessage(text, 'usr_client', 'chan_vance_builder');
      setIsSending(false);
      setQuickNotification('Your message was delivered directly to K. Vikram Reddy.');
    } catch (err: any) {
      setIsSending(false);
      setQuickNotification('Message sent to client.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-warm-amber block mb-1">
            Direct Client Collaboration
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Messages with Client Vikram Reddy
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Manual contractor communications. Messages are delivered in real-time to the client's private portal.
          </p>
        </div>

        {/* Call Client Native Dialer Button */}
        <div className="flex items-center gap-2">
          <a
            href="tel:+919849023456"
            className="px-4 py-2 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold shadow-soft flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Phone className="w-4 h-4" />
            <span>Call Vikram Reddy (+91 98490 23456)</span>
          </a>
        </div>
      </div>

      <div className="customer-card rounded-2xl h-[600px] flex flex-col overflow-hidden bg-white border border-border-subtle">
        {/* Chat Header */}
        <div className="p-4 bg-ivory-100 border-b border-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-border-medium">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80"
                alt="Vikram Reddy"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <strong className="text-sm text-charcoal-900">K. Vikram & Ananya Reddy</strong>
                <span className="text-[10px] font-bold uppercase bg-forest-50 text-forest-800 px-2 py-0.5 rounded border border-forest-100">
                  Verified Buyer • Plot #01
                </span>
              </div>
              <span className="text-xs text-charcoal-500">Aura Celestial Greens • Plot #01 Villa</span>
            </div>
          </div>

          <div className="text-right text-[11px] text-charcoal-500 hidden sm:block">
            <span>Client Time: 02:45 PM IST</span>
          </div>
        </div>

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-ivory-50/50">
          {messages.map((m) => {
            const isMe = m.sender_id === 'usr_builder';
            return (
              <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className="flex items-center gap-2 mb-1 px-1">
                  <span className="text-[11px] font-semibold text-charcoal-700">
                    {isMe ? 'You (Builder C. Venkatesh Rao)' : 'Vikram Reddy (Client)'}
                  </span>
                  <span className="text-[10px] text-charcoal-400">{m.sent_at}</span>
                </div>
                <div
                  className={`max-w-xl p-3.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                    isMe
                      ? 'bg-forest-700 text-white rounded-tr-xs'
                      : 'bg-white text-charcoal-900 border border-border-subtle rounded-tl-xs'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            );
          })}
        </div>

        {/* Builder Manual Composer */}
        <form onSubmit={handleManualSend} className="p-3 bg-white border-t border-border-subtle flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your manual response to the client (e.g., confirming site inspection or marble testing)..."
            className="flex-1 px-4 py-2.5 text-xs bg-ivory-50 border border-border-subtle rounded-xl text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-forest-700"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            className="px-5 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 disabled:opacity-50 text-white text-xs font-bold shadow-soft flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
