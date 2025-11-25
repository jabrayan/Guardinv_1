
import React from 'react';
import { 
  MOCK_CDN_STATS, MOCK_APP_STATS, MOCK_ASN_STATS, MOCK_GEO_STATS, MOCK_DNS_STATS, MOCK_CGNAT_STATS, MOCK_PORT_STATS
} from '../constants';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ComposedChart, Line
} from 'recharts';
import { 
  Activity, Globe, Server, Cloud, Youtube, Facebook, 
  Gamepad2, Search, Zap, MapPin, ArrowUpRight, Users, Box
} from 'lucide-react';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/90 border border-slate-700 p-3 rounded-lg shadow-xl backdrop-blur-md">
        <p className="text-slate-200 font-bold text-sm mb-1">{payload[0].name || label}</p>
        <p className="text-cyan-400 font-mono text-xs">
          {payload[0].value} {payload[0].unit || 'Gbps'}
          {payload[0].payload.share && (
            <span className="text-slate-500 ml-1">
               ({payload[0].payload.share}%)
            </span>
          )}
        </p>
        {payload[1] && (
           <p className="text-orange-400 font-mono text-xs">
              {payload[1].value} {payload[1].unit || ''}
           </p>
        )}
      </div>
    );
  }
  return null;
};

const Flows: React.FC = () => {
  return (
    <div className="p-6 space-y-6 max-w-[1920px] mx-auto min-h-screen">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Activity className="text-purple-500 animate-pulse" size={32} />
            Análise de Fluxo (NetFlow/IPFIX)
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Visibilidade profunda da Camada 7, CDNs e Tráfego de Borda
          </p>
        </div>
        <div className="flex items-center bg-slate-900/50 rounded-lg p-1 border border-slate-700">
           {['1h', '6h', '12h', '24h', '7d'].map((range, i) => (
             <button 
                key={range} 
                className={`px-3 py-1 text-xs font-medium rounded transition-colors ${i === 1 ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'}`}
             >
               {range}
             </button>
           ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* CDN Distribution (Donut) */}
        <div className="glass-card p-6 rounded-xl xl:col-span-1 flex flex-col h-[400px]">
          <h3 className="text-slate-200 font-bold flex items-center gap-2 mb-6">
            <Cloud size={20} className="text-cyan-400" /> Distribuição por CDN (Market Share)
          </h3>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={MOCK_CDN_STATS}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="valueGbps"
                >
                  {MOCK_CDN_STATS.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(0,0,0,0.5)" strokeWidth={2}/>
                  ))}
                </Pie>
                <RechartsTooltip content={<CustomTooltip />} />
                <Legend 
                  layout="vertical" 
                  verticalAlign="middle" 
                  align="right"
                  wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }}
                  formatter={(value, entry: any) => (
                    <span className="text-slate-300 ml-1">{value} ({entry.payload.share}%)</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Applications (Bar) */}
        <div className="glass-card p-6 rounded-xl xl:col-span-2 h-[400px] flex flex-col">
           <h3 className="text-slate-200 font-bold flex items-center gap-2 mb-6">
            <Gamepad2 size={20} className="text-purple-400" /> Consumo por Aplicação (Top 10)
          </h3>
          <div className="flex-1 w-full min-h-0">
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MOCK_APP_STATS} layout="vertical" margin={{ left: 20, right: 30, top: 0, bottom: 0 }}>
                   <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} opacity={0.3}/>
                   <XAxis type="number" stroke="#64748b" fontSize={10} tickFormatter={(val) => `${val}G`}/>
                   <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={12} width={100} tickLine={false} axisLine={false}/>
                   <RechartsTooltip 
                      cursor={{fill: '#1e293b', opacity: 0.5}}
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff' }}
                   />
                   <Bar dataKey="trafficGbps" radius={[0, 4, 4, 0]} barSize={20}>
                      {MOCK_APP_STATS.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                   </Bar>
                </BarChart>
             </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      {/* Port Analysis Chart (New) */}
      <div className="glass-card p-6 rounded-xl h-[400px] flex flex-col">
         <h3 className="text-slate-200 font-bold flex items-center gap-2 mb-6">
            <Box size={20} className="text-orange-400" /> Top Portas (L4) - Tráfego vs Pacotes
         </h3>
         <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
               <ComposedChart data={MOCK_PORT_STATS} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid stroke="#334155" strokeDasharray="3 3" opacity={0.3} vertical={false}/>
                  <XAxis dataKey="port" tickFormatter={(val) => `Porta ${val}`} stroke="#64748b" fontSize={12} tickLine={false}/>
                  <YAxis yAxisId="left" stroke="#0ea5e9" fontSize={12} tickFormatter={(val) => `${val}G`} tickLine={false} axisLine={false}/>
                  <YAxis yAxisId="right" orientation="right" stroke="#f97316" fontSize={12} tickFormatter={(val) => `${val}M`} tickLine={false} axisLine={false}/>
                  <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '10px' }}/>
                  <Bar yAxisId="left" dataKey="bytesGb" name="Tráfego (Gbps)" fill="#0ea5e9" barSize={30} radius={[4, 4, 0, 0]} />
                  <Line yAxisId="right" type="monotone" dataKey="packetsM" name="Pacotes (Mpps)" stroke="#f97316" strokeWidth={3} dot={{r: 4}} />
               </ComposedChart>
            </ResponsiveContainer>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        
        {/* Top ASNs */}
        <div className="glass-card rounded-xl overflow-hidden flex flex-col h-[400px]">
           <div className="p-4 border-b border-slate-700/50 bg-slate-900/30">
              <h3 className="text-slate-200 font-bold flex items-center gap-2">
                 <Server size={18} className="text-green-400" /> Top 10 ASNs (Transito/Peering)
              </h3>
           </div>
           <div className="flex-1 overflow-y-auto p-2">
              <table className="w-full text-left text-sm text-slate-400">
                 <thead className="text-[10px] uppercase font-bold text-slate-500 bg-slate-900/50 sticky top-0 z-10">
                    <tr>
                       <th className="px-3 py-2">ASN</th>
                       <th className="px-3 py-2">Organização</th>
                       <th className="px-3 py-2 text-right">Tráfego</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-800/50">
                    {MOCK_ASN_STATS.map((asn) => (
                       <tr key={asn.asn} className="hover:bg-slate-800/30 transition-colors">
                          <td className="px-3 py-2 font-mono text-cyan-500">AS{asn.asn}</td>
                          <td className="px-3 py-2 text-white truncate max-w-[150px]">{asn.name}</td>
                          <td className="px-3 py-2 text-right">
                             <div className="flex items-center justify-end gap-2">
                                <span className="font-mono text-white">{asn.trafficGbps} G</span>
                                <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                   <div 
                                      className={`h-full rounded-full ${asn.trafficGbps > 100 ? 'bg-red-500' : 'bg-blue-500'}`} 
                                      style={{ width: `${(asn.trafficGbps / 154) * 100}%` }}
                                   ></div>
                                </div>
                             </div>
                          </td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>
        </div>

        {/* Geolocation */}
        <div className="glass-card rounded-xl overflow-hidden flex flex-col h-[400px]">
           <div className="p-4 border-b border-slate-700/50 bg-slate-900/30">
              <h3 className="text-slate-200 font-bold flex items-center gap-2">
                 <Globe size={18} className="text-blue-400" /> Geolocalização (Origem/Destino)
              </h3>
           </div>
           <div className="p-4 space-y-4">
              {MOCK_GEO_STATS.map((geo, idx) => (
                 <div key={idx} className="relative">
                    <div className="flex justify-between items-end mb-1 text-sm">
                       <span className="text-slate-300 font-medium flex items-center gap-2">
                          <MapPin size={12} className={idx < 3 ? 'text-red-400' : 'text-slate-500'} />
                          {geo.city}, {geo.country}
                       </span>
                       <span className="text-cyan-400 font-mono text-xs">{geo.trafficGbps} G ({geo.percentage}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                       <div 
                          className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 rounded-full"
                          style={{ width: `${geo.percentage}%` }}
                       ></div>
                    </div>
                 </div>
              ))}
              <div className="mt-8 pt-4 border-t border-slate-800 flex justify-center">
                 <button className="text-xs text-slate-500 hover:text-white flex items-center gap-1 transition-colors">
                    <Globe size={12} /> Ver Mapa de Calor Completo
                 </button>
              </div>
           </div>
        </div>

        {/* DNS & Services Stats */}
        <div className="space-y-6 flex flex-col h-[400px]">
           {/* DNS Card */}
           <div className="glass-card p-5 rounded-xl flex-1">
              <h3 className="text-slate-200 font-bold flex items-center gap-2 mb-4">
                 <Search size={18} className="text-yellow-400" /> Saúde do DNS
              </h3>
              <div className="space-y-3">
                 {MOCK_DNS_STATS.map((dns, i) => (
                    <div key={i} className="flex items-center justify-between p-2 bg-slate-900/40 rounded border border-slate-800">
                       <div>
                          <p className="text-xs text-slate-300 font-medium">{dns.server}</p>
                          <p className="text-[10px] text-slate-500">{dns.queriesPerSec.toLocaleString()} QPS</p>
                       </div>
                       <div className="text-right">
                          <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${dns.status === 'Healthy' ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
                             {dns.latencyMs}ms
                          </span>
                       </div>
                    </div>
                 ))}
              </div>
           </div>
           
           {/* Quick Stats */}
           <div className="glass-card p-5 rounded-xl flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-4 mb-4">
                 <div className="w-10 h-10 rounded-full bg-red-900/20 flex items-center justify-center text-red-500">
                    <Youtube size={20} />
                 </div>
                 <div>
                    <p className="text-xs text-slate-500 uppercase font-bold">Pico YouTube</p>
                    <p className="text-xl font-mono text-white">154.2 Gbps</p>
                 </div>
              </div>
              <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-full bg-blue-900/20 flex items-center justify-center text-blue-500">
                    <Facebook size={20} />
                 </div>
                 <div>
                    <p className="text-xs text-slate-500 uppercase font-bold">Pico Meta</p>
                    <p className="text-xl font-mono text-white">79.2 Gbps</p>
                 </div>
              </div>
           </div>
        </div>

      </div>

      {/* CGNAT & Subscriber Analysis (New Section) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* CGNAT Chart */}
         <div className="glass-card p-6 rounded-xl flex flex-col">
            <h3 className="text-slate-200 font-bold flex items-center gap-2 mb-6">
              <Users size={20} className="text-cyan-400" /> Top Consumo Assinantes (CGNAT)
            </h3>
            <div className="flex-1 w-full min-h-[300px]">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MOCK_CGNAT_STATS} layout="vertical" margin={{ left: 20, right: 30, top: 0, bottom: 0 }}>
                     <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} opacity={0.3}/>
                     <XAxis type="number" stroke="#64748b" fontSize={10} tickFormatter={(val) => `${val}G`}/>
                     <YAxis dataKey="customer" type="category" stroke="#94a3b8" fontSize={10} width={120} tickLine={false} axisLine={false}/>
                     <RechartsTooltip 
                        cursor={{fill: '#1e293b', opacity: 0.5}}
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                        itemStyle={{ color: '#fff' }}
                        formatter={(value: number, name: string) => [`${value} GB`, name === 'downloadGb' ? 'Download' : 'Upload']}
                     />
                     <Legend 
                        wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} 
                        formatter={(value) => value === 'downloadGb' ? 'Download' : 'Upload'}
                     />
                     <Bar dataKey="downloadGb" stackId="a" fill="#0ea5e9" radius={[0, 0, 0, 0]} barSize={20} name="downloadGb"/>
                     <Bar dataKey="uploadGb" stackId="a" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={20} name="uploadGb"/>
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </div>

         {/* CGNAT Details Table */}
         <div className="glass-card rounded-xl overflow-hidden flex flex-col">
           <div className="p-4 border-b border-slate-700/50 bg-slate-900/30">
              <h3 className="text-slate-200 font-bold flex items-center gap-2">
                 <Activity size={18} className="text-orange-400" /> Detalhes por Assinante
              </h3>
           </div>
           <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left text-sm text-slate-400">
                 <thead className="text-[10px] uppercase font-bold text-slate-500 bg-slate-900/50 sticky top-0 z-10">
                    <tr>
                       <th className="px-4 py-3">IP CGNAT</th>
                       <th className="px-4 py-3">Assinante</th>
                       <th className="px-4 py-3 text-right">Sessões</th>
                       <th className="px-4 py-3 text-right">Total</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-800/50">
                    {MOCK_CGNAT_STATS.map((sub, i) => (
                       <tr key={i} className="hover:bg-slate-800/30 transition-colors group">
                          <td className="px-4 py-3 font-mono text-cyan-400 text-xs">{sub.ip}</td>
                          <td className="px-4 py-3">
                             <div className="text-slate-200 font-medium text-xs">{sub.customer}</div>
                             <div className="text-[10px] text-slate-500 bg-slate-800 inline-block px-1 rounded mt-0.5">{sub.plan}</div>
                          </td>
                          <td className="px-4 py-3 text-right text-xs">
                             <span className={sub.sessions > 5000 ? 'text-orange-400 font-bold' : 'text-slate-400'}>
                                {sub.sessions.toLocaleString()}
                             </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                             <div className="text-white font-bold text-xs">{(sub.downloadGb + sub.uploadGb).toLocaleString()} GB</div>
                             <div className="text-[10px] text-slate-500">
                                {((sub.uploadGb / sub.downloadGb) * 100).toFixed(0)}% Upload
                             </div>
                          </td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>
         </div>
      </div>

      {/* Top IPs Table */}
      <div className="glass-card rounded-xl overflow-hidden">
         <div className="p-4 border-b border-slate-700/50 bg-slate-900/30 flex justify-between items-center">
            <h3 className="text-slate-200 font-bold flex items-center gap-2">
               <ArrowUpRight size={18} className="text-orange-400" /> Top 5 IPs Consultados (Destino)
            </h3>
            <button className="text-xs bg-slate-800 text-slate-300 px-3 py-1.5 rounded border border-slate-700 hover:bg-slate-700">Exportar CSV</button>
         </div>
         <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-400">
               <thead className="text-[10px] uppercase font-bold text-slate-500 bg-slate-900/50">
                  <tr>
                     <th className="px-6 py-3">Endereço IP</th>
                     <th className="px-6 py-3">DNS Reverso (PTR)</th>
                     <th className="px-6 py-3">ASN</th>
                     <th className="px-6 py-3 text-right">Volume (1h)</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-800/50">
                  <tr className="hover:bg-slate-800/30">
                     <td className="px-6 py-3 font-mono text-cyan-400">142.250.78.142</td>
                     <td className="px-6 py-3">gru06s47-in-f14.1e100.net</td>
                     <td className="px-6 py-3">AS15169 (Google)</td>
                     <td className="px-6 py-3 text-right text-white font-bold">45.2 TB</td>
                  </tr>
                   <tr className="hover:bg-slate-800/30">
                     <td className="px-6 py-3 font-mono text-cyan-400">157.240.226.35</td>
                     <td className="px-6 py-3">edge-star-mini-shv-01-gru2.facebook.com</td>
                     <td className="px-6 py-3">AS32934 (Facebook)</td>
                     <td className="px-6 py-3 text-right text-white font-bold">28.1 TB</td>
                  </tr>
                  <tr className="hover:bg-slate-800/30">
                     <td className="px-6 py-3 font-mono text-cyan-400">52.96.164.2</td>
                     <td className="px-6 py-3">part-0042.t-0009.t-msedge.net</td>
                     <td className="px-6 py-3">AS8075 (Microsoft)</td>
                     <td className="px-6 py-3 text-right text-white font-bold">12.5 TB</td>
                  </tr>
                  <tr className="hover:bg-slate-800/30">
                     <td className="px-6 py-3 font-mono text-cyan-400">45.22.19.11</td>
                     <td className="px-6 py-3">cache-saopaulo-05.akamai.net</td>
                     <td className="px-6 py-3">AS20940 (Akamai)</td>
                     <td className="px-6 py-3 text-right text-white font-bold">8.9 TB</td>
                  </tr>
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
};

export default Flows;
