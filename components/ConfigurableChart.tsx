
import React, { useState } from 'react';
import MetricChart from './MetricChart';
import { Settings, Check, X, Palette, Database, AlertTriangle, LayoutTemplate, Activity, PieChart, Gauge, Table, BarChart3 } from 'lucide-react';
import { MOCK_HOSTS, AVAILABLE_METRICS, TRAFFIC_METRICS } from '../constants';
import { MetricPoint, ChartConfig } from '../types';

interface ConfigurableChartProps {
  initialConfig: ChartConfig;
  className?: string;
  defaultData?: MetricPoint[];
}

const ConfigurableChart: React.FC<ConfigurableChartProps> = ({ initialConfig, className, defaultData = TRAFFIC_METRICS }) => {
  const [config, setConfig] = useState<ChartConfig>(initialConfig);
  const [isEditing, setIsEditing] = useState(false);
  const [data, setData] = useState<MetricPoint[]>(defaultData);

  // Temporary state for editing modal
  const [tempConfig, setTempConfig] = useState<ChartConfig>(initialConfig);
  const [activeTab, setActiveTab] = useState<'data' | 'visual' | 'alerts'>('data');

  const handleSave = () => {
    // Simulate Data Change based on selection
    const selectedMetric = AVAILABLE_METRICS.find(m => m.id === tempConfig.metricId);
    
    let newData: MetricPoint[] = [];

    // Logic to generate suitable data structure based on Chart Type
    if (tempConfig.type === 'pie' || tempConfig.type === 'bargauge') {
        // Categorical Data Generation
        newData = [
            { time: 'Facebook', name: 'Facebook', value: Math.floor(Math.random() * 500) },
            { time: 'YouTube', name: 'YouTube', value: Math.floor(Math.random() * 800) },
            { time: 'Netflix', name: 'Netflix', value: Math.floor(Math.random() * 600) },
            { time: 'TikTok', name: 'TikTok', value: Math.floor(Math.random() * 400) },
            { time: 'Other', name: 'Other', value: Math.floor(Math.random() * 200) },
        ];
    } else {
        // Time Series Data Generation
        if (selectedMetric?.id === 'cpuLoad') {
            newData = defaultData.map(p => ({ time: p.time, value: Math.floor(Math.random() * 40) + 10 }));
        } else if (selectedMetric?.id === 'ifErrors') {
            newData = defaultData.map(p => ({ time: p.time, value: Math.floor(Math.random() * 5) }));
        } else {
            newData = defaultData.map(p => ({ time: p.time, value: Math.floor(p.value * (0.8 + Math.random() * 0.4)) }));
        }
    }

    setData(newData);
    
    // Update title automatically if it matches the old metric label, otherwise keep custom title
    const oldMetric = AVAILABLE_METRICS.find(m => m.id === config.metricId);
    let newTitle = tempConfig.title;
    if (config.title === oldMetric?.label && selectedMetric) {
        newTitle = selectedMetric.label;
    }

    setConfig({ ...tempConfig, title: newTitle });
    setIsEditing(false);
  };

  const currentUnit = AVAILABLE_METRICS.find(m => m.id === config.metricId)?.unit || '';

  return (
    <div className={`relative group ${className}`}>
      {/* Settings Trigger - Always visible on hover */}
      <button 
        onClick={() => { setTempConfig(config); setIsEditing(true); }}
        className="absolute top-4 right-4 z-20 p-2 bg-slate-900/80 hover:bg-cyan-600 rounded-lg text-slate-400 hover:text-white transition-all opacity-0 group-hover:opacity-100 backdrop-blur-md border border-slate-700 hover:border-cyan-500 shadow-lg"
        title="Editar Gráfico Completo"
      >
        <Settings size={16} />
      </button>

      {/* Actual Chart */}
      <div className="h-full">
         <MetricChart 
            data={data} 
            config={config}
            unit={currentUnit}
         />
      </div>

      {/* Edit Modal - Chart Studio */}
      {isEditing && (
        <div className="absolute inset-0 z-30 bg-slate-950/95 backdrop-blur-xl rounded-xl flex flex-col animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
           
           {/* Header */}
           <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-900/50">
              <h4 className="text-white font-bold flex items-center gap-2">
                 <LayoutTemplate size={18} className="text-cyan-500"/> Editor de Gráfico
              </h4>
              <button onClick={() => setIsEditing(false)} className="text-slate-500 hover:text-white transition-colors">
                 <X size={20} />
              </button>
           </div>

           {/* Tabs */}
           <div className="flex border-b border-slate-800 bg-slate-900/30">
              <button 
                onClick={() => setActiveTab('data')}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-2 transition-all ${activeTab === 'data' ? 'text-cyan-400 border-b-2 border-cyan-500 bg-cyan-900/10' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <Database size={14} /> Dados
              </button>
              <button 
                onClick={() => setActiveTab('visual')}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-2 transition-all ${activeTab === 'visual' ? 'text-purple-400 border-b-2 border-purple-500 bg-purple-900/10' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <Palette size={14} /> Estilo
              </button>
              <button 
                onClick={() => setActiveTab('alerts')}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-2 transition-all ${activeTab === 'alerts' ? 'text-yellow-400 border-b-2 border-yellow-500 bg-yellow-900/10' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <AlertTriangle size={14} /> Limites
              </button>
           </div>

           {/* Tab Content */}
           <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
              
              {/* DATA TAB */}
              {activeTab === 'data' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Título do Gráfico</label>
                    <input 
                      type="text" 
                      className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
                      value={tempConfig.title}
                      onChange={(e) => setTempConfig({...tempConfig, title: e.target.value})}
                    />
                  </div>
                  <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Host (Fonte)</label>
                     <select 
                        className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
                        value={tempConfig.hostId}
                        onChange={(e) => setTempConfig({...tempConfig, hostId: e.target.value})}
                     >
                        {MOCK_HOSTS.map(h => (
                           <option key={h.id} value={h.id}>{h.name} ({h.ip})</option>
                        ))}
                     </select>
                  </div>
                  <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Métrica (SNMP/Flow)</label>
                     <select 
                        className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
                        value={tempConfig.metricId}
                        onChange={(e) => setTempConfig({...tempConfig, metricId: e.target.value})}
                     >
                        {AVAILABLE_METRICS.map(m => (
                           <option key={m.id} value={m.id}>{m.label}</option>
                        ))}
                     </select>
                  </div>
                </div>
              )}

              {/* VISUAL TAB */}
              {activeTab === 'visual' && (
                <div className="space-y-5">
                   {/* Type Selection Grid */}
                   <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Tipo de Visualização</label>
                      <div className="grid grid-cols-3 gap-2">
                         {(['area', 'line', 'bar', 'pie', 'gauge', 'bargauge', 'table'] as const).map((t) => (
                           <button
                             key={t}
                             onClick={() => setTempConfig({...tempConfig, type: t})}
                             className={`py-3 px-2 rounded border text-xs font-bold uppercase flex flex-col items-center gap-1 transition-all ${tempConfig.type === t ? 'bg-slate-700 border-cyan-500 text-cyan-400 shadow-md' : 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800'}`}
                           >
                             {t === 'pie' ? <PieChart size={16}/> : t === 'gauge' ? <Gauge size={16}/> : t === 'table' ? <Table size={16}/> : t === 'bargauge' ? <BarChart3 size={16} className="rotate-90"/> : <Activity size={16}/>}
                             {t}
                           </button>
                         ))}
                      </div>
                   </div>

                   {/* Curve Selection (Only for Line/Area) */}
                   {(tempConfig.type === 'line' || tempConfig.type === 'area') && (
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Suavização da Linha</label>
                        <div className="flex gap-2">
                           {(['monotone', 'linear', 'step'] as const).map((t) => (
                             <button
                               key={t}
                               onClick={() => setTempConfig({...tempConfig, curveType: t})}
                               className={`flex-1 py-2 px-3 rounded border text-xs font-medium uppercase ${tempConfig.curveType === t ? 'bg-slate-700 border-purple-500 text-purple-400' : 'bg-slate-900 border-slate-700 text-slate-400'}`}
                             >
                               {t}
                             </button>
                           ))}
                        </div>
                     </div>
                   )}

                   {/* Color Picker */}
                   <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Cor Principal</label>
                     <div className="flex flex-wrap gap-3">
                        {['#0ea5e9', '#3b82f6', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b', '#10b981', '#6366f1'].map(c => (
                           <button 
                              key={c}
                              onClick={() => setTempConfig({...tempConfig, color: c})}
                              className={`w-8 h-8 rounded-full border-2 transition-transform ${tempConfig.color === c ? 'border-white scale-110 shadow-lg' : 'border-transparent hover:scale-105'}`}
                              style={{ backgroundColor: c }}
                           />
                        ))}
                     </div>
                  </div>

                  {/* Toggles */}
                  <div className="flex items-center gap-4">
                     <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={tempConfig.showGrid}
                          onChange={(e) => setTempConfig({...tempConfig, showGrid: e.target.checked})}
                          className="rounded bg-slate-800 border-slate-600 text-cyan-600 focus:ring-cyan-500"
                        />
                        <span className="text-sm text-slate-300">Exibir Grid</span>
                     </label>
                     <label className="flex items-center gap-2">
                        <span className="text-sm text-slate-300">Espessura:</span>
                        <input 
                           type="range" min="1" max="5" 
                           value={tempConfig.strokeWidth}
                           onChange={(e) => setTempConfig({...tempConfig, strokeWidth: parseInt(e.target.value)})}
                           className="w-24 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                        />
                     </label>
                  </div>
                </div>
              )}

              {/* ALERTS / LIMITS TAB */}
              {activeTab === 'alerts' && (
                 <div className="space-y-4">
                    
                    {/* Gauge Specific Limits */}
                    {(tempConfig.type === 'gauge' || tempConfig.type === 'bargauge') && (
                        <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Min (Gauge)</label>
                                <input type="number" className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-sm text-white" placeholder="0" value={tempConfig.min || 0} onChange={e => setTempConfig({...tempConfig, min: parseInt(e.target.value)})}/>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Max (Gauge)</label>
                                <input type="number" className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-sm text-white" placeholder="100" value={tempConfig.max || 100} onChange={e => setTempConfig({...tempConfig, max: parseInt(e.target.value)})}/>
                            </div>
                        </div>
                    )}

                    <p className="text-xs text-slate-500 mb-4">Defina linhas de referência para monitoramento visual de limites.</p>
                    
                    <div className="bg-slate-900/50 p-3 rounded border border-yellow-900/30">
                       <label className="flex items-center gap-2 text-xs font-bold text-yellow-500 uppercase mb-2">
                          <AlertTriangle size={12} /> Limite de Alerta (Warning)
                       </label>
                       <input 
                         type="number" 
                         className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-sm text-white focus:border-yellow-500 focus:outline-none placeholder-slate-600"
                         placeholder="Ex: 800"
                         value={tempConfig.thresholdWarning || ''}
                         onChange={(e) => setTempConfig({...tempConfig, thresholdWarning: e.target.value ? parseInt(e.target.value) : undefined})}
                       />
                    </div>

                    <div className="bg-slate-900/50 p-3 rounded border border-red-900/30">
                       <label className="flex items-center gap-2 text-xs font-bold text-red-500 uppercase mb-2">
                          <AlertTriangle size={12} /> Limite Crítico (Critical)
                       </label>
                       <input 
                         type="number" 
                         className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-sm text-white focus:border-red-500 focus:outline-none placeholder-slate-600"
                         placeholder="Ex: 950"
                         value={tempConfig.thresholdCritical || ''}
                         onChange={(e) => setTempConfig({...tempConfig, thresholdCritical: e.target.value ? parseInt(e.target.value) : undefined})}
                       />
                    </div>
                 </div>
              )}
           </div>

           {/* Footer Actions */}
           <div className="p-6 border-t border-slate-800 bg-slate-900/80 flex justify-end gap-3">
              <button 
                 onClick={() => setIsEditing(false)}
                 className="px-4 py-2 rounded text-sm text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                 Cancelar
              </button>
              <button 
                 onClick={handleSave}
                 className="px-6 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded shadow-lg shadow-cyan-900/20 text-sm font-bold flex items-center gap-2 transition-all transform hover:scale-105"
              >
                 <Check size={16} /> Salvar Alterações
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default ConfigurableChart;
