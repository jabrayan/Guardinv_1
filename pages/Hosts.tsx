

import React, { useState } from 'react';
import { MOCK_HOSTS, MOCK_TEMPLATES } from '../constants';
import { Host, HostStatus, MaintenanceWindow, HostInterface } from '../types';
import StatusBadge from '../components/StatusBadge';
import { analyzeHostHealth, HostMetricsSnapshot } from '../services/geminiService';
import { Search, Plus, Filter, Monitor, Edit2, ShieldAlert, CalendarClock, BrainCircuit, X, Save, RefreshCw, Server, Activity, CheckCircle, AlertCircle, Trash2, Cpu, Thermometer, AlertTriangle, Zap, ChevronDown, Database, Lock, Tag, Box, List, Terminal, Globe, Wifi } from 'lucide-react';

const Hosts: React.FC = () => {
  const [hosts, setHosts] = useState<Host[]>(MOCK_HOSTS);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals State
  const [editingHost, setEditingHost] = useState<Host | null>(null);
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
  const [maintenanceForm, setMaintenanceForm] = useState<Partial<MaintenanceWindow>>({});
  const [maintenanceHostId, setMaintenanceHostId] = useState<string | null>(null);
  
  // Tabs for Edit Modal
  const [activeTab, setActiveTab] = useState<'host'|'ipmi'|'tags'|'macros'|'inventory'|'encryption'>('host');

  // Status Dropdown State
  const [openStatusMenuId, setOpenStatusMenuId] = useState<string | null>(null);

  // AI Analysis State
  const [aiAnalysisResult, setAiAnalysisResult] = useState<{id: string, text: string, metrics: HostMetricsSnapshot} | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Connection Test State
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle');

  const filteredHosts = hosts.filter(host => 
    host.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    host.ip.includes(searchTerm) ||
    host.group.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- Handlers ---

  const handleAddClick = () => {
    setTestStatus('idle');
    setActiveTab('host');
    setEditingHost({
        id: '', // Empty ID marks it as NEW
        name: '',
        visibleName: '',
        ip: '',
        group: 'Geral',
        groups: ['Geral'],
        status: HostStatus.UP,
        enabled: true,
        os: 'Linux',
        uptime: '0d',
        description: '',
        proxy: 'Servidor',
        interfaces: [
            { id: `if-${Date.now()}`, type: 'SNMP', ip: '127.0.0.1', dns: '', port: '161', isDefault: true, useIp: true }
        ],
        snmpProfile: { version: 'v2c', community: 'public', port: 161, templateId: '' }
    });
  };

  const handleEditClick = (host: Host) => {
    setTestStatus('idle');
    setActiveTab('host');
    setEditingHost({ ...host });
  };

  const handleDeleteHost = (id: string) => {
      if(confirm("Tem certeza que deseja remover este host? O histórico será arquivado.")) {
          setHosts(prev => prev.filter(h => h.id !== id));
      }
  };

  const handleSaveHost = () => {
    if (editingHost) {
      if (!editingHost.name) {
          alert("Nome do host é obrigatório.");
          return;
      }
      
      // Sync Primary IP from default interface
      const defaultInterface = editingHost.interfaces.find(i => i.isDefault) || editingHost.interfaces[0];
      const finalHost = {
          ...editingHost,
          ip: defaultInterface ? defaultInterface.ip : editingHost.ip
      };

      if (editingHost.id) {
          // Update Existing
          setHosts(prev => prev.map(h => h.id === editingHost.id ? finalHost : h));
      } else {
          // Create New
          const newHost = { 
              ...finalHost, 
              id: `h-${Date.now()}`,
              uptime: '0d 0h' 
          };
          setHosts(prev => [...prev, newHost]);
      }
      setEditingHost(null);
    }
  };

  // Interface Management Handlers
  const addInterface = () => {
      if (!editingHost) return;
      setEditingHost(prev => prev ? {
          ...prev,
          interfaces: [
              ...prev.interfaces,
              { 
                  id: `if-${Date.now()}`, 
                  type: 'SNMP', 
                  ip: '', 
                  dns: '', 
                  port: '161', 
                  isDefault: prev.interfaces.length === 0, 
                  useIp: true 
              }
          ]
      } : null);
  };

  const removeInterface = (id: string) => {
      if (!editingHost) return;
      setEditingHost(prev => prev ? {
          ...prev,
          interfaces: prev.interfaces.filter(i => i.id !== id)
      } : null);
  };

  const updateInterface = (id: string, field: keyof HostInterface, value: any) => {
      if (!editingHost) return;
      setEditingHost(prev => {
          if (!prev) return null;
          let newInterfaces = prev.interfaces.map(i => i.id === id ? { ...i, [field]: value } : i);
          
          // Handle Default Radio logic
          if (field === 'isDefault' && value === true) {
             newInterfaces = newInterfaces.map(i => ({
                 ...i,
                 isDefault: i.id === id
             }));
          }
          return { ...prev, interfaces: newInterfaces };
      });
  };

  const handleTestConnection = () => {
      setTestStatus('testing');
      setTimeout(() => {
          // Simulation: 80% chance of success
          const success = Math.random() > 0.2;
          setTestStatus(success ? 'success' : 'failed');
      }, 1500);
  };

  const handleMaintenanceClick = (hostId: string) => {
    setMaintenanceHostId(hostId);
    const host = hosts.find(h => h.id === hostId);
    if (host?.maintenance) {
        setMaintenanceForm(host.maintenance);
    } else {
        // Default future window
        const now = new Date();
        const future = new Date(now.getTime() + 2 * 60 * 60 * 1000); // +2 hours
        setMaintenanceForm({
            active: true,
            startTime: now.toISOString().slice(0, 16),
            endTime: future.toISOString().slice(0, 16),
            description: '',
            user: 'Admin'
        });
    }
    setIsMaintenanceModalOpen(true);
  };

  const handleSaveMaintenance = () => {
      if (maintenanceHostId && maintenanceForm.startTime && maintenanceForm.endTime) {
          setHosts(prev => prev.map(h => 
              h.id === maintenanceHostId 
              ? { ...h, status: HostStatus.MAINTENANCE, maintenance: maintenanceForm as MaintenanceWindow } 
              : h
          ));
          setIsMaintenanceModalOpen(false);
          setMaintenanceHostId(null);
      }
  };

  const handleStatusChange = (hostId: string, newStatus: HostStatus) => {
    setHosts(prev => prev.map(h => h.id === hostId ? { ...h, status: newStatus } : h));
    setOpenStatusMenuId(null);
  };

  const handleAnalyzeHost = async (host: Host) => {
      setAiAnalysisResult(null);
      setIsAnalyzing(true);
      
      const snapshotMetrics: HostMetricsSnapshot = {
          cpu: Math.floor(Math.random() * 95),
          memory: Math.floor(Math.random() * 90),
          temp: Math.floor(Math.random() * 50) + 30, // 30-80 C
          errors: host.status === 'WARNING' || host.status === 'DOWN' ? Math.floor(Math.random() * 100) : 0
      };

      const result = await analyzeHostHealth(host, snapshotMetrics);
      setAiAnalysisResult({ 
          id: host.id, 
          text: result,
          metrics: snapshotMetrics
      });
      setIsAnalyzing(false);
  };

  const RenderHealthBar = ({ label, value, color }: { label: string, value: number, color: string }) => (
      <div className="flex flex-col w-24">
          <div className="flex justify-between text-[10px] text-slate-500 mb-0.5">
              <span>{label}</span>
              <span>{value}%</span>
          </div>
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div 
                  className={`h-full rounded-full ${color}`} 
                  style={{ width: `${value}%` }}
              ></div>
          </div>
      </div>
  );

  return (
    <div className="p-6 space-y-6 max-w-[1920px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-2xl font-bold text-white flex items-center gap-2">
             <Monitor className="text-blue-500" /> Inventário de Hosts
           </h1>
           <p className="text-gray-400 text-sm mt-1">Gerencie agentes, SNMP e janelas de manutenção.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={handleAddClick}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-colors shadow-lg shadow-blue-900/20"
          >
            <Plus size={16} /> Adicionar Host
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-card p-4 rounded-lg flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={18} />
          <input 
            type="text" 
            placeholder="Buscar hosts por nome, IP ou grupo..." 
            className="w-full bg-slate-900 border border-slate-700 text-gray-200 pl-10 pr-4 py-2 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="px-4 py-2 bg-slate-800 text-gray-300 rounded hover:bg-slate-700 flex items-center gap-2 text-sm border border-slate-700">
          <Filter size={16} /> Filtrar
        </button>
      </div>

      {/* Main Table */}
      <div className="glass-card rounded-lg overflow-hidden border border-slate-700 min-h-[400px]">
        <div className="overflow-x-auto overflow-y-visible">
          <table className="w-full text-left text-sm text-gray-400">
            <thead className="bg-slate-900/80 text-xs uppercase font-medium text-slate-500 sticky top-0">
              <tr>
                <th className="px-6 py-3">Host / IP</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Saúde (Simulada)</th>
                <th className="px-6 py-3">Template / OS</th>
                <th className="px-6 py-3">Grupo</th>
                <th className="px-6 py-3">Uptime</th>
                <th className="px-6 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredHosts.map((host) => {
                  const cpuLoad = Math.floor(Math.random() * 80) + 10;
                  const memLoad = Math.floor(Math.random() * 60) + 20;

                  return (
                    <React.Fragment key={host.id}>
                        <tr className="hover:bg-slate-800/30 transition-colors group">
                        <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg border ${host.status === 'UP' ? 'bg-slate-800 border-slate-700' : 'bg-red-900/10 border-red-900/30'}`}>
                                    <Server size={18} className={host.status === 'UP' ? 'text-slate-400' : 'text-red-400'} />
                                </div>
                                <div>
                                    <div className="font-bold text-slate-200">{host.name}</div>
                                    <div className="font-mono text-xs text-cyan-400">{host.ip}</div>
                                    {host.maintenance?.active && (
                                        <div className="text-[10px] text-blue-400 flex items-center gap-1 mt-1">
                                            <CalendarClock size={10} /> Manutenção
                                        </div>
                                    )}
                                </div>
                            </div>
                        </td>
                        <td className="px-6 py-4">
                            <div className="relative">
                                <button 
                                    onClick={() => setOpenStatusMenuId(openStatusMenuId === host.id ? null : host.id)}
                                    className="flex items-center gap-1 hover:bg-slate-800 rounded pr-1.5 py-0.5 transition-colors focus:outline-none"
                                >
                                    <StatusBadge status={host.status} />
                                    <ChevronDown size={14} className="text-slate-500" />
                                </button>

                                {openStatusMenuId === host.id && (
                                    <>
                                        <div 
                                            className="fixed inset-0 z-40 cursor-default" 
                                            onClick={() => setOpenStatusMenuId(null)}
                                        ></div>
                                        <div className="absolute top-full left-0 mt-1 z-50 bg-slate-900 border border-slate-700 rounded-lg shadow-xl w-48 overflow-hidden animate-in fade-in zoom-in-95 duration-100 flex flex-col">
                                            <button onClick={() => handleStatusChange(host.id, HostStatus.UP)} className="w-full text-left px-3 py-2.5 text-xs font-bold text-green-400 hover:bg-slate-800 flex items-center gap-2 border-b border-slate-800/50">
                                                <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]"></div> UP SNMP
                                            </button>
                                            <button onClick={() => handleStatusChange(host.id, HostStatus.DOWN)} className="w-full text-left px-3 py-2.5 text-xs font-bold text-red-400 hover:bg-slate-800 flex items-center gap-2 border-b border-slate-800/50">
                                                <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.5)]"></div> OFF SNMP
                                            </button>
                                            <button onClick={() => handleStatusChange(host.id, HostStatus.MAINTENANCE)} className="w-full text-left px-3 py-2.5 text-xs font-bold text-blue-400 hover:bg-slate-800 flex items-center gap-2 border-b border-slate-800/50">
                                                <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_5px_rgba(59,130,246,0.5)]"></div> MANUTENÇÃO
                                            </button>
                                            <button onClick={() => handleStatusChange(host.id, HostStatus.WARNING)} className="w-full text-left px-3 py-2.5 text-xs font-bold text-yellow-400 hover:bg-slate-800 flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-yellow-500 shadow-[0_0_5px_rgba(234,179,8,0.5)]"></div> PROBLEMA CRÍTICO
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </td>
                        <td className="px-6 py-4">
                            {/* Visual Metrics */}
                            <div className="flex gap-4">
                                <RenderHealthBar 
                                    label="CPU" 
                                    value={cpuLoad} 
                                    color={cpuLoad > 80 ? 'bg-red-500' : 'bg-blue-500'} 
                                />
                                <RenderHealthBar 
                                    label="MEM" 
                                    value={memLoad} 
                                    color={memLoad > 80 ? 'bg-yellow-500' : 'bg-purple-500'} 
                                />
                            </div>
                        </td>
                        <td className="px-6 py-4">
                            <div className="flex flex-col">
                                <span className="text-xs text-slate-300">{host.os}</span>
                                <span className="text-[10px] text-slate-500">
                                    {MOCK_TEMPLATES.find(t => t.id === host.snmpProfile?.templateId)?.name || 'Generic SNMP'}
                                </span>
                            </div>
                        </td>
                        <td className="px-6 py-4">
                            <span className="bg-slate-800 px-2 py-1 rounded text-xs border border-slate-700">
                                {host.group}
                            </span>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-slate-400">{host.uptime}</td>
                        <td className="px-6 py-4 text-right flex items-center justify-end gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                            <button 
                                onClick={() => handleAnalyzeHost(host)}
                                title="Análise IA Next"
                                className="p-1.5 hover:bg-purple-900/30 text-purple-400 rounded transition-colors"
                            >
                                <BrainCircuit size={16} />
                            </button>
                            <button 
                                onClick={() => handleMaintenanceClick(host.id)}
                                title="Agendar Manutenção"
                                className={`p-1.5 rounded transition-colors ${host.maintenance?.active ? 'text-blue-400 bg-blue-900/20' : 'text-slate-500 hover:text-blue-400 hover:bg-slate-800'}`}
                            >
                                <CalendarClock size={16} />
                            </button>
                            <button 
                                onClick={() => handleEditClick(host)}
                                title="Editar Host"
                                className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-800 rounded transition-colors"
                            >
                                <Edit2 size={16} />
                            </button>
                            <button 
                                onClick={() => handleDeleteHost(host.id)}
                                title="Remover"
                                className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-slate-800 rounded transition-colors"
                            >
                                <Trash2 size={16} />
                            </button>
                        </td>
                        </tr>
                        
                        {/* AI Analysis Result Row */}
                        {(aiAnalysisResult?.id === host.id || isAnalyzing && aiAnalysisResult === null && host.id === 'h1') && (
                             <tr className="bg-gradient-to-b from-purple-900/10 to-slate-900/10">
                                <td colSpan={7} className="px-0 py-0">
                                    {isAnalyzing && !aiAnalysisResult ? (
                                        <div className="flex items-center justify-center gap-2 text-purple-400 text-xs animate-pulse py-8">
                                            <RefreshCw size={18} className="animate-spin" /> Next AI coletando métricas e analisando hardware...
                                        </div>
                                    ) : (
                                        <div className="p-6 border-b border-purple-500/20 shadow-inner relative animate-in slide-in-from-top-4 duration-300">
                                            <button onClick={() => setAiAnalysisResult(null)} className="absolute top-4 right-4 text-slate-500 hover:text-white z-10"><X size={18}/></button>
                                            
                                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                                {/* Left: Text Analysis */}
                                                <div className="lg:col-span-2 space-y-3">
                                                    <h4 className="text-purple-400 text-sm font-bold uppercase flex items-center gap-2">
                                                        <BrainCircuit size={18}/> Diagnóstico de Hardware (Next AI)
                                                    </h4>
                                                    <div className="bg-slate-900/50 rounded-lg p-4 border border-purple-900/30 text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                                                        {aiAnalysisResult?.text}
                                                    </div>
                                                </div>

                                                {/* Right: Visual Metrics Snapshot */}
                                                <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                                                    <h4 className="text-xs font-bold text-slate-500 uppercase mb-4 flex items-center gap-2">
                                                        <Activity size={14} className="text-cyan-500" /> Snapshot de Telemetria
                                                    </h4>
                                                    
                                                    <div className="grid grid-cols-2 gap-4">
                                                        {/* CPU Radial */}
                                                        <div className="bg-slate-800/50 p-3 rounded flex flex-col items-center justify-center text-center">
                                                            <div className="relative w-16 h-16 mb-2 flex items-center justify-center">
                                                                <svg className="w-full h-full" viewBox="0 0 36 36">
                                                                    <path className="text-slate-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                                                    <path className={aiAnalysisResult?.metrics.cpu! > 80 ? 'text-red-500' : 'text-cyan-500'} strokeDasharray={`${aiAnalysisResult?.metrics.cpu}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                                                </svg>
                                                                <Cpu size={20} className="absolute text-slate-400" />
                                                            </div>
                                                            <div className="text-xs text-slate-400 font-bold uppercase">CPU Load</div>
                                                            <div className="text-lg font-mono text-white">{aiAnalysisResult?.metrics.cpu}%</div>
                                                        </div>

                                                        {/* Memory Radial */}
                                                        <div className="bg-slate-800/50 p-3 rounded flex flex-col items-center justify-center text-center">
                                                            <div className="relative w-16 h-16 mb-2 flex items-center justify-center">
                                                                <svg className="w-full h-full" viewBox="0 0 36 36">
                                                                    <path className="text-slate-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                                                    <path className={aiAnalysisResult?.metrics.memory! > 80 ? 'text-yellow-500' : 'text-purple-500'} strokeDasharray={`${aiAnalysisResult?.metrics.memory}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                                                </svg>
                                                                <Zap size={20} className="absolute text-slate-400" />
                                                            </div>
                                                            <div className="text-xs text-slate-400 font-bold uppercase">Memory</div>
                                                            <div className="text-lg font-mono text-white">{aiAnalysisResult?.metrics.memory}%</div>
                                                        </div>

                                                        {/* Temp Bar */}
                                                        <div className="col-span-2 bg-slate-800/50 p-3 rounded flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <div className={`p-1.5 rounded bg-slate-700 ${aiAnalysisResult?.metrics.temp! > 65 ? 'text-red-400' : 'text-green-400'}`}>
                                                                    <Thermometer size={16} />
                                                                </div>
                                                                <div className="text-xs">
                                                                    <div className="text-slate-400 font-bold uppercase">Temperatura</div>
                                                                    <div className="text-white font-mono text-sm">{aiAnalysisResult?.metrics.temp}°C</div>
                                                                </div>
                                                            </div>
                                                            <div className="w-24 h-2 bg-slate-700 rounded-full overflow-hidden">
                                                                <div 
                                                                    className={`h-full ${aiAnalysisResult?.metrics.temp! > 65 ? 'bg-red-500' : 'bg-green-500'}`} 
                                                                    style={{ width: `${Math.min(aiAnalysisResult?.metrics.temp! || 0, 100)}%` }}
                                                                ></div>
                                                            </div>
                                                        </div>

                                                        {/* Errors Status */}
                                                        <div className="col-span-2 bg-slate-800/50 p-3 rounded flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <div className={`p-1.5 rounded bg-slate-700 ${aiAnalysisResult?.metrics.errors! > 0 ? 'text-orange-400' : 'text-slate-400'}`}>
                                                                    <AlertTriangle size={16} />
                                                                </div>
                                                                <div className="text-xs">
                                                                    <div className="text-slate-400 font-bold uppercase">Erros de Interface</div>
                                                                    <div className="text-white font-mono text-sm">{aiAnalysisResult?.metrics.errors} pkts</div>
                                                                </div>
                                                            </div>
                                                            {aiAnalysisResult?.metrics.errors! > 0 ? (
                                                                <span className="text-[10px] bg-orange-900/50 text-orange-400 px-2 py-0.5 rounded border border-orange-800">Falha</span>
                                                            ) : (
                                                                <span className="text-[10px] bg-green-900/50 text-green-400 px-2 py-0.5 rounded border border-green-800">Normal</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </td>
                             </tr>
                        )}
                    </React.Fragment>
                  );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- ADD / EDIT HOST MODAL (ZABBIX STYLE) --- */}
      {editingHost && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-5xl h-[85vh] rounded-xl overflow-hidden shadow-2xl border border-slate-600 animate-in zoom-in-95 duration-200 flex flex-col">
                {/* Modal Header */}
                <div className="p-4 bg-slate-900 border-b border-slate-700 flex justify-between items-center flex-shrink-0">
                    <h3 className="text-white font-bold flex items-center gap-2">
                        {editingHost.id ? (
                            <><Edit2 size={18} className="text-blue-500"/> Configuração do host</>
                        ) : (
                            <><Plus size={18} className="text-green-500"/> Novo Host</>
                        )}
                    </h3>
                    <button onClick={() => setEditingHost(null)} className="text-slate-500 hover:text-white"><X size={20}/></button>
                </div>
                
                {/* Tabs */}
                <div className="bg-slate-900/50 border-b border-slate-700 px-4 flex gap-1 flex-shrink-0">
                    <button onClick={() => setActiveTab('host')} className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'host' ? 'text-white border-blue-500 bg-slate-800/50' : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-800/30'}`}>Host</button>
                    <button onClick={() => setActiveTab('ipmi')} className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'ipmi' ? 'text-white border-blue-500 bg-slate-800/50' : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-800/30'}`}>IPMI</button>
                    <button onClick={() => setActiveTab('tags')} className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'tags' ? 'text-white border-blue-500 bg-slate-800/50' : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-800/30'}`}>Etiquetas</button>
                    <button onClick={() => setActiveTab('macros')} className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'macros' ? 'text-white border-blue-500 bg-slate-800/50' : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-800/30'}`}>Macros</button>
                    <button onClick={() => setActiveTab('inventory')} className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'inventory' ? 'text-white border-blue-500 bg-slate-800/50' : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-800/30'}`}>Inventário</button>
                    <button onClick={() => setActiveTab('encryption')} className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'encryption' ? 'text-white border-blue-500 bg-slate-800/50' : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-800/30'}`}>Criptografia</button>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-6 bg-slate-950/50 custom-scrollbar">
                    {/* HOST TAB */}
                    {activeTab === 'host' && (
                        <div className="space-y-6 max-w-4xl mx-auto">
                            {/* Basic Info */}
                            <div className="grid grid-cols-[140px_1fr] gap-4 items-center">
                                <label className="text-sm font-medium text-slate-400 text-right">Nome do host *</label>
                                <input 
                                    type="text" 
                                    value={editingHost.name}
                                    onChange={e => setEditingHost({...editingHost, name: e.target.value})}
                                    className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-1.5 text-white focus:border-blue-500 outline-none text-sm"
                                    autoFocus
                                />

                                <label className="text-sm font-medium text-slate-400 text-right">Nome visível</label>
                                <input 
                                    type="text" 
                                    value={editingHost.visibleName}
                                    onChange={e => setEditingHost({...editingHost, visibleName: e.target.value})}
                                    className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-1.5 text-white focus:border-blue-500 outline-none text-sm"
                                />

                                <label className="text-sm font-medium text-slate-400 text-right">Grupos de hosts *</label>
                                <div className="bg-slate-900 border border-slate-700 rounded p-1.5 flex flex-wrap gap-2">
                                   {(editingHost.groups || [editingHost.group]).map((g, i) => (
                                       <span key={i} className="bg-slate-700 text-slate-200 text-xs px-2 py-0.5 rounded flex items-center gap-1">
                                           {g} <button className="hover:text-red-400"><X size={10}/></button>
                                       </span>
                                   ))}
                                   <input type="text" className="bg-transparent outline-none text-xs text-white min-w-[100px]" placeholder="Pesquisar..." />
                                   <button className="text-xs bg-slate-800 hover:bg-slate-700 px-2 rounded border border-slate-600">Selecionar</button>
                                </div>

                                <label className="text-sm font-medium text-slate-400 text-right self-start pt-2">Interfaces</label>
                                <div className="space-y-2 bg-slate-900/30 p-2 rounded border border-slate-800">
                                   {/* Interfaces Header */}
                                   <div className="grid grid-cols-[80px_1fr_1fr_100px_80px_60px_60px] gap-2 text-[10px] uppercase font-bold text-slate-500 mb-1 px-2">
                                      <div>Tipo</div>
                                      <div>Endereço IP</div>
                                      <div>Nome DNS</div>
                                      <div>Conectado a</div>
                                      <div>Porta</div>
                                      <div className="text-center">Padrão</div>
                                      <div></div>
                                   </div>
                                   
                                   {editingHost.interfaces.map((iface) => (
                                       <div key={iface.id} className="grid grid-cols-[80px_1fr_1fr_100px_80px_60px_60px] gap-2 items-center bg-slate-900 p-2 rounded border border-slate-700">
                                           <div className="text-xs font-bold text-slate-300 uppercase">{iface.type}</div>
                                           <input 
                                               type="text" 
                                               value={iface.ip} 
                                               onChange={e => updateInterface(iface.id, 'ip', e.target.value)}
                                               className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white outline-none focus:border-blue-500 font-mono"
                                               placeholder="IP Address"
                                           />
                                           <input 
                                               type="text" 
                                               value={iface.dns} 
                                               onChange={e => updateInterface(iface.id, 'dns', e.target.value)}
                                               className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white outline-none focus:border-blue-500"
                                               placeholder="DNS Name"
                                           />
                                           <div className="flex rounded border border-slate-700 overflow-hidden">
                                               <button 
                                                   onClick={() => updateInterface(iface.id, 'useIp', true)}
                                                   className={`flex-1 text-[10px] font-bold ${iface.useIp ? 'bg-slate-700 text-white' : 'bg-slate-900 text-slate-500 hover:text-slate-300'}`}
                                               >IP</button>
                                               <button 
                                                    onClick={() => updateInterface(iface.id, 'useIp', false)}
                                                   className={`flex-1 text-[10px] font-bold ${!iface.useIp ? 'bg-slate-700 text-white' : 'bg-slate-900 text-slate-500 hover:text-slate-300'}`}
                                               >DNS</button>
                                           </div>
                                           <input 
                                               type="text" 
                                               value={iface.port} 
                                               onChange={e => updateInterface(iface.id, 'port', e.target.value)}
                                               className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white outline-none focus:border-blue-500 text-center"
                                               placeholder="Port"
                                           />
                                           <div className="flex justify-center">
                                               <input 
                                                   type="radio" 
                                                   checked={iface.isDefault} 
                                                   onChange={() => updateInterface(iface.id, 'isDefault', true)}
                                                   className="w-4 h-4 text-blue-600 bg-slate-900 border-slate-700 focus:ring-blue-500"
                                               />
                                           </div>
                                           <button onClick={() => removeInterface(iface.id)} className="text-slate-500 hover:text-red-400 text-xs underline">Remover</button>
                                       </div>
                                   ))}
                                   
                                   <div className="pt-2">
                                       <button onClick={addInterface} className="text-xs text-blue-400 hover:text-blue-300 underline font-medium">Adicionar</button>
                                   </div>
                                </div>

                                {/* SNMP Specifics (Simplified Global Config) */}
                                <label className="text-sm font-medium text-slate-400 text-right self-start pt-2">SNMP Geral</label>
                                <div className="grid grid-cols-2 gap-4 bg-slate-900/30 p-3 rounded border border-slate-800">
                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Versão do SNMP</label>
                                        <select 
                                            value={editingHost.snmpProfile?.version}
                                            onChange={e => setEditingHost({ ...editingHost, snmpProfile: { ...editingHost.snmpProfile, version: e.target.value as any }})}
                                            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-white text-xs outline-none focus:border-blue-500"
                                        >
                                            <option value="v1">SNMPv1</option>
                                            <option value="v2c">SNMPv2</option>
                                            <option value="v3">SNMPv3</option>
                                        </select>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Comunidade SNMP</label>
                                        <input 
                                            type="text" 
                                            value={editingHost.snmpProfile?.community}
                                            onChange={e => setEditingHost({ ...editingHost, snmpProfile: { ...editingHost.snmpProfile, community: e.target.value }})}
                                            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-white text-xs outline-none focus:border-blue-500"
                                        />
                                    </div>
                                </div>

                                <label className="text-sm font-medium text-slate-400 text-right">Descrição</label>
                                <textarea 
                                    value={editingHost.description}
                                    onChange={e => setEditingHost({...editingHost, description: e.target.value})}
                                    className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:border-blue-500 outline-none text-sm h-20 resize-none"
                                />

                                <label className="text-sm font-medium text-slate-400 text-right">Monitorado por</label>
                                <div className="flex gap-4 items-center">
                                    <div className="flex rounded border border-slate-700 overflow-hidden">
                                        <button 
                                            onClick={() => setEditingHost({...editingHost, proxy: 'Servidor'})}
                                            className={`px-3 py-1 text-xs font-bold ${editingHost.proxy === 'Servidor' ? 'bg-slate-700 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
                                        >Servidor</button>
                                        <button 
                                            onClick={() => setEditingHost({...editingHost, proxy: 'Proxy'})}
                                            className={`px-3 py-1 text-xs font-bold ${editingHost.proxy !== 'Servidor' ? 'bg-slate-700 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
                                        >Proxy</button>
                                    </div>
                                    {editingHost.proxy !== 'Servidor' && (
                                        <select className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white">
                                            <option>Proxy-01</option>
                                            <option>Proxy-02</option>
                                        </select>
                                    )}
                                </div>

                                <label className="text-sm font-medium text-slate-400 text-right">Ativo</label>
                                <input 
                                    type="checkbox" 
                                    checked={editingHost.enabled}
                                    onChange={e => setEditingHost({...editingHost, enabled: e.target.checked})}
                                    className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500"
                                />
                            </div>
                        </div>
                    )}

                    {/* Placeholder Tabs */}
                    {activeTab !== 'host' && (
                        <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-4">
                            <Box size={48} className="opacity-20" />
                            <p>Configurações de {activeTab.toUpperCase()} disponíveis em breve.</p>
                        </div>
                    )}
                </div>

                {/* Footer Buttons */}
                <div className="p-4 border-t border-slate-700 bg-slate-900 flex justify-start gap-3">
                     {editingHost.id && (
                        <div className="mr-auto">
                            <button onClick={handleTestConnection} disabled={testStatus === 'testing'} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-sm border border-slate-600 flex items-center gap-2">
                                {testStatus === 'testing' ? <RefreshCw className="animate-spin" size={14}/> : <Terminal size={14}/>} 
                                {testStatus === 'success' ? 'Teste OK' : testStatus === 'failed' ? 'Falha' : 'Testar'}
                            </button>
                        </div>
                     )}
                    <button onClick={handleSaveHost} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-sm font-bold flex items-center gap-2">
                        {editingHost.id ? 'Atualizar' : 'Adicionar'}
                    </button>
                    <button onClick={() => setEditingHost(null)} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-sm border border-slate-600">
                        Cancelar
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* --- MAINTENANCE MODAL --- */}
      {isMaintenanceModalOpen && (
         <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-md rounded-xl p-6 shadow-2xl border border-slate-600 animate-in zoom-in-95">
                <h3 className="text-white font-bold flex items-center gap-2 mb-4 text-lg">
                    <CalendarClock size={20} className="text-blue-400"/> Agendar Manutenção
                </h3>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Início</label>
                        <input 
                            type="datetime-local"
                            className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white text-sm"
                            value={maintenanceForm.startTime}
                            onChange={(e) => setMaintenanceForm({...maintenanceForm, startTime: e.target.value})}
                        />
                    </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Fim Estimado</label>
                        <input 
                            type="datetime-local"
                            className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white text-sm"
                            value={maintenanceForm.endTime}
                            onChange={(e) => setMaintenanceForm({...maintenanceForm, endTime: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Descrição / Motivo</label>
                        <textarea 
                            className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white text-sm h-24"
                            placeholder="Ex: Troca de GBIC na interface uplink..."
                            value={maintenanceForm.description}
                            onChange={(e) => setMaintenanceForm({...maintenanceForm, description: e.target.value})}
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                    <button onClick={() => setIsMaintenanceModalOpen(false)} className="px-4 py-2 text-slate-400 hover:text-white text-sm">Cancelar</button>
                    <button onClick={handleSaveMaintenance} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-sm font-bold">
                        Confirmar
                    </button>
                </div>
            </div>
         </div>
      )}
    </div>
  );
};

export default Hosts;