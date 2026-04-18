import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  MessageSquare, X, Send, Bot, User, Loader2, 
  Maximize2, Minimize2, Sparkles, Copy, RefreshCw, Clock 
} from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string;

const genAI = new GoogleGenerativeAI(API_KEY || '');

import { ALL_FRANCHISES } from '../data/franchises';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  isError?: boolean;
}

const SYSTEM_INSTRUCTION = `You are the AI Assistant for 'Business for All – Franchise Platform'. 
Your goal is to help users find the right franchise opportunities and answer questions about the platform.

Platform Overview:
- 'Business for All' is a premium franchise marketplace connecting entrepreneurs with vetted business opportunities.
- Categories include: Food, Services, Retail, Health, Logistics, Real Estate, Automotive.
- The process: Explore Marketplace → View Details → Submit Application.

Available Franchises Summary:
${ALL_FRANCHISES.map(f => `- ${f.title} (${f.category}): Investment ${f.investment}, Profit ${f.profit}. ${f.description.substring(0, 150)}...`).join('\n')}

Guidelines:
1. Be professional, encouraging, helpful, and concise.
2. Give specific recommendations based on budget, interests, or location if mentioned.
3. Explain that 'Business for All' handles initial applications and connects users with brand owners.
4. Use a modern, energetic startup tone.
5. If a brand is not listed, suggest similar opportunities from our network.`;

export default function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      text: "Hi! I'm your BFA Assistant. Looking to start or scale a business? I can help you discover the perfect franchise or answer any questions about our platform.",
      sender: 'ai',
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen, isMinimized]);

  const handleSend = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading || !API_KEY) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input.trim();
    setInput('');
    setIsLoading(true);

    try {
      const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash",   // Recommended stable model in 2026
        systemInstruction: SYSTEM_INSTRUCTION,
      });

      const history = messages
        .filter(m => m.id !== 'welcome')
        .map(m => ({
          role: m.sender === 'user' ? 'user' as const : 'model' as const,
          parts: [{ text: m.text }],
        }));

      const result = await model.generateContent({
        contents: [
          ...history,
          { role: 'user', parts: [{ text: currentInput }] }
        ],
      });

      const responseText = result.response?.text()?.trim() || 
        "Sorry, I couldn't generate a response. Please try again.";

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: responseText,
        sender: 'ai',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error: any) {
      let errorText = "I'm having trouble connecting right now. Please try again.";

      if (!API_KEY) {
        errorText = "API key is missing. Please add VITE_GEMINI_API_KEY to your .env file.";
      } else if (error?.message?.includes('API key') || error?.status === 403) {
        errorText = "Invalid Gemini API key. Check your .env file.";
      } else if (error?.status === 429) {
        errorText = "Rate limit reached. Please wait a moment and try again.";
      }

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: errorText,
        sender: 'ai',
        timestamp: new Date(),
        isError: true,
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, messages]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const retryLastMessage = () => {
    const lastUserMsg = [...messages].reverse().find(m => m.sender === 'user');
    if (lastUserMsg) {
      setInput(lastUserMsg.text);
      setTimeout(() => handleSend(), 50);
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-[100] flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ 
              opacity: 1, 
              y: 0, 
              scale: 1,
              height: isMinimized ? '80px' : '640px',
              width: '420px'
            }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            className="bg-white dark:bg-slate-950 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden mb-4 flex flex-col"
          >
            {/* Header */}
            <div className="p-5 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-violet-600 flex items-center justify-center">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">BFA Assistant</h3>
                  <p className="text-xs text-white/70">Powered by Gemini 2.5 Flash</p>
                </div>
              </div>

              <div className="flex gap-1">
                <button onClick={() => setIsMinimized(!isMinimized)} className="p-2 hover:bg-white/10 rounded-xl">
                  {isMinimized ? <Maximize2 className="w-5 h-5" /> : <Minimize2 className="w-5 h-5" />}
                </button>
                <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-xl">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-slate-50 dark:bg-slate-900">
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`flex gap-4 max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-9 h-9 rounded-2xl flex-shrink-0 flex items-center justify-center ${
                          msg.sender === 'user' ? 'bg-slate-800 text-white' : 'bg-violet-600 text-white'
                        }`}>
                          {msg.sender === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                        </div>

                        <div className="flex flex-col gap-1">
                          <div className={`p-5 rounded-3xl text-[15px] leading-relaxed ${
                            msg.sender === 'user' 
                              ? 'bg-slate-900 text-white rounded-tr-none' 
                              : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-tl-none'
                          }`}>
                            {msg.sender === 'ai' ? (
                              <div className="prose prose-sm dark:prose-invert">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                  {msg.text}
                                </ReactMarkdown>
                              </div>
                            ) : msg.text}
                          </div>

                          <div className="flex items-center gap-3 text-xs text-slate-400 px-1">
                            <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            {msg.sender === 'ai' && !msg.isError && (
                              <button onClick={() => copyToClipboard(msg.text)} className="hover:text-slate-600">
                                <Copy className="w-4 h-4" />
                              </button>
                            )}
                            {msg.isError && (
                              <button onClick={retryLastMessage} className="text-rose-500 hover:text-rose-600 flex items-center gap-1">
                                <RefreshCw className="w-4 h-4" /> Retry
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}

                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="flex gap-4">
                        <div className="w-9 h-9 rounded-2xl bg-violet-600 flex items-center justify-center">
                          <Bot className="w-5 h-5" />
                        </div>
                        <div className="bg-white dark:bg-slate-800 px-5 py-4 rounded-3xl flex items-center gap-2">
                          <div className="flex gap-1">
                            {[0,1,2].map(i => (
                              <motion.div
                                key={i}
                                animate={{ opacity: [0.4, 1, 0.4] }}
                                transition={{ repeat: Infinity, duration: 1.4, delay: i * 0.2 }}
                                className="w-2 h-2 bg-slate-400 rounded-full"
                              />
                            ))}
                          </div>
                          <span className="text-sm text-slate-400">Thinking...</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-6 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
                  <form onSubmit={handleSend} className="relative">
                    <input
                      ref={inputRef}
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask about franchises, budget, best categories..."
                      className="w-full pl-6 pr-16 py-4 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl focus:border-violet-500 outline-none text-sm"
                      disabled={isLoading}
                    />
                    <button
                      type="submit"
                      disabled={!input.trim() || isLoading || !API_KEY}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-slate-900 hover:bg-violet-600 disabled:bg-slate-400 text-white rounded-xl transition-colors"
                    >
                      {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                    </button>
                  </form>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => { setIsOpen(!isOpen); if (!isOpen) setIsMinimized(false); }}
        className={`w-16 h-16 rounded-3xl flex items-center justify-center shadow-2xl text-white transition-all ${
          isOpen ? 'bg-slate-900 rotate-90' : 'bg-gradient-to-br from-violet-600 to-indigo-600'
        }`}
      >
        {isOpen ? <X className="w-8 h-8" /> : <MessageSquare className="w-8 h-8" />}
      </motion.button>
    </div>
  );
}
