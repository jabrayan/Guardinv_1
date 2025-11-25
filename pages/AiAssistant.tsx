
import React, { useState, useEffect, useRef } from 'react';
import { Chat, GenerateContentResponse } from "@google/genai";
import { createNextChat } from '../services/geminiService';
import { Send, Bot, Sparkles, BrainCircuit, Globe, Server, AlertTriangle, Terminal, Cpu, ExternalLink, Search } from 'lucide-react';
import { MOCK_DDOS, MOCK_EVENTS } from '../constants';

interface Message {
  id: string;
  sender: 'user' | 'next';
  text: string;
  timestamp: Date;
  sources?: string[]; // For web search results
}

const AiAssistant: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'next',
      text: "Olá, sou o Next, seu Analista de Redes Sênior.\n\nEstou conectado ao núcleo do Guardian ISP e à internet global. Posso analisar anomalias de tráfego, sugerir configurações de roteadores (Cisco/Juniper/Huawei) ou investigar novas vulnerabilidades (CVEs). \n\nComo posso ajudar a operação hoje?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const session = createNextChat();
    setChatSession(session);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textInput: string) => {
    if (!textInput.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: textInput,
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
            text: "Erro: Conexão neural não estabelecida (API Key ausente).",
            timestamp: new Date()
          }]);
          setIsLoading(false);
        }, 1000);
        return;
      }

      const result: GenerateContentResponse = await chatSession.sendMessage({ message: userMsg.text });
      const responseText = result.text || "Sem resposta.";
      
      // Extract grounding metadata if available (URLs)
      const sources: string[] = [];
      if (result.candidates?.[0]?.groundingMetadata?.groundingChunks) {
        result.candidates[0].groundingMetadata.groundingChunks.forEach((chunk: any) => {
          if (chunk.web?.uri) {
            sources.push(chunk.web.uri);
          }
        });
      }

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        sender: 'next',
        text: responseText,
        timestamp: new Date(),
        sources: [...new Set(sources)] // Unique sources
      }]);
    } catch (error) {
      console.error("Erro AI:", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        sender: 'next',
        text: "Falha na comunicação com o servidor de inferência. Tente novamente.",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  };

  const suggestions = [
    { label: "Analisar DDoS Ativo", icon: <AlertTriangle size={14}/>, prompt: "Analise os ataques DDoS ativos agora e sugira mitigação BGP FlowSpec." },
    { label: "Configurar OSPF Cisco", icon: <Terminal size={14}/>, prompt: "Me dê um exemplo de configuração OSPF multi-area para um Cisco ASR 9000." },
    { label: "Pesquisar CVE Recente", icon: <Globe size={14}/>, prompt: "Quais são as vulnerabilidades críticas recentes para roteadores Mikrotik?" },
    { label: "Explicar NetFlow", icon: <BrainCircuit size={14}/>, prompt: "Explique como a amostragem de NetFlow afeta a detecção de micro-bursts." },
  ];

  return (
    <div className="flex h-[calc(100vh-64px)] bg-[#020617] overflow-hidden">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col max-w-5xl mx-auto w-full border-r border-slate-800/50">
        
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-4 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                msg.sender === 'user' ? 'bg-slate-700' : 'bg-gradient-to-br from-cyan-600 to-blue-700 shadow-lg shadow-cyan-900/30'
              }`}>
                {msg.sender === 'user' ? <Terminal size={20} className="text-slate-300"/> : <Bot size={24} className="text-white"/>}
              </div>
              
              <div className={`flex flex-col max-w-[85%] ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`px-5 py-4 rounded-2xl shadow-md text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.sender === 'user' 
                    ? 'bg-slate-800 text-slate-200 rounded-tr-none border border-slate-700' 
                    : 'bg-slate-900/80 text-slate-100 rounded-tl-none border border-slate-700/50'
                }`}>
                  {msg.sender === 'next' && (
                     <div className="flex items-center gap-2 text-xs text-cyan-400 mb-2 font-bold tracking-wide uppercase border-b border-white/5 pb-2">
                       <Sparkles size={12} /> Next AI Analyst
                     </div>
                  )}
                  {msg.text}

                  {/* Enhanced Sources Display */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-white/10">
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-2 flex items-center gap-1">
                        <Search size={12} /> Referências & Fontes
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {msg.sources.map((source, idx) => {
                          let hostname = source;
                          try { hostname = new URL(source).hostname; } catch (e) {}
                          
                          return (
                            <a 
                              key={idx} 
                              href={source} 
                              target="_blank" 
                              rel="noreferrer"
                              className="group flex items-center gap-2 p-2 rounded-lg bg-black/20 hover:bg-slate-800 border border-white/5 hover:border-cyan-500/30 transition-all"
                            >
                              <div className="bg-slate-800 p-1.5 rounded text-cyan-500 group-hover:text-cyan-400 group-hover:bg-cyan-950/30 transition-colors">
                                <Globe size={14} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-slate-300 group-hover:text-cyan-300 truncate transition-colors">
                                  {hostname.replace('www.', '')}
                                </p>
                                <p className="text-[10px] text-slate-500 truncate group-hover:text-slate-400">
                                  {source}
                                </p>
                              </div>
                              <ExternalLink size={12} className="text-slate-600 group-hover:text-cyan-400 opacity-0 group-hover:opacity-100 transition-all" />
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
                
                <span className="text-[10px] text-slate-600 mt-1 px-1">
                  {msg.timestamp.toLocaleTimeString()}
                </span>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex gap-4">
               <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-600 to-blue-700 flex items-center justify-center flex-shrink-0 opacity-50">
                <Bot size={24} className="text-white"/>
              </div>
              <div className="bg-slate-900/50 border border-slate-800 px-5 py-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                <span className="text-xs text-cyan-400 font-mono animate-pulse">Consultando base de conhecimento e web...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 bg-slate-950/50 backdrop-blur border-t border-slate-800">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
            {suggestions.map((s, i) => (
              <button 
                key={i}
                onClick={() => handleSendMessage(s.prompt)}
                className="flex items-center gap-2 px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 rounded-lg text-xs text-slate-400 hover:text-cyan-300 transition-all text-left group"
              >
                <span className="group-hover:scale-110 transition-transform">{s.icon}</span> {s.label}
              </button>
            ))}
          </div>
          
          <form onSubmit={handleFormSubmit} className="relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte ao Next sobre a rede, configurações ou pesquise na web..."
              className="w-full bg-slate-900 text-slate-200 border border-slate-700 rounded-xl pl-5 pr-14 py-4 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder-slate-500 shadow-inner"
              disabled={isLoading}
            />
            <button 
              type="submit"
              disabled={!input.trim() || isLoading}
              className="absolute right-2 top-2 bottom-2 aspect-square bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg flex items-center justify-center disabled:opacity-50 transition-all shadow-lg shadow-cyan-900/20"
            >
              <Send size={18} />
            </button>
          </form>
          <p className="text-[10px] text-slate-600 text-center mt-2">
            O Next AI pode consultar informações internas e externas (Google). Verifique sempre antes de aplicar em produção.
          </p>
        </div>
      </div>

      {/* Right Sidebar - Context */}
      <div className="hidden xl:flex w-80 flex-col bg-slate-900/30 border-l border-slate-800 p-6 space-y-6 overflow-y-auto">
        <div className="text-center pb-6 border-b border-slate-800">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-600 to-blue-600 mx-auto flex items-center justify-center shadow-lg shadow-cyan-900/40 mb-3">
             <Bot size={32} className="text-white"/>
          </div>
          <h2 className="text-lg font-bold text-white">Next AI</h2>
          <p className="text-xs text-slate-400">Guardian Neural Core v2.5</p>
        </div>

        <div>
          <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
             <Server size={14} className="text-cyan-500" /> Contexto do Sistema
          </h3>
          <div className="space-y-3">
             <div className="bg-slate-800/50 p-3 rounded border border-slate-700 flex justify-between items-center hover:bg-slate-800 transition-colors cursor-default">
                <div className="text-xs text-slate-400">Incidentes Ativos</div>
                <div className="text-white font-mono font-bold">{MOCK_EVENTS.length}</div>
             </div>
             <div className="bg-slate-800/50 p-3 rounded border border-slate-700 flex justify-between items-center hover:bg-slate-800 transition-colors cursor-default">
                <div className="text-xs text-slate-400">Ataques DDoS</div>
                <div className="text-red-400 font-mono font-bold">{MOCK_DDOS.filter(d => d.status === 'active' || d.status === 'mitigating').length}</div>
             </div>
             <div className="bg-slate-800/50 p-3 rounded border border-slate-700 flex justify-between items-center hover:bg-slate-800 transition-colors cursor-default">
                <div className="text-xs text-slate-400">Tráfego Borda</div>
                <div className="text-green-400 font-mono font-bold">492G</div>
             </div>
          </div>
        </div>

        <div>
           <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
             <Cpu size={14} className="text-purple-500" /> Ferramentas Ativas
          </h3>
          <ul className="space-y-2 text-xs text-slate-400">
             <li className="flex items-center gap-2 bg-slate-900/50 p-2 rounded border border-slate-800">
               <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_5px_#22c55e]"></span>
               <span className="flex-1">Google Search (Live)</span>
               <Globe size={12} className="text-slate-600"/>
             </li>
             <li className="flex items-center gap-2 bg-slate-900/50 p-2 rounded border border-slate-800">
               <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_5px_#22c55e]"></span>
               <span className="flex-1">Logs de Telemetria</span>
               <Terminal size={12} className="text-slate-600"/>
             </li>
             <li className="flex items-center gap-2 bg-slate-900/50 p-2 rounded border border-slate-800">
               <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_5px_#22c55e]"></span>
               <span className="flex-1">Base de Conhecimento</span>
               <BrainCircuit size={12} className="text-slate-600"/>
             </li>
          </ul>
        </div>
        
        <div className="mt-auto bg-blue-900/20 p-4 rounded-xl border border-blue-800/50">
           <p className="text-[10px] text-blue-200 leading-relaxed">
             <strong className="block mb-1 text-blue-100">Dica Pro:</strong>
             Peça para o Next gerar templates de configuração para Juniper ou Cisco baseados nos IPs de ataque detectados.
           </p>
        </div>
      </div>
    </div>
  );
};

export default AiAssistant;
