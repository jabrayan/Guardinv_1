
import React, { useEffect, useRef, useState } from 'react';
import { MOCK_GEO_NODES, MOCK_GEO_LINKS } from '../constants';
import { GeoNode, GeoLink, HostStatus } from '../types';
import { Map, Layers, Plus, Save, Trash2, Router, Radio, Server, Edit3, Move, Check, Activity, Terminal, Power, RefreshCw, Command, Wifi } from 'lucide-react';

declare const L: any; // Leaflet global from CDN

const Maps: React.FC = () => {
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  
  // State
  const [nodes, setNodes] = useState<GeoNode[]>(MOCK_GEO_NODES);
  const [links, setLinks] = useState<GeoLink[]>(MOCK_GEO_LINKS);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedNode, setSelectedNode] = useState<GeoNode | null>(null);
  
  // Modal State
  const [showNodeModal, setShowNodeModal] = useState(false);
  const [editForm, setEditForm] = useState<any>({});
  const [actionLog, setActionLog] = useState<string | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Center on São Paulo
    const map = L.map(mapContainerRef.current).setView([-23.55052, -46.633309], 12);
    
    // Dark Theme Tiles (CartoDB Dark Matter)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(map);

    mapRef.current = map;

    // Click handler for adding nodes in edit mode
    map.on('click', (e: any) => {
      if (document.body.getAttribute('data-add-mode') === 'true') {
        const newNode: GeoNode = {
          id: `new-${Date.now()}`,
          name: 'Novo Equipamento',
          type: 'router',
          status: HostStatus.UP,
          lat: e.latlng.lat,
          lng: e.latlng.lng,
          metrics: { cpu: 0, temp: 0, memory: 0, trafficIn: 0, trafficOut: 0 }
        };
        window.dispatchEvent(new CustomEvent('map-add-node', { detail: newNode }));
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Listen for custom events (Add Node & Open Actions)
  useEffect(() => {
    const addHandler = (e: any) => {
        setNodes(prev => [...prev, e.detail]);
        document.body.removeAttribute('data-add-mode');
    };

    const openActionsHandler = (e: any) => {
        const nodeId = e.detail;
        const node = nodes.find(n => n.id === nodeId);
        if (node) {
            setSelectedNode(node);
            setEditForm(node);
            setActionLog(null);
            setShowNodeModal(true);
        }
    };

    window.addEventListener('map-add-node', addHandler);
    window.addEventListener('map-open-actions', openActionsHandler);
    
    return () => {
        window.removeEventListener('map-add-node', addHandler);
        window.removeEventListener('map-open-actions', openActionsHandler);
    };
  }, [nodes]);

  // Render Markers & Lines
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    // Clear existing layers (simple redraw approach for demo)
    map.eachLayer((layer: any) => {
      if (!layer._url) map.removeLayer(layer); // Keep tile layer
    });

    // Draw Links
    links.forEach(link => {
       const source = nodes.find(n => n.id === link.sourceId);
       const target = nodes.find(n => n.id === link.targetId);
       
       if (source && target) {
         const color = link.usage > 90 ? '#ef4444' : link.usage > 70 ? '#f59e0b' : '#10b981';
         const polyline = L.polyline([[source.lat, source.lng], [target.lat, target.lng]], {
           color: color,
           weight: 3,
           opacity: 0.8,
           dashArray: link.type === 'radio' ? '5, 10' : null
         }).addTo(map);
         
         polyline.bindTooltip(`Link: ${link.capacity} | Uso: ${link.usage}%`, { 
             sticky: true,
             className: 'bg-slate-900 text-white border-0'
         });
       }
    });

    // Draw Nodes
    nodes.forEach(node => {
      let iconColor = '#3b82f6'; // blue
      if (node.status === 'DOWN') iconColor = '#ef4444';
      if (node.status === 'WARNING') iconColor = '#f59e0b';
      
      // Custom HTML Icon
      const iconHtml = `
        <div style="
          background-color: #0f172a;
          border: 2px solid ${iconColor};
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 10px ${iconColor}80;
          color: white;
        ">
           <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
             ${getNodeIconPath(node.type)}
           </svg>
        </div>
        <div style="
          position: absolute;
          bottom: -20px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(0,0,0,0.8);
          color: white;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 10px;
          white-space: nowrap;
          font-weight: bold;
        ">${node.name}</div>
      `;

      const icon = L.divIcon({
        html: iconHtml,
        className: 'custom-marker-icon',
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      });

      const marker = L.marker([node.lat, node.lng], { 
          icon,
          draggable: isEditing // Enable drag only in edit mode
      }).addTo(map);

      // Tooltip with Action Button
      const popupContent = `
        <div class="p-2 min-w-[180px] font-sans">
           <div class="flex items-center gap-2 mb-2">
              <span class="w-2 h-2 rounded-full" style="background-color: ${iconColor}"></span>
              <h3 class="font-bold text-sm text-cyan-400 m-0">${node.name}</h3>
           </div>
           <div class="grid grid-cols-2 gap-2 text-xs text-slate-300 mb-3">
              <div>CPU: <b class="${node.metrics.cpu > 80 ? 'text-red-400' : 'text-green-400'}">${node.metrics.cpu}%</b></div>
              <div>Temp: <b>${node.metrics.temp}°C</b></div>
              <div>Mem: <b>${node.metrics.memory}%</b></div>
              <div>Link: <b>${(node.metrics.trafficIn / 1000).toFixed(1)}G</b></div>
           </div>
           <button 
              onclick="window.dispatchEvent(new CustomEvent('map-open-actions', { detail: '${node.id}' }))"
              class="w-full bg-cyan-600 hover:bg-cyan-500 text-white text-xs py-1.5 rounded font-bold transition-colors flex items-center justify-center gap-1"
           >
              ⚡ Ações / Gerenciar
           </button>
           ${isEditing ? '<div class="mt-2 text-[10px] text-yellow-500 italic text-center">Modo Edição Ativo</div>' : ''}
        </div>
      `;
      
      marker.bindPopup(popupContent);

      // Events
      marker.on('dragend', (e: any) => {
         const newLat = e.target.getLatLng().lat;
         const newLng = e.target.getLatLng().lng;
         setNodes(prev => prev.map(n => n.id === node.id ? { ...n, lat: newLat, lng: newLng } : n));
      });

      marker.on('click', () => {
         // In edit mode, we might want to skip the popup and go straight to edit
         // But for now, the popup button handles the entry
      });
    });

  }, [nodes, links, isEditing]);

  // SVG Paths for Icons (since we can't easily use Lucide components inside Leaflet HTML string)
  const getNodeIconPath = (type: string) => {
      switch(type) {
          case 'router': return '<rect x="2" y="2" width="20" height="8" rx="2" ry="2"/><rect x="2" y="14" width="20" height="8" rx="2" ry="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/>';
          case 'radio': return '<path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5 10 10 0 0 0-4 4 4 4 0 0 1-5 5 4 4 0 0 1-5 5"/><path d="M8.5 8.5a4 4 0 0 1 7 0"/><path d="M10 10a1 1 0 0 1 4 0"/>';
          case 'olt': return '<path d="M2 12h20"/><path d="M2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6"/><path d="M12 12v-6"/><path d="M12 6l4 4"/><path d="M12 6l-4 4"/>';
          default: return '<rect x="2" y="2" width="20" height="20" rx="2" ry="2"/>';
      }
  };

  const handleUpdateNode = () => {
      setNodes(prev => prev.map(n => n.id === editForm.id ? editForm : n));
      setShowNodeModal(false);
  };

  const handleDeleteNode = () => {
      setNodes(prev => prev.filter(n => n.id !== editForm.id));
      setLinks(prev => prev.filter(l => l.sourceId !== editForm.id && l.targetId !== editForm.id));
      setShowNodeModal(false);
  };

  const executeAction = (action: string) => {
      setActionLog(`> Iniciando ${action} em ${editForm.name} (${editForm.id})...`);
      setTimeout(() => {
          if (action === 'PING') setActionLog(prev => `${prev}\n> 64 bytes from ${editForm.id}: icmp_seq=1 ttl=64 time=1.2ms\n> 64 bytes from ${editForm.id}: icmp_seq=2 ttl=64 time=1.1ms\n> Success.`);
          else if (action === 'REBOOT') setActionLog(prev => `${prev}\n> Enviando sinal de reboot...\n> Dispositivo reiniciando.`);
          else if (action === 'WINBOX') setActionLog(prev => `${prev}\n> Abrindo Winbox session em ${Math.random().toString(36).substring(7)}... conectado.`);
          else setActionLog(prev => `${prev}\n> Comando executado com sucesso.`);
      }, 800);
  };

  const toggleAddMode = () => {
      document.body.setAttribute('data-add-mode', 'true');
      alert('Clique no mapa para adicionar um novo equipamento.');
  };

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col relative">
      {/* Map Toolbar */}
      <div className="absolute top-4 left-4 z-[1000] flex flex-col gap-2">
         <div className="bg-slate-900/90 backdrop-blur-md p-2 rounded-lg border border-slate-700 shadow-xl">
            <button 
               onClick={() => setIsEditing(!isEditing)}
               className={`w-10 h-10 rounded flex items-center justify-center transition-all ${isEditing ? 'bg-yellow-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
               title={isEditing ? "Sair do Modo Edição" : "Editar Mapa"}
            >
               {isEditing ? <Save size={20}/> : <Edit3 size={20}/>}
            </button>
         </div>
         
         {isEditing && (
            <div className="bg-slate-900/90 backdrop-blur-md p-2 rounded-lg border border-slate-700 shadow-xl space-y-2 flex flex-col animate-in fade-in slide-in-from-left-4">
               <button onClick={toggleAddMode} className="w-10 h-10 rounded bg-green-600/20 text-green-400 hover:bg-green-600 hover:text-white flex items-center justify-center transition-colors" title="Adicionar Equipamento">
                  <Plus size={20}/>
               </button>
               <button className="w-10 h-10 rounded bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white flex items-center justify-center transition-colors" title="Adicionar Link">
                  <Router size={20}/>
               </button>
            </div>
         )}
      </div>

      {/* Map Container */}
      <div ref={mapContainerRef} className="flex-1 w-full h-full bg-slate-900 z-0"></div>

      {/* Node Details & Actions Modal */}
      {showNodeModal && (
         <div className="fixed inset-0 z-[2000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
               {/* Header */}
               <div className="p-4 border-b border-slate-700 bg-slate-950 flex justify-between items-center">
                  <h3 className="font-bold text-white flex items-center gap-2">
                     {isEditing ? <Edit3 size={18} className="text-yellow-500"/> : <Command size={18} className="text-cyan-500"/>}
                     {isEditing ? 'Editar Equipamento' : `Gerenciar: ${editForm.name}`}
                  </h3>
                  <button onClick={() => setShowNodeModal(false)}><Trash2 size={0} className="hidden"/></button> 
               </div>
               
               <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
                  
                  {/* OPERATIONAL ACTIONS (Visible in both modes, but focus in view mode) */}
                  <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                     <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
                        <Activity size={14}/> Ações Operacionais
                     </h4>
                     <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <button onClick={() => executeAction('PING')} className="flex flex-col items-center justify-center gap-2 p-3 bg-slate-900 hover:bg-slate-700 border border-slate-700 rounded transition-colors group">
                           <Activity size={20} className="text-green-500 group-hover:scale-110 transition-transform"/>
                           <span className="text-[10px] text-slate-300">Ping</span>
                        </button>
                        <button onClick={() => executeAction('SSH')} className="flex flex-col items-center justify-center gap-2 p-3 bg-slate-900 hover:bg-slate-700 border border-slate-700 rounded transition-colors group">
                           <Terminal size={20} className="text-slate-300 group-hover:scale-110 transition-transform"/>
                           <span className="text-[10px] text-slate-300">Terminal</span>
                        </button>
                        <button onClick={() => executeAction('WINBOX')} className="flex flex-col items-center justify-center gap-2 p-3 bg-slate-900 hover:bg-slate-700 border border-slate-700 rounded transition-colors group">
                           <Wifi size={20} className="text-blue-400 group-hover:scale-110 transition-transform"/>
                           <span className="text-[10px] text-slate-300">Winbox</span>
                        </button>
                        <button onClick={() => executeAction('REBOOT')} className="flex flex-col items-center justify-center gap-2 p-3 bg-slate-900 hover:bg-red-900/30 border border-slate-700 hover:border-red-800 rounded transition-colors group">
                           <Power size={20} className="text-red-500 group-hover:scale-110 transition-transform"/>
                           <span className="text-[10px] text-slate-300">Reboot</span>
                        </button>
                     </div>
                     
                     {/* Console Output */}
                     {actionLog && (
                        <div className="mt-4 bg-black/80 rounded p-3 font-mono text-[10px] text-green-400 border border-slate-800 whitespace-pre-wrap animate-in fade-in slide-in-from-top-2">
                           {actionLog}
                        </div>
                     )}
                  </div>

                  {/* EDITABLE FIELDS */}
                  <div className={`space-y-4 ${!isEditing ? 'opacity-75 pointer-events-none' : ''}`}>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nome do Host</label>
                        <input 
                           type="text" 
                           value={editForm.name} 
                           onChange={e => setEditForm({...editForm, name: e.target.value})}
                           className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white focus:border-cyan-500 outline-none"
                        />
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tipo</label>
                           <select 
                              value={editForm.type}
                              onChange={e => setEditForm({...editForm, type: e.target.value})}
                              className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white outline-none"
                           >
                              <option value="router">Roteador</option>
                              <option value="switch">Switch</option>
                              <option value="olt">OLT</option>
                              <option value="radio">Rádio/Torre</option>
                              <option value="pop">POP/Datacenter</option>
                           </select>
                        </div>
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Status</label>
                           <select 
                              value={editForm.status}
                              onChange={e => setEditForm({...editForm, status: e.target.value})}
                              className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white outline-none"
                           >
                              <option value="UP">Online (UP)</option>
                              <option value="DOWN">Offline (DOWN)</option>
                              <option value="WARNING">Alerta</option>
                           </select>
                        </div>
                     </div>
                     
                     {/* Simulated Metrics Edit */}
                     <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
                        <h4 className="text-xs font-bold text-cyan-500 uppercase mb-2 flex items-center gap-1"><Activity size={12}/> Métricas (Simulação)</h4>
                        <div className="grid grid-cols-3 gap-2">
                           <div>
                              <label className="text-[10px] text-slate-400">CPU (%)</label>
                              <input type="number" value={editForm.metrics?.cpu} onChange={e => setEditForm({...editForm, metrics: {...editForm.metrics, cpu: parseInt(e.target.value)}})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white"/>
                           </div>
                           <div>
                              <label className="text-[10px] text-slate-400">Temp (°C)</label>
                              <input type="number" value={editForm.metrics?.temp} onChange={e => setEditForm({...editForm, metrics: {...editForm.metrics, temp: parseInt(e.target.value)}})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white"/>
                           </div>
                           <div>
                              <label className="text-[10px] text-slate-400">Link (Mbps)</label>
                              <input type="number" value={editForm.metrics?.trafficIn} onChange={e => setEditForm({...editForm, metrics: {...editForm.metrics, trafficIn: parseInt(e.target.value)}})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white"/>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Footer Buttons */}
               <div className="p-4 border-t border-slate-800 bg-slate-900/80 flex gap-3 justify-end">
                   {isEditing ? (
                       <>
                        <button onClick={handleDeleteNode} className="mr-auto px-4 py-2 bg-red-900/30 text-red-400 border border-red-800 hover:bg-red-900/50 rounded flex items-center gap-2 text-xs">
                            <Trash2 size={14}/> Excluir
                        </button>
                        <button onClick={() => setShowNodeModal(false)} className="px-4 py-2 text-slate-400 hover:text-white text-xs">Cancelar</button>
                        <button onClick={handleUpdateNode} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded font-bold text-xs flex items-center gap-2">
                            <Save size={14}/> Salvar Alterações
                        </button>
                       </>
                   ) : (
                       <button onClick={() => setShowNodeModal(false)} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded text-xs border border-slate-600">
                          Fechar
                       </button>
                   )}
               </div>
            </div>
         </div>
      )}
    </div>
  );
};

export default Maps;
