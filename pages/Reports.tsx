
import React, { useState, useEffect } from 'react';
import { MOCK_HOSTS, AVAILABLE_METRICS } from '../constants';
import { ReportConfig, GeneratedReport, MetricPoint } from '../types';
import { generateReportSummary, parseReportRequest } from '../services/geminiService';
import { FileText, Bot, Printer, RefreshCw, Calendar, BarChart3, ArrowRight, Activity, Send, PieChart, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const Reports: React.FC = () => {
  // State for Report Configuration
  const [config, setConfig] = useState<ReportConfig>({
    hostId: '',
    metricId: '',
    period: '24h',
    includeCharts: true,
    includeAiAnalysis: true,
  });

  // State for Chat Interface
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{sender: 'user' | 'ai', text: string}[]>([
    { sender: 'ai', text: "Olá. Sou o módulo de relatórios do Next AI. Diga qual equipamento e período você deseja analisar (Ex: 'Relatório de tráfego do Core SP ontem')." }
  ]);
  const [isProcessingChat, setIsProcessingChat] = useState(false);

  // State for Generated Report
  const [report, setReport] = useState<GeneratedReport | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // --- Mock Data Generation Logic ---
  const generateMockData = (metricId: string, period: string): MetricPoint[] => {
    // Simulate different data points based on period
    const count = period === '24h' ? 24 : period === '7d' ? 7 : 30;
    const data: MetricPoint[] = [];
    
    for (let i = 0; i < count; i++) {
      let base = 100;
      if (metricId.includes('cpu')) base = 20;
      if (metricId.includes('temp')) base = 40;
      
      // Create a slightly realistic curve (sine wave + noise)
      const noise = Math.random() * (base * 0.5);
      const trend = Math.sin(i * 0.5) * (base * 0.3);
      let val = Math.floor(base + trend + noise);
      
      // Ensure positive
      if (val < 0) val = 0;
      
      data.push({
        time: period === '24h' ? `${i}:00` : `Dia ${i+1}`,
        value: val
      });
    }
    return data;
  };

  // --- AI Chat Logic ---
  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isProcessingChat) return;

    const userText = chatInput;
    setChatHistory(prev => [...prev, { sender: 'user', text: userText }]);
    setChatInput('');
    setIsProcessingChat(true);

    // Use Gemini Service to parse intent
    const result = await parseReportRequest(userText);
    
    setChatHistory(prev => [...prev, { sender: 'ai', text: result.reply }]);
    
    if (result.intent) {
        setConfig(prev => ({
            ...prev,
            hostId: result.intent?.hostId || prev.hostId,
            metricId: result.intent?.metricId || prev.metricId,
            period: result.intent?.period || prev.period
        }));
    }

    setIsProcessingChat(false);
  };

  // --- Report Generation ---
  const handleGenerate = async () => {
    if (!config.hostId || !config.metricId) {
      alert("Por favor, selecione um Host e uma Métrica antes de gerar.");
      return;
    }

    setIsGenerating(true);
    
    const host = MOCK_HOSTS.find(h => h.id === config.hostId);
    const metric = AVAILABLE_METRICS.find(m => m.id === config.metricId);
    const rawData = generateMockData(config.metricId, config.period);
    
    // Calc Stats
    const values = rawData.map(d => d.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const current = values[values.length - 1];

    // Get AI Summary
    let aiSummary = "Análise desativada.";
    if (config.includeAiAnalysis) {
       aiSummary = await generateReportSummary(
         host?.visibleName || 'Host',
         metric?.label || 'Métrica',
         config.period === '24h' ? 'Últimas 24 Horas' : config.period === '7d' ? 'Última Semana' : 'Último Mês',
         { min, max, avg, unit: metric?.unit || '' }
       );
    }

    setReport({
      id: `REL-${new Date().getFullYear()}-${Math.floor(Math.random()*1000)}`,
      title: `Relatório Técnico: ${metric?.label}`,
      dateGenerated: new Date().toLocaleString(),
      period: config.period,
      hostName: host?.visibleName || 'Unknown Host',
      metricName: metric?.label || 'Unknown Metric',
      data: rawData,
      stats: { min, max, avg, current, unit: metric?.unit || '' },
      aiSummary
    });

    setIsGenerating(false);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex h-[calc(100vh-64px)] bg-slate-100 text-slate-900 overflow-hidden font-sans">
      
      {/* Left Panel: Configuration & Chat (Hidden when printing) */}
      <div className="w-full md:w-[400px] bg-slate-900 border-r border-slate-800 flex flex-col print:hidden text-slate-200 shadow-xl z-10">
        <div className="p-6 border-b border-slate-800 bg-slate-950">
           <h2 className="text-xl font-bold flex items-center gap-2 text-white">
             <Bot className="text-cyan-400" /> Assistente de Relatórios
           </h2>
           <p className="text-slate-400 text-xs mt-1">Configure e gere relatórios PDF com Next AI.</p>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
           {chatHistory.map((msg, i) => (
             <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-xl text-sm ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-300 rounded-bl-none border border-slate-700'}`}>
                   {msg.sender === 'ai' && <div className="text-[10px] text-cyan-400 font-bold mb-1 uppercase">Next AI</div>}
                   {msg.text}
                </div>
             </div>
           ))}
           {isProcessingChat && (
              <div className="flex justify-start">
                 <div className="bg-slate-800 p-3 rounded-xl rounded-bl-none border border-slate-700 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-100"></span>
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-200"></span>
                 </div>
              </div>
           )}
        </div>

        {/* Chat Input */}
        <form onSubmit={handleChatSubmit} className="p-4 bg-slate-900 border-t border-slate-800">
           <div className="relative">
              <input 
                type="text" 
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Ex: 'Relatório de CPU do Core SP em 7 dias'"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-3 pr-10 py-2 text-sm text-white focus:border-cyan-500 outline-none"
                disabled={isProcessingChat}
              />
              <button type="submit" disabled={!chatInput.trim() || isProcessingChat} className="absolute right-2 top-2 text-slate-400 hover:text-white disabled:opacity-50">
                 <Send size={16}/>
              </button>
           </div>
        </form>

        {/* Manual Configuration Form */}
        <div className="p-6 bg-slate-800/50 border-t border-slate-800 space-y-4">
           <h3 className="text-xs font-bold text-slate-500 uppercase">Configuração Atual</h3>
           
           <div>
              <label className="block text-xs text-slate-400 mb-1">Host</label>
              <select 
                className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-sm text-white"
                value={config.hostId}
                onChange={e => setConfig({...config, hostId: e.target.value})}
              >
                 <option value="">Selecione um host...</option>
                 {MOCK_HOSTS.map(h => <option key={h.id} value={h.id}>{h.visibleName}</option>)}
              </select>
           </div>

           <div className="grid grid-cols-2 gap-3">
              <div>
                 <label className="block text-xs text-slate-400 mb-1">Métrica</label>
                 <select 
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-sm text-white"
                    value={config.metricId}
                    onChange={e => setConfig({...config, metricId: e.target.value})}
                 >
                    <option value="">Selecione...</option>
                    {AVAILABLE_METRICS.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
                 </select>
              </div>
              <div>
                 <label className="block text-xs text-slate-400 mb-1">Período</label>
                 <select 
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-sm text-white"
                    value={config.period}
                    onChange={e => setConfig({...config, period: e.target.value as any})}
                 >
                    <option value="24h">Últimas 24h</option>
                    <option value="7d">Últimos 7 Dias</option>
                    <option value="30d">Últimos 30 Dias</option>
                 </select>
              </div>
           </div>

           <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                 <input type="checkbox" checked={config.includeAiAnalysis} onChange={e => setConfig({...config, includeAiAnalysis: e.target.checked})} className="rounded bg-slate-900 border-slate-700 text-cyan-600"/>
                 Incluir Análise AI
              </label>
           </div>

           <button 
             onClick={handleGenerate}
             disabled={isGenerating}
             className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-2 rounded-lg font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-lg shadow-cyan-900/20"
           >
             {isGenerating ? <RefreshCw className="animate-spin" size={18}/> : <FileText size={18}/>}
             Gerar Relatório
           </button>
        </div>
      </div>

      {/* Right Panel: PDF Preview */}
      <div className="flex-1 bg-slate-300 overflow-y-auto p-8 flex justify-center custom-scrollbar">
         
         {report ? (
            <div className="w-[210mm] min-h-[297mm] bg-white shadow-2xl text-slate-900 p-[15mm] relative print:w-full print:shadow-none print:p-0 animate-in fade-in slide-in-from-bottom-4 duration-500">
                
                {/* Print Header */}
                <div className="flex justify-between items-center border-b-2 border-slate-800 pb-4 mb-8">
                   <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-slate-900 text-white flex items-center justify-center rounded-lg">
                         <Activity size={28} />
                      </div>
                      <div>
                         <h1 className="text-2xl font-black tracking-tight text-slate-900">Guardian<span className="text-cyan-600">ISP</span></h1>
                         <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Relatório Operacional</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-sm font-bold text-slate-900">Data de Emissão</p>
                      <p className="text-sm text-slate-600 font-mono">{report.dateGenerated}</p>
                   </div>
                </div>

                {/* Report Title & Context */}
                <div className="mb-8 bg-slate-50 p-6 rounded-lg border border-slate-200">
                   <h2 className="text-xl font-bold text-slate-800 mb-4">{report.title}</h2>
                   <div className="grid grid-cols-3 gap-6">
                      <div>
                         <p className="text-xs font-bold text-slate-500 uppercase mb-1">Equipamento (Host)</p>
                         <p className="text-base font-medium text-slate-900 flex items-center gap-2">
                            <ArrowRight size={14} className="text-cyan-600"/> {report.hostName}
                         </p>
                      </div>
                      <div>
                         <p className="text-xs font-bold text-slate-500 uppercase mb-1">Período Analisado</p>
                         <p className="text-base font-medium text-slate-900 flex items-center gap-2">
                            <Calendar size={14} className="text-cyan-600"/> {report.period === '24h' ? 'Últimas 24 Horas' : report.period === '7d' ? 'Últimos 7 Dias' : 'Últimos 30 Dias'}
                         </p>
                      </div>
                      <div>
                         <p className="text-xs font-bold text-slate-500 uppercase mb-1">ID do Relatório</p>
                         <p className="text-base font-mono text-slate-600">{report.id}</p>
                      </div>
                   </div>
                </div>

                {/* Executive Summary (AI) */}
                {report.aiSummary && (
                   <div className="mb-8">
                      <h3 className="text-sm font-bold text-slate-900 uppercase border-l-4 border-purple-600 pl-3 mb-3 flex items-center gap-2">
                         <Bot size={16} className="text-purple-600" /> Resumo Executivo (IA)
                      </h3>
                      <div className="text-sm text-slate-700 leading-relaxed text-justify bg-purple-50 p-4 rounded border border-purple-100 shadow-sm">
                         {report.aiSummary}
                      </div>
                   </div>
                )}

                {/* Statistics Grid */}
                <div className="mb-8">
                   <h3 className="text-sm font-bold text-slate-900 uppercase border-l-4 border-blue-600 pl-3 mb-4">Estatísticas Consolidadas</h3>
                   <div className="grid grid-cols-5 gap-4">
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-center">
                         <p className="text-xs font-bold text-slate-500 uppercase">Mínimo</p>
                         <p className="text-xl font-bold text-slate-900 mt-1">{report.stats.min} <span className="text-xs text-slate-500">{report.stats.unit}</span></p>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-center">
                         <p className="text-xs font-bold text-slate-500 uppercase">Máximo</p>
                         <p className="text-xl font-bold text-red-600 mt-1">{report.stats.max} <span className="text-xs text-slate-500">{report.stats.unit}</span></p>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-center">
                         <p className="text-xs font-bold text-slate-500 uppercase">Média</p>
                         <p className="text-xl font-bold text-blue-600 mt-1">{report.stats.avg.toFixed(1)} <span className="text-xs text-slate-500">{report.stats.unit}</span></p>
                      </div>
                      {/* Variation (Requested Feature) */}
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-center">
                         <p className="text-xs font-bold text-slate-500 uppercase flex items-center justify-center gap-1">
                            <TrendingUp size={12}/> Variação (Delta)
                         </p>
                         <p className="text-xl font-bold text-orange-600 mt-1">{(report.stats.max - report.stats.min).toFixed(1)} <span className="text-xs text-slate-500">{report.stats.unit}</span></p>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-center">
                         <p className="text-xs font-bold text-slate-500 uppercase">Atual</p>
                         <p className="text-xl font-bold text-slate-900 mt-1">{report.stats.current} <span className="text-xs text-slate-500">{report.stats.unit}</span></p>
                      </div>
                   </div>
                </div>

                {/* Chart */}
                <div className="mb-8 h-[350px] w-full">
                   <h3 className="text-sm font-bold text-slate-900 uppercase border-l-4 border-cyan-600 pl-3 mb-4">Visualização Gráfica</h3>
                   <div className="h-full border border-slate-200 rounded-lg p-4 bg-white shadow-inner">
                      <ResponsiveContainer width="100%" height="100%">
                         <AreaChart data={report.data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false}/>
                            <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                            <Tooltip contentStyle={{backgroundColor: '#fff', borderColor: '#cbd5e1', color: '#0f172a'}} itemStyle={{color: '#0ea5e9'}}/>
                            <Legend verticalAlign="top" height={36}/>
                            <Area type="monotone" dataKey="value" name={report.metricName} stroke="#0ea5e9" fill="#e0f2fe" strokeWidth={2} />
                         </AreaChart>
                      </ResponsiveContainer>
                   </div>
                </div>

                {/* Footer */}
                <div className="absolute bottom-[15mm] left-[15mm] right-[15mm] border-t border-slate-200 pt-4 flex justify-between text-xs text-slate-400">
                   <span>Guardian ISP Monitoring System - Relatório Gerado Automaticamente</span>
                   <span>Página 1 de 1</span>
                </div>

                {/* Floating Action Button (Hidden on print) */}
                <div className="absolute top-4 right-4 print:hidden flex gap-2">
                   <button 
                     onClick={handlePrint}
                     className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded shadow-lg flex items-center gap-2 text-sm font-bold transition-transform hover:scale-105"
                   >
                      <Printer size={16}/> Imprimir / PDF
                   </button>
                </div>
            </div>
         ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
               <BarChart3 size={64} className="mb-4 opacity-20"/>
               <p className="text-lg font-medium">Nenhum relatório gerado.</p>
               <p className="text-sm text-center max-w-xs mt-2 text-slate-500">
                  Use o assistente ao lado para configurar. <br/>
                  Ex: "Gere um relatório de consumo do Core SP".
               </p>
            </div>
         )}

      </div>
    </div>
  );
};

export default Reports;
