import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Bot, Minimize2, Maximize2, Sparkles, Activity } from 'lucide-react';
import { Chat, GenerateContentResponse } from "@google/genai";
import { createNextChat } from '../services/geminiService';

interface Message {
  id: string;
  sender: 'user' | 'next';
  text: string;
  timestamp: Date;
}

const NextChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'next',
      text: "Sistema Guardian Online. Eu sou o Next. Estou monitorando fluxos em tempo real e anomalias DDoS. Como posso ajudar com a rede?",
      timestamp: new Date()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const session = createNextChat();
    setChatSession(session);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      if (!chatSession) {
        setTimeout(() => {
          setMessages(prev => [...prev, {
            id: Date.now().toString(),
            sender: 'next',
            text: "Erro: Chave de API ausente. Não é possível acessar o núcleo neural.",
            timestamp: new Date()
          }]);
          setIsLoading(false);
        }, 1000);
        return;
      }

      const result: GenerateContentResponse = await chatSession.sendMessage({ message: userMsg.text });
      const responseText = result.text || "Nenhum dado recebido do núcleo.";

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        sender: 'next',
        text: responseText,
        timestamp: new Date()
      }]);
    } catch (error) {
      console.error("Erro no Chat:", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        sender: 'next',
        text: "Conexão com o Núcleo Guardian instável. Por favor, tente novamente.",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-full shadow-[0_0_20px_rgba(8,145,178,0.5)] flex items-center justify-center text-white transition-all transform hover:scale-110 z-50 group border border-cyan-400/50"
      >
        <div className="absolute inset-0 bg-cyan-400 rounded-full animate-ping opacity-20 group-hover:opacity-40"></div>
        <Bot size={26} />
      </button>
    );
  }

  return (
    <div 
      className={`fixed bottom-6 right-6 glass-card rounded-2xl z-50 flex flex-col transition-all duration-300 overflow-hidden ${isMinimized ? 'w-72 h-16' : 'w-[420px] h-[650px] max-h-[85vh] max-w-[95vw]'}`}
    >
      {/* Header */}
      <div 
        className="flex items-center justify-between p-4 bg-slate-900/60 border-b border-slate-700/50 cursor-pointer backdrop-blur-md"
        onClick={() => isMinimized ? setIsMinimized(false) : null}
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center border border-cyan-500/30 shadow-inner">
              <Bot size={22} className="text-cyan-400" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-slate-900 animate-pulse"></div>
          </div>
          <div>
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
              NEXT <span className="px-1.5 py-0.5 rounded text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">IA</span>
            </h3>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-medium flex items-center gap-1">
              <Activity size={10} className="text-green-400" /> Online
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 text-slate-400">
          <button onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }} className="hover:text-white p-1.5 hover:bg-slate-800 rounded">
            {isMinimized ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
          </button>
          <button onClick={(e) => { e.stopPropagation(); setIsOpen(false); }} className="hover:text-red-400 p-1.5 hover:bg-slate-800 rounded">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Chat Area */}
      {!isMinimized && (
        <>
          <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-gradient-to-b from-slate-900/80 to-slate-950/80">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-lg backdrop-blur-sm ${
                  msg.sender === 'user' 
                    ? 'bg-cyan-600/90 text-white rounded-br-none border border-cyan-500/50' 
                    : 'bg-slate-800/80 text-slate-200 border border-slate-700 rounded-bl-none'
                }`}>
                  {msg.sender === 'next' && (
                     <div className="flex items-center gap-1 text-[10px] text-cyan-400 mb-1 font-bold tracking-wide uppercase">
                       <Sparkles size={10} /> Inteligência
                     </div>
                  )}
                  <div className="whitespace-pre-wrap leading-relaxed">{msg.text}</div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-800/80 border border-slate-700 rounded-2xl rounded-bl-none px-4 py-3 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-[bounce_1s_infinite_0ms]"></div>
                  <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-[bounce_1s_infinite_200ms]"></div>
                  <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-[bounce_1s_infinite_400ms]"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-700/50 bg-slate-900/90 backdrop-blur-md">
            <div className="relative flex items-center">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Pergunte sobre DDoS, Fluxos ou Tráfego..."
                className="w-full bg-slate-950/50 text-slate-200 text-sm border border-slate-700 rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder-slate-500"
                disabled={isLoading}
              />
              <button 
                type="submit"
                disabled={!input.trim() || isLoading}
                className="absolute right-2 p-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:shadow-lg disabled:opacity-50 disabled:shadow-none transition-all"
              >
                <Send size={16} />
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
};

export default NextChatWidget;