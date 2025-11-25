
import React, { useState, useEffect } from 'react';
import { MOCK_DDOS, BGP_STATS, MOCK_ATTACKED_PORTS, MOCK_INTERNAL_THREATS } from '../constants';
import { DDoSEvent, AttackedPort, InternalThreat } from '../types';
import { enrichAttackerData, analyzeInternalThreat } from '../services/geminiService';
import { ShieldAlert, Terminal, Globe, Crosshair, ShieldCheck, Activity, BrainCircuit, Play, AlertTriangle, Lock, Search, RefreshCw, Network, ArrowUpCircle, ArrowDownCircle, Router, Target, UserX, AlertOctagon, Mail, Ban, ChevronDown } from 'lucide-react';
import ConfigurableChart from '../components/ConfigurableChart';

// Simulated console logs
interface LogEntry {
  ts: string;
  msg: string;
  type: 'info' | 'warn' | 'error' | 'success';
}

const WarRoom: React.FC = () => {
  const [activeThreats, setActiveThreats] = useState<DDoSEvent[]>(MOCK_DDOS);
  const [selectedThreat, setSelectedThreat] = useState<DDoSEvent | null>(MOCK_DDOS[0] || null);
  const [attackerIntel, setAttackerIntel] = useState<string | null>(null);
  const [isLoadingIntel, setIsLoadingIntel] = useState(false);
  
  // Internal Threats State
  const [internalThreats, setInternalThreats] = useState<InternalThreat[]>(MOCK_INTERNAL_THREATS);
  const [analyzingInternal, setAnalyzingInternal] = useState<string | null>(null);

  const [consoleLogs, setConsoleLogs] = useState<LogEntry[]>([
    { ts: new Date().toLocaleTimeString(), msg: 'WAR ROOM SYSTEM INITIALIZED', type: 'info' },
    { ts: new Date().toLocaleTimeString(), msg: 'CONNECTED TO BGP EDGE ROUTERS (BR-SP-CORE-01)', type: 'info' },
    { ts: new Date().toLocaleTimeString(), msg: 'MONITORING NETFLOW STREAMS...', type: 'info' },
  ]);

  const addLog = (msg: string, type: 'info' | 'warn' | 'error' | 'success' = 'info') => {
    setConsoleLogs(prev => [{ ts: new Date().toLocaleTimeString(), msg, type }, ...prev].slice(0, 50));
  };

  // Auto-select first threat if available
  useEffect(() => {
    if (!selectedThreat && activeThreats.length > 0) {
      setSelectedThreat(activeThreats[0]);
    }
  }, [activeThreats]);

  // Fetch Intel when threat is selected
  const handleSelectThreat = (threat: DDoSEvent) => {
    setSelectedThreat(threat);
    setAttackerIntel(null); // Clear previous intel
  };

  const runIntel = async () => {
    if (!selectedThreat) return;
    setIsLoadingIntel(true);
    addLog(`INITIATING OSINT SCAN ON TARGET VECTOR...`, 'warn');
    
    // Simulate finding a source IP based on attack type for demo purposes
    // In a real app, DDoSEvent would have source_ips list
    const mockAttackerIp = "185.220.101.45"; 
    
    addLog(`TRACING SOURCE IP: ${mockAttackerIp}`, 'info');
    
    const intel = await enrichAttackerData(mockAttackerIp);
    setAttackerIntel(intel);
    setIsLoadingIntel(false);
    addLog(`INTEL RECEIVED FOR ${mockAttackerIp}`, 'success');
  };

  const executeMitigation = (strategy: string) => {
    if (!selectedThreat) return;
    addLog(`EXECUTING MITIGATION: ${strategy}`, 'warn');
    addLog(`INJECTING BGP ROUTE...`, 'info');
    
    setTimeout(() => {
      addLog(`BGP UPDATE PROPAGATED. ASN15169 CONFIRMED.`, 'success');
      setActiveThreats(prev => prev.map(t => 
        t.id === selectedThreat.id ? { ...t, status: 'mitigating', mitigation_strategy: strategy } : t
      ));
      // Update selected threat to reflect change
      setSelectedThreat(prev => prev ? { ...prev, status: 'mitigating', mitigation_strategy: strategy } : null);
    }, 1500);
  };

  const handleBlockPort = (port: AttackedPort) => {
      addLog(`GENERATING ACL FOR PORT ${port.port}/${port.proto}...`, 'warn');
      setTimeout(() => {
          addLog(`ACL APPLIED ON EDGE: DENY ${port.proto} ANY ANY EQ ${port.port}`, 'success');
      }, 1000);
  };

  // Internal Threat Handlers
  const handleAnalyzeInternal = async (threat: InternalThreat) => {
    setAnalyzingInternal(threat.id);
    const analysis = await analyzeInternalThreat(threat.ip, threat.pattern, threat.pps_out);
    setInternalThreats(prev => prev.map(t => 
      t.id === threat.id ? { ...t, analysis_result: analysis } : t
    ));
    setAnalyzingInternal(null);
    addLog(`INTERNAL ANALYSIS COMPLETE FOR ${threat.ip}`, 'success');
  };

  const handleMitigateInternal = (threatId: string, action: string) => {
    addLog(`EXECUTING INTERNAL MITIGATION ON ${threatId}: ${action}`, 'warn');
    setTimeout(() => {
       setInternalThreats(prev => prev.map(t => 
        t.id === threatId ? { ...t, status: action.includes('Walled') ? 'walled_garden' : 'mitigated' } : t
      ));
      addLog(`ACTION APPLIED: ${action}`, 'success');
    }, 1000);
  };

  return (
    <div className="h-[calc(100vh-64px)] bg-slate-950 text-slate-200 overflow-hidden flex flex-col md:flex-row">
      
      {/* Left Sidebar: Threat List */}
      <div className="w-full md:w-80 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-4 border-b border-slate-800 bg-red-950/20">
          <h2 className="text-red-500 font-bold flex items-center gap-2 uppercase tracking-wider">
            <ShieldAlert className="animate-pulse" size={20} /> Ameaças Ativas
          </h2>
          <p className="text-xs text-red-300 mt-1">{activeThreats.filter(t => t.status !== 'mitigated').length} incidentes requerem atenção</p>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {activeThreats.map(threat => (
            <div 
              key={threat.id}
              onClick={() => handleSelectThreat(threat)}
              className={`p-3 rounded-lg border cursor-pointer transition-all ${
                selectedThreat?.id === threat.id 
                  ? 'bg-slate-800 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.2)]' 
                  : 'bg-slate-900 border-slate-700 hover:border-slate-500'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className="font-bold text-sm text-slate-200">{threat.type}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-bold ${
                  threat.status === 'mitigating' ? 'bg-blue-900 text-blue-300' : 'bg-red-600 text-white'
                }`}>
                  {threat.status}
                </span>
              </div>
              <div className="text-xs text-slate-400 font-mono mb-1">Target: {threat.target_ip}</div>
              <div className="flex justify-between text-xs">
                <span className="text-red-400 font-bold">{threat.mbps} Mbps</span>
                <span className="text-orange-400">{threat.pps} PPS</span>
              </div>
            </div>
          ))}
          {activeThreats.length === 0 && (
             <div className="p-8 text-center text-slate-600">
               <ShieldCheck size={48} className="mx-auto mb-2 opacity-20" />
               <p>Nenhuma ameaça ativa detectada.</p>
             </div>
          )}
        </div>
      </div>

      {/* Center Panel: Tactical View */}
      <div className="flex-1 flex flex-col bg-slate-950 relative overflow-hidden">
        {/* CRT Scanline Effect */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_4px,3px_100%]"></div>
        
        {/* Uplink Monitor Panel (Top) */}
        <div className="bg-slate-900/80 border-b border-slate-800 p-4 z-20 flex flex-col md:flex-row gap-6 md:items-center justify-between">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded bg-slate-800 border border-slate-700 flex items-center justify-center">
                 <Router size={24} className="text-cyan-400"/>
              </div>
              <div>
                 <h3 className="text-slate-100 font-bold text-sm flex items-center gap-2">
                    UPLINK PRINCIPAL (Link 01)
                    <span className="bg-green-500/20 text-green-400 text-[10px] px-1.5 py-0.5 rounded border border-green-500/30 font-mono">BGP ESTABELECIDO</span>
                 </h3>
                 <div className="flex items-center gap-4 text-xs text-slate-400 mt-1 font-mono">
                    <span className="flex items-center gap-1"><Activity size={10}/> Uptime: {BGP_STATS.uptime}</span>
                    <span className="flex items-center gap-1"><Network size={10}/> Rotas v4: {BGP_STATS.routes_v4.toLocaleString()}</span>
                 </div>
              </div>
           </div>
           
           <div className="flex gap-4">
               <div className="bg-slate-800/50 px-4 py-2 rounded border border-slate-700/50">
                  <div className="text-[10px] text-slate-500 uppercase font-bold flex items-center gap-1">
                     <ArrowDownCircle size={10} className="text-cyan-500"/> Download
                  </div>
                  <div className="text-lg font-mono text-white">492.5 <span className="text-xs text-slate-400">Gbps</span></div>
               </div>
               <div className="bg-slate-800/50 px-4 py-2 rounded border border-slate-700/50">
                   <div className="text-[10px] text-slate-500 uppercase font-bold flex items-center gap-1">
                     <ArrowUpCircle size={10} className="text-purple-500"/> Upload
                  </div>
                   <div className="text-lg font-mono text-white">125.2 <span className="text-xs text-slate-400">Gbps</span></div>
               </div>
           </div>
        </div>

        {selectedThreat ? (
          <>
            {/* Header HUD (Incident Specific) */}
            <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-end bg-slate-900/30 backdrop-blur-sm z-20">
              <div>
                <h1 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-2">
                   <Crosshair className="text-red-500" /> Alvo Sob Ataque: {selectedThreat.target_ip}
                </h1>
              </div>
              <div className="text-right">
                <div className="text-3xl font-black text-red-500 tabular-nums tracking-tighter shadow-red-500/20 drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]">
                  {selectedThreat.mbps} <span className="text-sm text-red-700">Mbps</span>
                </div>
              </div>
            </div>

            {/* Main Content Grid */}
            <div className="flex-1 p-6 grid grid-cols-1 xl:grid-cols-2 gap-6 overflow-y-auto z-20 custom-scrollbar">
              
              {/* Left Column: Configurable Charts & Vectors */}
              <div className="space-y-6">
                 {/* Chart 1: Default Attack Volume (Editable) */}
                 <div className="h-64 rounded-lg relative">
                    <div className="absolute top-2 right-12 z-10 flex items-center gap-2 text-[10px] text-green-400 animate-pulse bg-black/50 px-2 rounded">
                      <Activity size={12} /> LIVE
                    </div>
                    <ConfigurableChart 
                       initialConfig={{ 
                         hostId: 'h1', 
                         metricId: 'ifInOctets', 
                         title: 'Volume de Ataque (Estimado)', 
                         color: '#ef4444',
                         type: 'area',
                         curveType: 'step',
                         strokeWidth: 2,
                         showGrid: true,
                         fillOpacity: 0.8,
                         thresholdCritical: 800
                       }}
                       className="h-full"
                    />
                 </div>
                 
                 {/* Port Attack Vector Panel */}
                 <div className="bg-slate-900/50 border border-red-900/20 rounded-lg overflow-hidden">
                    <div className="p-3 border-b border-slate-800 bg-red-950/10 flex justify-between items-center">
                       <h3 className="text-red-400 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                          <Target size={14}/> Vetores de Ataque (Portas)
                       </h3>
                    </div>
                    <div className="p-3 space-y-2">
                        {MOCK_ATTACKED_PORTS.map((port) => (
                           <div key={port.id} className="flex items-center justify-between p-2 bg-slate-950/50 border border-slate-800 rounded hover:border-red-900/50 transition-colors">
                              <div className="flex items-center gap-3">
                                 <div className={`text-xs font-mono px-2 py-1 rounded font-bold ${port.risk === 'critical' ? 'bg-red-600 text-white' : 'bg-orange-600 text-white'}`}>
                                    {port.port}/{port.proto}
                                 </div>
                                 <div>
                                    <div className="text-sm font-medium text-slate-200">{port.service}</div>
                                    <div className="text-[10px] text-slate-500">{port.mbps} Mbps / {(port.pps / 1000).toFixed(0)}k pps</div>
                                 </div>
                              </div>
                              <button 
                                 onClick={() => handleBlockPort(port)}
                                 className="text-[10px] bg-slate-800 hover:bg-red-900/30 text-red-400 border border-slate-700 hover:border-red-800 px-3 py-1.5 rounded transition-all flex items-center gap-1"
                              >
                                 <Lock size={10} /> Mitigar Porta
                              </button>
                           </div>
                        ))}
                    </div>
                 </div>

                 {/* Console / Logs */}
                 <div className="h-48 bg-black border border-slate-700 rounded-lg p-4 font-mono text-xs overflow-y-auto shadow-inner custom-scrollbar">
                    <div className="sticky top-0 bg-black/90 pb-2 border-b border-slate-800 mb-2 flex justify-between items-center text-slate-500 uppercase font-bold">
                       <span><Terminal size={12} className="inline mr-1"/> System Log</span>
                       <span>GuardianOS v2.4</span>
                    </div>
                    {consoleLogs.map((log, i) => (
                      <div key={i} className="mb-1">
                        <span className="text-slate-600 mr-2">[{log.ts}]</span>
                        <span className={`
                          ${log.type === 'error' ? 'text-red-500' : ''}
                          ${log.type === 'warn' ? 'text-yellow-400' : ''}
                          ${log.type === 'success' ? 'text-green-400' : ''}
                          ${log.type === 'info' ? 'text-cyan-300' : ''}
                        `}>
                          {log.msg}
                        </span>
                      </div>
                    ))}
                 </div>
              </div>

              {/* Right Column: Intel & Action */}
              <div className="space-y-6">
                
                {/* Intel Card */}
                <div className="bg-slate-900/80 border border-slate-700 rounded-lg p-5">
                   <div className="flex justify-between items-start mb-4">
                      <h3 className="text-cyan-400 font-bold flex items-center gap-2 uppercase tracking-wide">
                        <BrainCircuit size={18} /> Inteligência Tática
                      </h3>
                      {!attackerIntel && (
                        <button 
                          onClick={runIntel}
                          disabled={isLoadingIntel}
                          className="text-xs bg-cyan-900/30 text-cyan-300 border border-cyan-800 px-3 py-1.5 rounded hover:bg-cyan-800/50 transition-colors flex items-center gap-2"
                        >
                          {isLoadingIntel ? <RefreshCw className="animate-spin" size={12}/> : <Search size={12}/>}
                          Investigar Origem
                        </button>
                      )}
                   </div>
                   
                   <div className="min-h-[120px] text-sm text-slate-300 leading-relaxed whitespace-pre-wrap font-light">
                      {isLoadingIntel ? (
                        <div className="flex flex-col items-center justify-center h-full gap-2 text-slate-500 py-8">
                          <Globe className="animate-pulse text-cyan-500" size={32} />
                          <span>Rastreando ASN e Geolocalização...</span>
                        </div>
                      ) : attackerIntel ? (
                         <div className="animate-in fade-in duration-500">
                           {attackerIntel}
                         </div>
                      ) : (
                        <div className="text-slate-500 italic border-l-2 border-slate-700 pl-3">
                          Aguardando solicitação de inteligência para enriquecimento de dados do atacante (OSINT).
                        </div>
                      )}
                   </div>
                </div>

                {/* Mitigation Controls */}
                <div className="bg-red-950/10 border border-red-900/30 rounded-lg p-5">
                   <h3 className="text-red-400 font-bold flex items-center gap-2 uppercase tracking-wide mb-4">
                     <Lock size={18} /> Contramedidas (Externas)
                   </h3>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <button 
                        onClick={() => executeMitigation('BGP FlowSpec Rate-Limit')}
                        disabled={selectedThreat.status === 'mitigating'}
                        className="p-3 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded text-left group transition-all disabled:opacity-50"
                      >
                         <div className="text-cyan-300 font-bold text-sm group-hover:text-white">FlowSpec Rate-Limit</div>
                         <div className="text-[10px] text-slate-500 mt-1">Limitar tráfego sujo mantendo serviço.</div>
                      </button>

                      <button 
                        onClick={() => executeMitigation('ACL Borda (Block Port)')}
                         disabled={selectedThreat.status === 'mitigating'}
                        className="p-3 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded text-left group transition-all disabled:opacity-50"
                      >
                         <div className="text-yellow-400 font-bold text-sm group-hover:text-white">ACL Bloqueio de Porta</div>
                         <div className="text-[10px] text-slate-500 mt-1">Bloquear porta UDP/TCP específica na borda.</div>
                      </button>

                      <button 
                         onClick={() => executeMitigation('BGP Remotely Triggered Blackhole')}
                         disabled={selectedThreat.status === 'mitigating'}
                         className="col-span-1 md:col-span-2 p-4 bg-red-900/20 hover:bg-red-900/40 border border-red-800/50 rounded text-center group transition-all disabled:opacity-50"
                      >
                         <div className="text-red-500 font-black text-lg group-hover:text-red-400 flex items-center justify-center gap-2">
                            <ShieldAlert size={24} /> BLACKHOLE TOTAL
                         </div>
                         <div className="text-xs text-red-300/60 mt-1">Descartar todo o tráfego para o IP alvo (Indisponibilidade total).</div>
                      </button>
                   </div>
                </div>
                
                 {/* Internal Threats (CGNAT) */}
                 <div className="bg-orange-950/10 border border-orange-900/30 rounded-lg p-5">
                    <h3 className="text-orange-400 font-bold flex items-center gap-2 uppercase tracking-wide mb-4">
                      <AlertOctagon size={18} /> Ameaças Internas (CGNAT / Botnets)
                    </h3>
                    
                    <div className="space-y-3">
                       {internalThreats.map(threat => (
                          <div key={threat.id} className="bg-slate-900 border border-slate-800 rounded-lg p-3">
                             <div className="flex justify-between items-start mb-2">
                                <div>
                                   <div className="font-mono text-sm text-cyan-300 font-bold flex items-center gap-2">
                                      {threat.ip} 
                                      <span className="text-[10px] text-slate-500 font-sans px-1 bg-slate-800 rounded">Risk: {threat.risk_score}</span>
                                   </div>
                                   <div className="text-xs text-slate-400">{threat.customer}</div>
                                   <div className="text-xs text-orange-400 mt-1 font-bold">{threat.pattern}</div>
                                </div>
                                <div className="text-right">
                                   <div className="text-white font-mono text-sm">{threat.pps_out} pps</div>
                                   <div className={`text-[10px] uppercase font-bold mt-1 px-1 rounded ${threat.status === 'mitigated' || threat.status === 'walled_garden' ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>
                                      {threat.status.replace('_', ' ')}
                                   </div>
                                </div>
                             </div>
                             
                             {/* Analysis Result */}
                             {threat.analysis_result && (
                                <div className="bg-slate-800/50 p-2 rounded text-[10px] text-slate-300 mb-2 border-l-2 border-purple-500">
                                   <strong className="text-purple-400">Next AI:</strong> {threat.analysis_result}
                                </div>
                             )}

                             {/* Actions Toolbar */}
                             <div className="flex gap-2 mt-3 pt-2 border-t border-slate-800">
                                <button 
                                   onClick={() => handleAnalyzeInternal(threat)}
                                   disabled={!!analyzingInternal}
                                   className="flex-1 bg-purple-900/20 hover:bg-purple-900/40 text-purple-300 border border-purple-800/50 rounded text-xs py-1.5 flex items-center justify-center gap-1 transition-colors disabled:opacity-50"
                                >
                                   {analyzingInternal === threat.id ? <RefreshCw size={10} className="animate-spin"/> : <BrainCircuit size={12}/>} 
                                   Analisar
                                </button>
                                
                                <div className="relative group">
                                   <button className="bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded text-xs py-1.5 px-3 flex items-center gap-1">
                                      Contramedidas <ChevronDown size={10}/>
                                   </button>
                                   {/* Dropdown Menu */}
                                   <div className="absolute right-0 bottom-full mb-1 w-48 bg-slate-900 border border-slate-700 rounded shadow-xl hidden group-hover:block z-50">
                                      <button onClick={() => handleMitigateInternal(threat.id, 'Walled Garden (Vírus)')} className="w-full text-left px-3 py-2 text-xs text-orange-300 hover:bg-slate-800 flex items-center gap-2">
                                         <Ban size={12}/> Walled Garden
                                      </button>
                                      <button onClick={() => handleMitigateInternal(threat.id, 'Bloquear PPPoE')} className="w-full text-left px-3 py-2 text-xs text-red-400 hover:bg-slate-800 flex items-center gap-2">
                                         <UserX size={12}/> Bloquear PPPoE
                                      </button>
                                      <button onClick={() => handleMitigateInternal(threat.id, 'Block Porta 25 (SMTP)')} className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 flex items-center gap-2">
                                         <Mail size={12}/> Block SMTP
                                      </button>
                                   </div>
                                </div>
                             </div>
                          </div>
                       ))}
                    </div>
                 </div>

              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-600 z-20">
            <div className="text-center">
              <Crosshair size={64} className="mx-auto mb-4 opacity-20" />
              <p className="text-xl font-light">Selecione uma ameaça para iniciar operações.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WarRoom;