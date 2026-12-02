'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  MessageSquare,
  X,
  Minimize2,
  Maximize2,
  Send,
  Mic,
  MicOff,
  RotateCcw,
  CheckCircle2,
  Compass,
  ArrowRight,
  ShieldCheck,
  Bot
} from 'lucide-react';
import { sendAssistantChatMessage } from '@/services/api';
import { useRouter } from 'next/navigation';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  isDomainRelevant?: boolean;
  specs?: any;
  timestamp: string;
}

export function FloatingAIAssistant() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [hasError, setHasError] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init_1',
      sender: 'assistant',
      text: "Namaste! I am your PlotSphere Real Estate Guide. I can help you find verified plots, design your home, understand building costs, or check Vastu orientations. Ask me in English, Telugu, or Tanglish!",
      timestamp: 'Just now'
    }
  ]);

  const quickPrompts = [
    'West facing plot unda?',
    '2bhk vila east facng',
    'Naaku duplex vaddu, normal house kavali',
    'Kitchen lo red colour vaddu',
    'Who is your favorite movie actor?'
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom();
    }
  }, [messages, isOpen, isMinimized]);

  const handleSend = async (messageToSend?: string) => {
    const text = messageToSend || input;
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setHasError(false);

    try {
      const res = await sendAssistantChatMessage(text);
      const assistantMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        sender: 'assistant',
        text: res.reply,
        isDomainRelevant: res.is_domain_relevant,
        specs: res.extracted_specs,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setHasError(true);
      const errorMsg: ChatMessage = {
        id: `err_${Date.now()}`,
        sender: 'assistant',
        text: "I'm having a brief connection pause. Please click retry or type your home requirement again.",
        isDomainRelevant: true,
        timestamp: 'Just now'
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const toggleSpeech = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser. Please type your query.');
      return;
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    if (!isListening) {
      setIsListening(true);
      recognition.start();
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
    } else {
      setIsListening(false);
      recognition.stop();
    }
  };

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          className="fixed bottom-6 right-6 z-50 p-3 sm:px-4 sm:py-3 rounded-full bg-forest-700 hover:bg-forest-800 text-white shadow-elevated flex items-center gap-2.5 transition-all hover:scale-105 group cursor-pointer border border-white/20"
          title="Open PlotSphere AI Guide"
        >
          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-warm-gold animate-pulse" />
          </div>
          <span className="hidden sm:inline text-xs font-bold tracking-wide">
            Ask PlotSphere AI
          </span>
        </button>
      )}

      {/* Floating Chat Modal */}
      {isOpen && (
        <div className={`fixed bottom-6 right-4 sm:right-6 z-50 w-[360px] sm:w-[400px] bg-white rounded-3xl shadow-elevated border border-border-subtle overflow-hidden flex flex-col transition-all duration-200 ${
          isMinimized ? 'h-14' : 'h-[540px]'
        }`}>
          {/* Header */}
          <div className="p-3.5 bg-forest-800 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-warm-gold">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <strong className="text-xs font-bold block leading-tight">
                  PlotSphere AI Guide
                </strong>
                <span className="text-[10px] text-ivory-200 block leading-none">
                  Real Estate • Telugu & English • Vastu
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 text-white/80">
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                title={isMinimized ? 'Expand' : 'Minimize'}
              >
                {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Quick Prompts Bar */}
              <div className="px-3 py-2 bg-ivory-100 border-b border-border-subtle flex gap-1.5 overflow-x-auto no-scrollbar text-[10px]">
                {quickPrompts.map((p) => (
                  <button
                    key={p}
                    onClick={() => handleSend(p)}
                    className="px-2.5 py-1 rounded-full bg-white hover:bg-forest-50 hover:text-forest-800 border border-border-subtle text-charcoal-700 whitespace-nowrap transition-colors cursor-pointer shrink-0 font-medium"
                  >
                    {p}
                  </button>
                ))}
              </div>

              {/* Message History */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-ivory-50/50">
                {messages.map((m) => {
                  const isUser = m.sender === 'user';
                  return (
                    <div key={m.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${
                          isUser
                            ? 'bg-forest-700 text-white rounded-tr-xs shadow-xs'
                            : 'bg-white text-charcoal-900 border border-border-subtle rounded-tl-xs shadow-xs'
                        }`}
                      >
                        <p className="whitespace-pre-line">{m.text}</p>

                        {/* If specs extracted, show action button to load design */}
                        {m.specs && m.specs.house_type && (
                          <div className="mt-2.5 pt-2 border-t border-border-subtle flex flex-col gap-1.5">
                            <button
                              onClick={() => {
                                setIsOpen(false);
                                router.push('/client/ai-design');
                              }}
                              className="w-full py-1.5 px-3 rounded-lg bg-forest-50 hover:bg-forest-100 text-forest-800 font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors border border-forest-100"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-forest-700" />
                              <span>Open in 3D AI Design Studio →</span>
                            </button>
                          </div>
                        )}
                      </div>
                      <span className="text-[9px] text-charcoal-400 mt-1 px-1">{m.timestamp}</span>
                    </div>
                  );
                })}

                {loading && (
                  <div className="flex items-center gap-2 p-3 rounded-2xl bg-white border border-border-subtle text-xs text-charcoal-500 w-fit">
                    <Sparkles className="w-3.5 h-3.5 text-forest-700 animate-spin" />
                    <span>Analyzing real estate inventory & requirements...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Form */}
              <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="p-2.5 bg-white border-t border-border-subtle flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleSpeech}
                  className={`p-2 rounded-xl transition-colors cursor-pointer ${
                    isListening ? 'bg-red-500 text-white animate-pulse' : 'text-charcoal-500 hover:bg-ivory-100'
                  }`}
                  title="Speech-to-Text Input"
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>

                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask in English or Telugu/Tanglish..."
                  className="flex-1 px-3 py-2 text-xs bg-ivory-50 border border-border-subtle rounded-xl text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-forest-700"
                />

                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="p-2 rounded-xl bg-forest-700 hover:bg-forest-800 disabled:opacity-50 text-white transition-colors cursor-pointer shadow-xs"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
}
