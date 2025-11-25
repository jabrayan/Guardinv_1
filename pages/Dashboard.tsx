
import React, { useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import { MOCK_EVENTS, TRAFFIC_METRICS, MOCK_DDOS, MOCK_BGP_SESSIONS, MOCK_OLT_PONS } from '../constants';
import { analyzeIncident, analyzeDDoS } from '../services/geminiService';
import { DDoSEvent } from '../types';
import { BrainCircuit, CheckCircle, ShieldAlert, Globe, Activity, Database, Zap, Network, X, Play, ShieldCheck, Eye, AlertTriangle, Shield, Router, Radio } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ConfigurableChart from '../components/ConfigurableChart';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  // State for Incidents
  const [analyzingIncidentId, setAnalyzingIncidentId] = useState<string | null>(null);
  const [incidentAnalysisResult, setIncidentAnalysisResult] = useState<{id: string, text: string} | null>(null);

  // State for DDoS Events (Editable)
  const [ddosEvents, setDdosEvents] = useState<DDoSEvent[]>(MOCK_DDOS);
  const [selectedAttack, setSelectedAttack] = useState<DDoSEvent | null>(null);
  const [isAnalyzingDDoS, setIsAnalyzingDDoS] = useState(false);
  const [ddosRecommendation, setDdosRecommendation] = useState<string>("");
  
  // Incident Analysis Logic
  const handleAnalyzeIncident = async (eventId: string, description: string) => {
    setAnalyzingIncidentId(eventId);
    setIncidentAnalysisResult(null);
    const mockLogs = `[2023-10-27] Flap de Interface detectado na Xe-0/0/0. BGP neighbor down.`;
    const result = await analyzeIncident(description, mockLogs);
    setIncidentAnalysisResult({ id: eventId, text: result });
    setAnalyzingIncidentId(null);
  };

  // DDoS Actions
  const handleQuickMitigate = (id: string) => {
    // Immediate mitigation without AI check (Fast Action)
    setDdosEvents(prev => prev.map(ev => 
      ev.id === id ? { ...ev, status: 'mitigating', mitigation_strategy: 'Auto-Mitigate (Blackhole Standard)' } : ev
    ));
  };

  const openDDoSAnalysis = async (attack: DDoSEvent) => {
    setSelectedAttack(attack);
    setIsAnalyzingDDoS(true);
    setDdosRecommendation("");
    
    // Call AI
    const recommendation = await analyzeDDoS(attack.type, attack.target_ip, attack.mbps, attack.pps);
    setDdosRecommendation(recommendation);
    setIsAnalyzingDDoS(false);
  };

  const confirmDDoSMitigation = () => {
    if (!selectedAttack) return;
    
    setDdosEvents(prev => prev.map(ev => 
      ev.id === selectedAttack.id 
        ? { ...ev, status: 'mitigating', mitigation_strategy: ddosRecommendation || 'Manual Decision' } 
        : ev
    ));
    setSelectedAttack(null); // Close modal
  };

  const dismissDDoSAnalysis = () => {
    // User decided NOT to mitigate, just monitor
    setSelectedAttack(null);
  };

  const activeAttacks = ddosEvents.filter(d => d.status === 'active').length;
  const mitigatingAttacks = ddosEvents.filter(d => d.status === 'mitigating').length;

  return (
    <div className="p-6 space-y-6 max-w-[1920px] mx-auto relative">
      
      {/* DDoS Decision Modal */}
      {selectedAttack && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-2xl w-full shadow-2xl relative overflow-hidden">
             {/* Header */}
             <div className="bg-red-900/30 p-6 border-b border-red-800/50 flex justify-between items-start">
               <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <ShieldAlert className="text-red-500" /> Sala de Guerra: Análise de Ameaça
                  </h2>
                  <p className="text-red-200 text-sm mt-1">ID do Evento: {selectedAttack.id}</p>
               </div>
               <button onClick={dismissDDoSAnalysis} className="text-slate-400 hover:text-white transition-colors">
                 <X size={24} />
               </button>
             </div>

             {/* Content */}
             <div className="p-6 space-y-6">
                {/* Attack Details Grid */}
                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                      <label className="text-xs text-slate-500 uppercase font-bold">Alvo</label>
                      <div className="text-lg font-mono text-cyan-300">{selectedAttack.target_ip}</div>
                   </div>
                   <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                      <label className="text-xs text-slate-500 uppercase font-bold">Vetor de Ataque</label>
                      <div className="text-lg font-medium text-white">{selectedAttack.type}</div>
                   </div>
                   <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                      <label className="text-xs text-slate-500 uppercase font-bold">Volume</label>
                      <div className="text-lg font-mono text-red-400">{selectedAttack.mbps} Mbps</div>
                   </div>
                   <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                      <label className="text-xs text-slate-500 uppercase font-bold">Intensidade</label>
                      <div className="text-lg font-mono text-orange-400">{selectedAttack.pps.toLocaleString()} PPS</div>
                   </div>
                </div>

                {/* AI Recommendation Box */}
                <div className="bg-gradient-to-r from-slate-800 to-slate-900 border border-cyan-500/30 rounded-xl p-5 relative">
                   <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500 rounded-l"></div>
                   <h3 className="text-cyan-400 font-bold flex items-center gap-2 mb-3">
                      <BrainCircuit size={18} /> Recomendação da Inteligência (Guardian AI)
                   </h3>
                   
                   {isAnalyzingDDoS ? (
                      <div className="flex items-center gap-3 text-slate-300 animate-pulse">
                         <Activity size={20} /> Analisando telemetria e fluxos BGP...
                      </div>
                   ) : (
                      <div className="text-slate-200 leading-relaxed text-sm">
                         {ddosRecommendation}
                      </div>
                   )}
                </div>
             </div>

             {/* Actions Footer */}
             <div className="p-6 bg-slate-950/50 border-t border-slate-800 flex justify-end gap-4">
                <button 
                  onClick={dismissDDoSAnalysis}
                  className="px-6 py-3 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white transition-all flex items-center gap-2 text-sm font-medium"
                >
                  <Eye size={18} />
                  Apenas Monitorar
                </button>
                <button 
                  onClick={confirmDDoSMitigation}
                  disabled={isAnalyzingDDoS}
                  className="px-6 py-3 rounded-lg bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-900/40 flex items-center gap-2 text-sm font-bold transition-all disabled:opacity-50"
                >
                  <ShieldCheck size={18} />
                  Executar Mitigação
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Main Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Globe className="text-cyan-400 animate-pulse-slow" size={32} />
            Guardian - Operações de Rede
          </h1>
          <p className="text-slate-400 text-sm mt-1 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500"></span> Sistema Operacional
            <span className="text-slate-600">|</span>
            Zona: BR-SP-1
          </p>
        </div>
        <div className="flex gap-3">
            <button className="glass px-4 py-2 rounded-lg text-sm text-cyan-300 border-cyan-800/50 hover:bg-cyan-900/20 transition-colors flex items-center gap-2">
               <Activity size={16}/> Visão Real-time
            </button>
             <button 
                onClick={() => navigate('/war-room')}
                className="bg-red-900/20 border border-red-800/50 hover:bg-red-900/40 text-red-400 px-4 py-2 rounded-lg text-sm transition-colors flex items-center gap-2"
             >
               <ShieldAlert size={16}/> Sala de Guerra
            </button>
            <button 
              onClick={() => navigate('/ddos')}
              className="bg-orange-900/20 border border-orange-800/50 hover:bg-orange-900/40 text-orange-400 px-4 py-2 rounded-lg text-sm transition-colors flex items-center gap-2"
            >
              <Shield size={16}/> Proteção DDoS
            </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Traffic */}
        <div className="glass-card p-5 rounded-xl flex items-center justify-between relative overflow-hidden group">
          <div className="absolute right-0 top-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
            <Network size={80} />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Tráfego Total</p>
            <div className="flex items-baseline gap-2 mt-1">
               <span className="text-3xl font-bold text-white">492.5</span>
               <span className="text-sm text-cyan-400 font-mono">Gbps</span>
            </div>
            <div className="mt-2 text-xs text-green-400 flex items-center gap-1">
              <Zap size={10} /> +12% vs última hora
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-cyan-900/30 flex items-center justify-center border border-cyan-500/20">
            <Activity className="text-cyan-400" size={24} />
          </div>
        </div>

        {/* DDoS Status */}
        <div className={`glass-card p-5 rounded-xl flex items-center justify-between border-l-4 ${activeAttacks > 0 ? 'border-l-red-500' : 'border-l-green-500'}`}>
          <div>
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Ameaça DDoS</p>
            <div className="flex items-baseline gap-2 mt-1">
               <span className={`text-3xl font-bold ${activeAttacks > 0 ? 'text-red-500' : 'text-green-500'}`}>
                 {activeAttacks > 0 ? 'CRÍTICO' : 'SEGURO'}
               </span>
            </div>
            <div className="mt-2 text-xs text-slate-400 flex flex-col">
               <span>{activeAttacks} Ataques ativos</span>
               <span className="text-blue-400">{mitigatingAttacks} Em mitigação</span>
            </div>
          </div>
          <div className={`w-12 h-12 rounded-full flex items-center justify-center border ${activeAttacks > 0 ? 'bg-red-900/20 border-red-500/30 text-red-500 animate-pulse' : 'bg-green-900/20 border-green-500/30 text-green-500'}`}>
            <ShieldAlert size={24} />
          </div>
        </div>

        {/* Flows/s */}
        <div className="glass-card p-5 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Ingestão de Fluxos</p>
             <div className="flex items-baseline gap-2 mt-1">
               <span className="text-3xl font-bold text-white">145</span>
               <span className="text-sm text-purple-400 font-mono">k/seg</span>
            </div>
             <div className="mt-2 text-xs text-slate-400">
               NetFlow v9 + IPFIX
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-purple-900/20 flex items-center justify-center border border-purple-500/20">
            <Database className="text-purple-400" size={24} />
          </div>
        </div>

        {/* Active Hosts */}
        <div className="glass-card p-5 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Infraestrutura</p>
             <div className="flex items-baseline gap-2 mt-1">
               <span className="text-3xl font-bold text-white">423</span>
               <span className="text-sm text-slate-400">/ 425</span>
            </div>
             <div className="mt-2 text-xs text-red-400 flex items-center gap-1">
               <AlertTriangle size={10} /> 2 nós offline
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
            <CheckCircle className="text-slate-400" size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Traffic Chart - Now Configurable */}
        <div className="lg:col-span-2 h-[350px]">
           <ConfigurableChart 
             initialConfig={{
               hostId: 'h1',
               metricId: 'ifInOctets',
               title: 'Utilização Backbone (Gbps)',
               color: '#0ea5e9',
               type: 'area',
               curveType: 'monotone',
               strokeWidth: 2,
               showGrid: true,
               fillOpacity: 0.6,
               thresholdWarning: 450,
               thresholdCritical: 500
             }}
             className="h-full"
           />
        </div>

        {/* DDoS Active Widget - Fully Functional */}
        <div className="lg:col-span-1 glass-card rounded-xl p-0 overflow-hidden flex flex-col h-[350px]">
          <div className="p-4 border-b border-slate-700/50 bg-red-900/10 flex justify-between items-center">
            <h3 className="font-semibold text-red-400 flex items-center gap-2">
               <ShieldAlert size={18} /> Ameaças Ativas
            </h3>
            <span className="text-xs bg-red-900/50 text-red-200 px-2 py-0.5 rounded border border-red-800">{activeAttacks}</span>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
             {ddosEvents.map(attack => (
               <div key={attack.id} className={`border rounded-lg p-3 transition-colors ${
                 attack.status === 'mitigating' 
                  ? 'bg-blue-900/20 border-blue-500/30' 
                  : 'bg-slate-900/50 border-red-500/20 hover:border-red-500/40'
               }`}>
                  <div className="flex justify-between items-start mb-2">
                     <span className={`${attack.status === 'mitigating' ? 'text-blue-300' : 'text-red-400'} font-bold text-sm flex items-center gap-2`}>
                        {attack.type}
                        {attack.status === 'mitigating' && <ShieldCheck size={14} />}
                     </span>
                     <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-bold ${
                       attack.status === 'mitigating' ? 'bg-blue-600 text-white' :
                       attack.severity === 'critical' ? 'bg-red-500 text-white' : 
                       'bg-orange-500/20 text-orange-400'
                     }`}>
                       {attack.status === 'mitigating' ? 'EM MITIGAÇÃO' : 
                        attack.severity === 'critical' ? 'CRÍTICO' : 'ALTO'}
                     </span>
                  </div>
                  <div className="text-xs text-slate-400 space-y-1 mb-3">
                    <p>Alvo: <span className="text-slate-200 font-mono">{attack.target_ip}</span></p>
                    <p>Volume: <span className="text-white font-mono">{attack.mbps} Mbps</span> / <span className="text-white font-mono">{attack.pps} PPS</span></p>
                    {attack.mitigation_strategy && (
                      <p className="text-green-400 flex items-center gap-1 mt-1">
                        <CheckCircle size={10} /> {attack.mitigation_strategy}
                      </p>
                    )}
                  </div>
                  
                  {attack.status !== 'mitigating' && (
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleQuickMitigate(attack.id)}
                        className="flex-1 bg-red-600 hover:bg-red-500 text-white text-xs py-1.5 rounded transition-colors shadow-lg shadow-red-900/20 flex items-center justify-center gap-1"
                      >
                        <Play size={12} fill="currentColor"/> Auto-Mitigar
                      </button>
                      <button 
                        onClick={() => openDDoSAnalysis(attack)}
                        className="px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs py-1.5 rounded border border-slate-700 transition-colors flex items-center gap-1"
                      >
                        <BrainCircuit size={12} /> Analisar
                      </button>
                    </div>
                  )}
                  {attack.status === 'mitigating' && (
                     <div className="w-full bg-slate-800 text-slate-400 text-xs py-1.5 rounded text-center border border-slate-700">
                        Monitorando Eficácia...
                     </div>
                  )}
               </div>
             ))}
             {ddosEvents.length === 0 && (
               <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-2">
                  <CheckCircle size={32} className="text-green-500/30" />
                  <p>Nenhuma ameaça ativa.</p>
               </div>
             )}
          </div>
        </div>
      </div>

      {/* Infrastructure Status: OLT PONs & BGP Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* OLT PON Status */}
          <div className="glass-card rounded-xl overflow-hidden">
             <div className="p-4 border-b border-slate-700/50 flex justify-between items-center">
                <h3 className="font-semibold text-slate-200 flex items-center gap-2">
                   <Radio size={18} className="text-orange-400"/> Status das PONs (OLT)
                </h3>
             </div>
             <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-400">
                   <thead className="bg-slate-900/50 text-xs uppercase font-medium text-slate-500">
                      <tr>
                         <th className="px-6 py-3">OLT / Slot</th>
                         <th className="px-6 py-3">ONUs (On/Total)</th>
                         <th className="px-6 py-3">Sinal (Avg)</th>
                         <th className="px-6 py-3">Status</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-800/50">
                      {MOCK_OLT_PONS.map((pon) => (
                         <tr key={pon.id} className="hover:bg-slate-800/30 transition-colors">
                            <td className="px-6 py-3">
                               <div className="text-slate-200 font-medium">{pon.oltName}</div>
                               <div className="text-xs text-slate-500 font-mono">PON {pon.slotPort}</div>
                            </td>
                            <td className="px-6 py-3">
                               <div className="flex items-center gap-2">
                                  <span className="text-slate-300 font-bold">{pon.onlineOnus}</span>
                                  <span className="text-slate-600">/ {pon.totalOnus}</span>
                                  <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden ml-2">
                                     <div 
                                        className={`h-full ${pon.status === 'Saturation' ? 'bg-orange-500' : 'bg-blue-500'}`} 
                                        style={{ width: `${(pon.onlineOnus / 128) * 100}%` }}
                                     ></div>
                                  </div>
                               </div>
                            </td>
                            <td className="px-6 py-3">
                               <span className={`font-mono text-xs ${
                                  pon.rxPowerAvg < -25 ? 'text-red-400' : 
                                  pon.rxPowerAvg < -22 ? 'text-yellow-400' : 'text-green-400'
                               }`}>
                                  {pon.rxPowerAvg} dBm
                               </span>
                            </td>
                            <td className="px-6 py-3">
                               <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                                  pon.status === 'Normal' ? 'bg-green-900/30 text-green-400 border border-green-800' :
                                  pon.status === 'Critical' ? 'bg-red-900/30 text-red-400 border border-red-800' :
                                  'bg-orange-900/30 text-orange-400 border border-orange-800'
                               }`}>
                                  {pon.status}
                               </span>
                            </td>
                         </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>

          {/* BGP Sessions */}
          <div className="glass-card rounded-xl overflow-hidden">
             <div className="p-4 border-b border-slate-700/50">
                <h3 className="font-semibold text-slate-200 flex items-center gap-2">
                   <Router size={18} className="text-green-400"/> Sessões BGP (Peering/Transit)
                </h3>
             </div>
             <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-400">
                   <thead className="bg-slate-900/50 text-xs uppercase font-medium text-slate-500">
                      <tr>
                         <th className="px-4 py-3">Neighbor (ASN)</th>
                         <th className="px-4 py-3">Status</th>
                         <th className="px-4 py-3 text-right">Prefixos (Rx/Tx)</th>
                         <th className="px-4 py-3">Uptime</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-800/50">
                      {MOCK_BGP_SESSIONS.map((bgp) => (
                         <tr key={bgp.id} className="hover:bg-slate-800/30 transition-colors">
                            <td className="px-4 py-3">
                               <div className="text-slate-200 font-bold text-xs">{bgp.asnName}</div>
                               <div className="text-[10px] text-cyan-400 font-mono">AS{bgp.asn}</div>
                            </td>
                            <td className="px-4 py-3">
                               <span className={`flex items-center gap-1.5 text-xs font-bold ${
                                  bgp.status === 'Established' ? 'text-green-400' : 'text-red-400'
                               }`}>
                                  <div className={`w-1.5 h-1.5 rounded-full ${bgp.status === 'Established' ? 'bg-green-500' : 'bg-red-500 animate-pulse'}`}></div>
                                  {bgp.status}
                               </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                               <div className="text-white font-mono text-xs">⬇ {bgp.prefixesReceived.toLocaleString()}</div>
                               <div className="text-slate-500 font-mono text-[10px]">⬆ {bgp.prefixesSent}</div>
                            </td>
                            <td className="px-4 py-3 text-xs font-mono text-slate-400">
                               {bgp.uptime}
                            </td>
                         </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
      </div>

      {/* Incident Events Table */}
      <div className="glass-card rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-700/50 flex justify-between items-center">
          <h3 className="font-semibold text-slate-200">Incidentes Recentes</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-900/50 text-xs uppercase font-medium text-slate-500">
              <tr>
                <th className="px-6 py-3">Hora</th>
                <th className="px-6 py-3">Severidade</th>
                <th className="px-6 py-3">Host</th>
                <th className="px-6 py-3">Problema</th>
                <th className="px-6 py-3">Análise IA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {MOCK_EVENTS.map((event) => (
                <React.Fragment key={event.id}>
                  <tr className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap font-mono text-xs">{event.timestamp}</td>
                    <td className="px-6 py-4">
                      <StatusBadge severity={event.severity} />
                    </td>
                    <td className="px-6 py-4 text-cyan-400 font-medium">{event.hostName}</td>
                    <td className="px-6 py-4 text-slate-300">{event.description}</td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => handleAnalyzeIncident(event.id, event.description)}
                        disabled={analyzingIncidentId === event.id}
                        className="flex items-center gap-2 text-xs bg-indigo-500/10 text-indigo-300 px-3 py-1.5 rounded-full border border-indigo-500/30 hover:bg-indigo-500/20 transition-all disabled:opacity-50"
                      >
                        <BrainCircuit size={14} />
                        {analyzingIncidentId === event.id ? 'Processando...' : 'Analisar'}
                      </button>
                    </td>
                  </tr>
                  {/* AI Analysis Result Row */}
                  {incidentAnalysisResult?.id === event.id && (
                    <tr className="bg-indigo-950/20 animate-in fade-in slide-in-from-top-2 duration-300">
                      <td colSpan={5} className="px-6 py-4">
                         <div className="bg-slate-900/80 border border-indigo-500/30 rounded-lg p-4 relative overflow-hidden shadow-inner">
                            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="flex items-center gap-2 text-indigo-300 font-bold text-sm uppercase tracking-wider">
                                  <BrainCircuit size={16}/> Diagnóstico Inteligente
                                </h4>
                                <button 
                                  onClick={() => setIncidentAnalysisResult(null)}
                                  className="text-slate-500 hover:text-white"
                                >
                                  <X size={16} />
                                </button>
                            </div>
                            <p className="text-slate-300 whitespace-pre-wrap text-sm leading-relaxed font-light">
                              {incidentAnalysisResult.text}
                            </p>
                            <div className="mt-4 flex gap-3">
                               <button className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-medium transition-colors">
                                 Criar Ticket Jira
                               </button>
                               <button className="px-3 py-1.5 border border-slate-600 text-slate-300 hover:bg-slate-800 rounded text-xs font-medium transition-colors">
                                 Marcar como Resolvido
                               </button>
                            </div>
                         </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
