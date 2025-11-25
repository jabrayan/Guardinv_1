
import React from 'react';
import ConfigurableChart from '../components/ConfigurableChart';
import { MOCK_ICMP_EVENTS, TRAFFIC_METRICS } from '../constants';
import { ShieldAlert, Zap, Activity, Filter, Box } from 'lucide-react';
import { MetricPoint } from '../types';

// Mock data generators for specific charts
const generateXMasData = (): MetricPoint[] => {
  return TRAFFIC_METRICS.map(m => ({ 
    time: m.time, 
    value: Math.floor(Math.random() * 5000) 
  }));
};

const generateHalfOpenData = (): MetricPoint[] => {
  return TRAFFIC_METRICS.map(m => ({ 
    time: m.time, 
    value: Math.floor(m.value * 20 + Math.random() * 1000) 
  }));
};

const generateTopConsumersData = (): MetricPoint[] => {
  // Mapping IPs to 'time' for Bar Chart compatibility
  return [
    { time: '200.200.15.5', value: 850 },
    { time: '192.168.1.10', value: 620 },
    { time: '45.12.99.1', value: 450 },
    { time: '10.0.0.55', value: 310 },
    { time: '172.16.50.2', value: 180 },
  ];
};

const generateHalfOpenSourcesData = (): MetricPoint[] => {
  return [
     { time: 'China', value: 1250 },
     { time: 'Russia', value: 980 },
     { time: 'Brazil', value: 450 },
     { time: 'USA', value: 320 },
     { time: 'India', value: 210 },
  ];
};

const DDoS: React.FC = () => {
  return (
    <div className="p-6 space-y-6 max-w-[1920px] mx-auto min-h-screen">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
             <ShieldAlert className="text-red-500 animate-pulse" size={32} />
             Proteção DDoS Avançada
           </h1>
           <p className="text-slate-400 text-sm mt-1">Monitoramento de flags TCP, anomalias de sessão e vetores volumétricos</p>
        </div>
      </div>

      {/* Row 1: X-Mas & Half-Open Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-[350px]">
           <ConfigurableChart 
             initialConfig={{
               hostId: 'h1',
               metricId: 'xmasFlags',
               title: 'X-Mas Flags (Scan Detect)',
               color: '#ef4444',
               type: 'line',
               curveType: 'step',
               strokeWidth: 2,
               showGrid: true,
               fillOpacity: 0.2,
               thresholdCritical: 4000
             }}
             defaultData={generateXMasData()}
             className="h-full"
           />
        </div>
        <div className="h-[350px]">
           <ConfigurableChart 
             initialConfig={{
               hostId: 'h1',
               metricId: 'halfOpen',
               title: 'Half-Open Sessions (SYN Flood)',
               color: '#f59e0b',
               type: 'area',
               curveType: 'monotone',
               strokeWidth: 2,
               showGrid: true,
               fillOpacity: 0.6,
               thresholdWarning: 8000
             }}
             defaultData={generateHalfOpenData()}
             className="h-full"
           />
        </div>
      </div>

      {/* Row 2: Top Consumers & ICMP Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* Top 5 Consumers */}
         <div className="h-[400px]">
            <ConfigurableChart 
               initialConfig={{
                  hostId: 'h1',
                  metricId: 'topConsumers',
                  title: 'TOP 5 Consumo por IP (Mbps)',
                  color: '#8b5cf6',
                  type: 'bar',
                  curveType: 'linear',
                  strokeWidth: 0,
                  showGrid: false,
                  fillOpacity: 1
               }}
               defaultData={generateTopConsumersData()}
               className="h-full"
            />
         </div>

         {/* ICMP Public Table */}
         <div className="glass-card rounded-xl overflow-hidden flex flex-col h-[400px]">
            <div className="p-4 border-b border-slate-700/50 bg-slate-900/30 flex justify-between items-center">
               <h3 className="text-slate-200 font-bold flex items-center gap-2">
                  <Activity size={18} className="text-cyan-400" /> ICMP Public (Live)
               </h3>
               <span className="bg-cyan-900/30 text-cyan-400 text-xs px-2 py-1 rounded border border-cyan-800">Real-time</span>
            </div>
            <div className="flex-1 overflow-y-auto">
               <table className="w-full text-left text-sm text-slate-400">
                  <thead className="text-[10px] uppercase font-bold text-slate-500 bg-slate-900/50 sticky top-0 z-10">
                     <tr>
                        <th className="px-4 py-3">Timestamp</th>
                        <th className="px-4 py-3">Origem</th>
                        <th className="px-4 py-3">Destino</th>
                        <th className="px-4 py-3">Tipo</th>
                        <th className="px-4 py-3">Mensagem</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                     {MOCK_ICMP_EVENTS.map((evt) => (
                        <tr key={evt.id} className="hover:bg-slate-800/30 transition-colors font-mono text-xs">
                           <td className="px-4 py-3">{evt.timestamp}</td>
                           <td className="px-4 py-3 text-cyan-300">{evt.src_ip}</td>
                           <td className="px-4 py-3 text-slate-300">{evt.dst_ip}</td>
                           <td className="px-4 py-3">
                              <span className="bg-slate-800 text-slate-400 px-1 py-0.5 rounded border border-slate-700">{evt.type}</span>
                           </td>
                           <td className="px-4 py-3 text-slate-500">{evt.message}</td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>
      </div>

      {/* Row 3: Half-Open Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <div className="h-[350px]">
             <ConfigurableChart 
               initialConfig={{
                  hostId: 'h1',
                  metricId: 'halfOpenSrc',
                  title: 'Half-Open Sources (Origens Suspeitas)',
                  color: '#ec4899',
                  type: 'bar',
                  curveType: 'linear',
                  strokeWidth: 0,
                  showGrid: true,
                  fillOpacity: 0.8
               }}
               defaultData={generateHalfOpenSourcesData()}
               className="h-full"
            />
         </div>
         {/* Detailed X-Mas Flags */}
         <div className="h-[350px]">
            <ConfigurableChart 
               initialConfig={{
                  hostId: 'h1',
                  metricId: 'xmasFlags',
                  title: 'X-Mas Flags (Análise Detalhada)',
                  color: '#ef4444',
                  type: 'area',
                  curveType: 'step',
                  strokeWidth: 1,
                  showGrid: true,
                  fillOpacity: 0.4
               }}
               defaultData={generateXMasData()} // Using same generator but represents detailed view
               className="h-full"
            />
         </div>
      </div>

       {/* Row 4: Detailed Half-Open */}
       <div className="h-[400px]">
          <ConfigurableChart 
               initialConfig={{
                  hostId: 'h1',
                  metricId: 'halfOpen',
                  title: 'Half-Open Sessions (Visualização Estendida)',
                  color: '#f59e0b',
                  type: 'line',
                  curveType: 'monotone',
                  strokeWidth: 3,
                  showGrid: true,
                  fillOpacity: 0
               }}
               defaultData={generateHalfOpenData()}
               className="h-full"
            />
       </div>

    </div>
  );
};

export default DDoS;
