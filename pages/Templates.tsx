

import React, { useState, useRef } from 'react';
import { MOCK_TEMPLATES, MOCK_SCRIPTS } from '../constants';
import { SnmpTemplate, SnmpDiscoveryRule, SnmpItemPrototype, ExternalScript } from '../types';
import { FileCode, Upload, Download, Search, Plus, List, Database, Trash2, X, Save, Terminal, CheckCircle, AlertCircle, FileText, Layers, Box, Code, Play } from 'lucide-react';

const Templates: React.FC = () => {
  const [activeMainTab, setActiveMainTab] = useState<'templates' | 'scripts'>('templates');
  
  // Templates State
  const [templates, setTemplates] = useState<SnmpTemplate[]>(MOCK_TEMPLATES);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<SnmpTemplate | null>(null);

  // Scripts State
  const [scripts, setScripts] = useState<ExternalScript[]>(MOCK_SCRIPTS);
  const [selectedScript, setSelectedScript] = useState<ExternalScript | null>(null);
  const [showScriptModal, setShowScriptModal] = useState(false);
  const [editingScript, setEditingScript] = useState<Partial<ExternalScript>>({});

  // Modals
  const [showEditModal, setShowEditModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  
  // Edit Form State
  const [editingTemplate, setEditingTemplate] = useState<Partial<SnmpTemplate>>({
      items: [],
      discoveryRules: []
  });
  const [activeTab, setActiveTab] = useState<'items' | 'discovery'>('items');

  // Import State
  const [importLogs, setImportLogs] = useState<string[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredTemplates = templates.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.vendor.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- Handlers ---

  const handleNewTemplate = () => {
      setEditingTemplate({
          id: '',
          name: '',
          vendor: 'Generic',
          description: '',
          items: [],
          discoveryRules: []
      });
      setShowEditModal(true);
      setActiveTab('items');
  };

  const handleEditTemplate = (template: SnmpTemplate) => {
      setEditingTemplate(JSON.parse(JSON.stringify(template))); // Deep copy
      setShowEditModal(true);
      setActiveTab('items');
  };

  const handleDeleteTemplate = (id: string) => {
      if(confirm('Tem certeza que deseja remover este template?')) {
          setTemplates(prev => prev.filter(t => t.id !== id));
          if (selectedTemplate?.id === id) setSelectedTemplate(null);
      }
  };

  const handleSaveTemplate = () => {
      if (!editingTemplate.name || !editingTemplate.vendor) {
          alert("Nome e Fabricante são obrigatórios.");
          return;
      }

      const newTemplate = editingTemplate as SnmpTemplate;
      
      if (!newTemplate.id) {
          newTemplate.id = `t-${Date.now()}`;
          setTemplates(prev => [...prev, newTemplate]);
      } else {
          setTemplates(prev => prev.map(t => t.id === newTemplate.id ? newTemplate : t));
      }
      
      setShowEditModal(false);
      setSelectedTemplate(newTemplate);
  };

  const addItemRow = () => {
      setEditingTemplate(prev => ({
          ...prev,
          items: [...(prev.items || []), { name: '', key: '', oid: '', type: 'numeric', unit: '', method: 'SNMP' }]
      }));
  };

  const updateItemRow = (index: number, field: string, value: any) => {
      const newItems = [...(editingTemplate.items || [])];
      newItems[index] = { ...newItems[index], [field]: value };
      
      // If switching to Script method, clear OID or set default placeholder
      if (field === 'method' && value === 'SCRIPT' && !newItems[index].oid) {
         newItems[index].oid = ''; // Clear for arguments
      }
      
      setEditingTemplate(prev => ({ ...prev, items: newItems }));
  };

  const removeItemRow = (index: number) => {
      const newItems = [...(editingTemplate.items || [])];
      newItems.splice(index, 1);
      setEditingTemplate(prev => ({ ...prev, items: newItems }));
  };
  
  // --- Script Handlers ---
  const handleNewScript = () => {
      setEditingScript({
          id: '',
          name: '',
          description: '',
          language: 'bash',
          code: '#!/bin/bash\n\n# Digite seu script aqui...',
          parameters: []
      });
      setShowScriptModal(true);
  };

  const handleEditScript = (script: ExternalScript) => {
      setEditingScript({ ...script });
      setShowScriptModal(true);
  };

  const handleSaveScript = () => {
      if (!editingScript.name || !editingScript.code) return;
      
      const newScript = editingScript as ExternalScript;
      if (!newScript.id) {
          newScript.id = `s-${Date.now()}`;
          setScripts(prev => [...prev, newScript]);
      } else {
          setScripts(prev => prev.map(s => s.id === newScript.id ? newScript : s));
      }
      setShowScriptModal(false);
  };

  // --- Import Simulation ---

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setIsImporting(true);
      setImportLogs(['> Inicializando importador Zabbix YAML/XML...', `> Lendo arquivo: ${file.name}`]);

      // Simulation sequence for "Zabbix Export" parsing
      setTimeout(() => addLog('> Detectado formato Zabbix Export v7.0'), 600);
      setTimeout(() => addLog('> Analisando grupos de templates: "Next", "Templates"...'), 1200);
      setTimeout(() => addLog('> Encontrado template: "NEXT_OLT_HUAWEI_PON_HD"'), 1800);
      setTimeout(() => addLog('  [INFO] Importando Regra de Descoberta: "Descoberta de Fans"'), 2400);
      setTimeout(() => addLog('  [INFO] Importando Protótipo: "Fan {#SNMPINDEX}: Status"'), 2500);
      setTimeout(() => addLog('  [INFO] Importando Protótipo: "Fan {#SNMPINDEX}: Temperatura"'), 2600);
      setTimeout(() => addLog('  [INFO] Importando Regra de Descoberta: "Descoberta de PONs Aux"'), 3000);
      setTimeout(() => addLog('> Encontrado template: "Next_OLT_HUAWEI_ Versao 1.0"'), 3500);
      setTimeout(() => addLog('> Encontrado template: "NEX_PON_OLT HUAWEI"'), 4000);
      
      setTimeout(() => {
          addLog('> Validação de OIDs e MIBs completa.');
          addLog('> Importação concluída com sucesso. 4 Templates adicionados.');
          
          // MOCKED RESULT based on the user's YAML provided
          // ... (Keep existing mocked result logic)
          
          setIsImporting(false);
      }, 5000);
  };

  const addLog = (msg: string) => {
      setImportLogs(prev => [...prev, msg]);
  };

  const closeImportModal = () => {
      setShowImportModal(false);
      setImportLogs([]);
      setIsImporting(false);
  };

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto h-[calc(100vh-64px)] flex flex-col">
       {/* Header */}
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-2xl font-bold text-white flex items-center gap-2">
             <FileCode className="text-purple-500" /> Templates & Automação
           </h1>
           <p className="text-gray-400 text-sm mt-1">Gerencie mapeamentos SNMP e Scripts Externos de Coleta</p>
        </div>
        
        <div className="flex gap-3">
             {activeMainTab === 'templates' ? (
                <>
                    <button 
                        onClick={() => setShowImportModal(true)}
                        className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-colors border border-slate-700"
                    >
                        <Upload size={16} className="text-orange-400"/> Importar Template / MIB
                    </button>
                    <button 
                        onClick={handleNewTemplate}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-colors shadow-lg shadow-purple-900/20"
                    >
                        <Plus size={16} /> Novo Template
                    </button>
                </>
             ) : (
                <button 
                    onClick={handleNewScript}
                    className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-colors shadow-lg shadow-cyan-900/20"
                >
                    <Plus size={16} /> Novo Script
                </button>
             )}
        </div>
      </div>
      
      {/* Main Tabs Navigation */}
      <div className="flex border-b border-slate-700">
         <button 
            onClick={() => setActiveMainTab('templates')}
            className={`px-6 py-3 text-sm font-bold uppercase transition-colors border-b-2 flex items-center gap-2 ${activeMainTab === 'templates' ? 'text-purple-400 border-purple-500 bg-purple-900/10' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
         >
            <List size={16}/> Templates SNMP
         </button>
         <button 
            onClick={() => setActiveMainTab('scripts')}
            className={`px-6 py-3 text-sm font-bold uppercase transition-colors border-b-2 flex items-center gap-2 ${activeMainTab === 'scripts' ? 'text-cyan-400 border-cyan-500 bg-cyan-900/10' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
         >
            <Code size={16}/> Scripts Externos
         </button>
      </div>

      {activeMainTab === 'templates' && (
      <div className="flex flex-1 gap-6 overflow-hidden">
        {/* Left: Template List */}
        <div className="w-1/3 flex flex-col glass-card rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-700/50 bg-slate-900/30">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" size={16} />
                    <input 
                        type="text" 
                        placeholder="Buscar templates..." 
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:border-purple-500 outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {filteredTemplates.map(t => (
                    <div 
                        key={t.id}
                        onClick={() => setSelectedTemplate(t)}
                        className={`p-3 rounded-lg cursor-pointer transition-colors border group relative ${selectedTemplate?.id === t.id ? 'bg-purple-900/20 border-purple-500' : 'bg-slate-800/50 border-transparent hover:bg-slate-800 hover:border-slate-600'}`}
                    >
                        <div className="flex justify-between items-start mb-1">
                            <span className="font-bold text-slate-200 text-sm">{t.name}</span>
                            <span className="text-[10px] bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded">{t.vendor}</span>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-2">{t.description}</p>
                        <div className="mt-2 flex gap-3 text-[10px] text-purple-400 font-mono">
                            <span className="flex items-center gap-1"><List size={10} /> {t.items.length} itens</span>
                            {(t.discoveryRules?.length || 0) > 0 && (
                               <span className="flex items-center gap-1 text-orange-400"><Layers size={10} /> {t.discoveryRules?.length} LLDs</span>
                            )}
                        </div>
                        
                        {/* Hover Actions */}
                        <div className="absolute top-2 right-2 hidden group-hover:flex gap-1 bg-slate-900/80 rounded p-1">
                             <button onClick={(e) => { e.stopPropagation(); handleEditTemplate(t); }} className="p-1 hover:text-white text-slate-400"><FileCode size={12}/></button>
                             <button onClick={(e) => { e.stopPropagation(); handleDeleteTemplate(t.id); }} className="p-1 hover:text-red-400 text-slate-400"><Trash2 size={12}/></button>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Right: Template Details */}
        <div className="flex-1 glass-card rounded-xl overflow-hidden flex flex-col">
            {selectedTemplate ? (
                <>
                    <div className="p-6 border-b border-slate-700/50 bg-slate-900/30 flex justify-between items-start">
                        <div>
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                {selectedTemplate.name}
                                <span className="text-xs font-normal text-slate-400 bg-slate-800 px-2 py-1 rounded border border-slate-700">ID: {selectedTemplate.id}</span>
                            </h2>
                            <p className="text-sm text-slate-400 mt-1">{selectedTemplate.description}</p>
                        </div>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => handleEditTemplate(selectedTemplate)} 
                                className="text-xs flex items-center gap-1 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded border border-slate-700 text-slate-300 transition-colors"
                            >
                                <FileCode size={14}/> Editar
                            </button>
                            <button className="text-xs flex items-center gap-1 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded border border-slate-700 text-slate-300 transition-colors">
                                <Download size={14}/> Exportar
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-6">
                        
                        {/* Standard Items */}
                        <div>
                           <h4 className="text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-2">
                             <List size={14} /> Itens de Coleta (Standard)
                           </h4>
                           <div className="border border-slate-700 rounded-lg overflow-hidden">
                              <table className="w-full text-left text-sm text-slate-400">
                                <thead className="bg-slate-950/50 text-xs uppercase font-medium text-slate-500">
                                    <tr>
                                        <th className="px-4 py-2">Nome</th>
                                        <th className="px-4 py-2">Chave (Key)</th>
                                        <th className="px-4 py-2">Fonte / Método</th>
                                        <th className="px-4 py-2">OID / Argumentos</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/50">
                                    {selectedTemplate.items.map((item, idx) => (
                                        <tr key={idx} className="hover:bg-slate-800/30">
                                            <td className="px-4 py-2 font-medium text-slate-200">{item.name}</td>
                                            <td className="px-4 py-2 font-mono text-xs text-purple-400">{item.key}</td>
                                            <td className="px-4 py-2 text-xs">
                                                {item.method === 'SCRIPT' ? (
                                                    <span className="bg-cyan-900/30 text-cyan-400 px-1.5 py-0.5 rounded border border-cyan-800">Script Externo</span>
                                                ) : (
                                                    <span className="bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded border border-slate-700">SNMP OID</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-2 font-mono text-xs text-slate-500 truncate max-w-[200px]" title={item.oid}>{item.oid}</td>
                                        </tr>
                                    ))}
                                    {selectedTemplate.items.length === 0 && (
                                        <tr><td colSpan={4} className="px-4 py-4 text-center text-slate-600 text-xs italic">Nenhum item estático.</td></tr>
                                    )}
                                </tbody>
                              </table>
                           </div>
                        </div>

                        {/* Discovery Rules */}
                        <div>
                           <h4 className="text-xs font-bold text-orange-500 uppercase mb-2 flex items-center gap-2">
                             <Layers size={14} /> Regras de Descoberta (LLD)
                           </h4>
                           {selectedTemplate.discoveryRules && selectedTemplate.discoveryRules.length > 0 ? (
                               <div className="space-y-4">
                                   {selectedTemplate.discoveryRules.map((rule, i) => (
                                       <div key={i} className="bg-slate-900/50 border border-slate-800 rounded-lg p-3">
                                           <div className="flex justify-between items-center mb-2">
                                              <div>
                                                 <div className="text-sm font-bold text-slate-200">{rule.name}</div>
                                                 <div className="text-xs font-mono text-slate-500">{rule.oid}</div>
                                              </div>
                                              <span className="text-[10px] bg-orange-900/20 text-orange-400 px-2 py-0.5 rounded border border-orange-900/30">LLD Rule</span>
                                           </div>
                                           
                                           <div className="ml-4 mt-3 border-l-2 border-slate-700 pl-3">
                                               <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Protótipos de Item</div>
                                               <ul className="space-y-1">
                                                  {rule.itemPrototypes.map((proto, j) => (
                                                      <li key={j} className="text-xs text-slate-400 flex items-center gap-2">
                                                         <Box size={10} className="text-purple-500" />
                                                         <span>{proto.name}</span>
                                                         <span className="font-mono text-slate-600 text-[10px]">{proto.oid}</span>
                                                      </li>
                                                  ))}
                                               </ul>
                                           </div>
                                       </div>
                                   ))}
                               </div>
                           ) : (
                               <div className="p-4 border border-slate-700 border-dashed rounded-lg text-center text-slate-600 text-xs italic">
                                   Nenhuma regra de descoberta (LLD) encontrada.
                               </div>
                           )}
                        </div>
                    </div>
                </>
            ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-4">
                    <Database size={48} className="opacity-20" />
                    <p>Selecione um template para visualizar os detalhes e OIDs.</p>
                </div>
            )}
        </div>
      </div>
      )}

      {/* SCRIPTS TAB */}
      {activeMainTab === 'scripts' && (
          <div className="flex flex-1 gap-6 overflow-hidden">
             {/* Left List */}
             <div className="w-1/3 flex flex-col glass-card rounded-xl overflow-hidden">
                <div className="p-4 border-b border-slate-700/50 bg-slate-900/30">
                   <h3 className="font-bold text-slate-300">Scripts Disponíveis</h3>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                   {scripts.map(script => (
                       <div 
                         key={script.id} 
                         onClick={() => setSelectedScript(script)}
                         className={`p-3 rounded-lg cursor-pointer border group ${selectedScript?.id === script.id ? 'bg-cyan-900/20 border-cyan-500' : 'bg-slate-800/50 border-transparent hover:border-slate-600'}`}
                       >
                           <div className="flex justify-between items-start mb-1">
                               <div className="font-bold text-slate-200 text-sm">{script.name}</div>
                               <div className="text-[10px] bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded font-mono uppercase">{script.language}</div>
                           </div>
                           <p className="text-xs text-slate-500 line-clamp-2">{script.description}</p>
                           <div className="absolute top-2 right-2 hidden group-hover:block">
                               <button onClick={(e) => { e.stopPropagation(); handleEditScript(script); }} className="p-1 hover:text-white text-slate-400"><FileCode size={12}/></button>
                           </div>
                       </div>
                   ))}
                </div>
             </div>

             {/* Right Editor Preview */}
             <div className="flex-1 glass-card rounded-xl overflow-hidden flex flex-col bg-slate-950">
                 {selectedScript ? (
                     <>
                        <div className="p-4 border-b border-slate-800 bg-slate-900 flex justify-between items-center">
                            <div>
                                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                    <Terminal size={18} className="text-green-500"/> {selectedScript.name}
                                </h2>
                                <div className="flex gap-2 text-xs text-slate-500 mt-1 font-mono">
                                    <span>ID: {selectedScript.id}</span>
                                    <span>|</span>
                                    <span>Parâmetros: {selectedScript.parameters.join(', ')}</span>
                                </div>
                            </div>
                            <button onClick={() => handleEditScript(selectedScript)} className="text-xs bg-cyan-600 hover:bg-cyan-500 text-white px-3 py-1.5 rounded flex items-center gap-1">
                                <Code size={12}/> Editar Código
                            </button>
                        </div>
                        <div className="flex-1 p-4 overflow-auto custom-scrollbar bg-black/50">
                            <pre className="font-mono text-xs text-green-400 whitespace-pre-wrap">{selectedScript.code}</pre>
                        </div>
                     </>
                 ) : (
                     <div className="flex flex-col items-center justify-center h-full text-slate-600">
                         <Terminal size={48} className="opacity-20 mb-4"/>
                         <p>Selecione um script para visualizar o código.</p>
                     </div>
                 )}
             </div>
          </div>
      )}

      {/* --- MODAL: EDIT / CREATE TEMPLATE --- */}
      {showEditModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="glass-card w-full max-w-5xl rounded-xl flex flex-col max-h-[90vh] shadow-2xl border border-slate-600 animate-in zoom-in-95">
                  <div className="p-4 border-b border-slate-700 bg-slate-900 flex justify-between items-center">
                      <h3 className="text-white font-bold flex items-center gap-2">
                          {editingTemplate.id ? 'Editar Template' : 'Novo Template SNMP'}
                      </h3>
                      <button onClick={() => setShowEditModal(false)} className="text-slate-500 hover:text-white"><X size={20}/></button>
                  </div>
                  
                  <div className="p-6 overflow-y-auto flex-1 custom-scrollbar space-y-6">
                      {/* General Info */}
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nome do Template *</label>
                              <input 
                                  type="text" 
                                  className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white focus:border-purple-500 outline-none"
                                  value={editingTemplate.name}
                                  onChange={e => setEditingTemplate({...editingTemplate, name: e.target.value})}
                              />
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Fabricante (Vendor)</label>
                              <input 
                                  type="text" 
                                  className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white focus:border-purple-500 outline-none"
                                  value={editingTemplate.vendor}
                                  onChange={e => setEditingTemplate({...editingTemplate, vendor: e.target.value})}
                              />
                          </div>
                          <div className="col-span-2">
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Descrição</label>
                              <input 
                                  type="text" 
                                  className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white focus:border-purple-500 outline-none"
                                  value={editingTemplate.description}
                                  onChange={e => setEditingTemplate({...editingTemplate, description: e.target.value})}
                              />
                          </div>
                      </div>

                      {/* Tabs */}
                      <div className="flex border-b border-slate-700">
                          <button 
                             onClick={() => setActiveTab('items')}
                             className={`px-4 py-2 text-xs font-bold uppercase transition-colors border-b-2 ${activeTab === 'items' ? 'text-purple-400 border-purple-500' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
                          >
                             Itens de Coleta
                          </button>
                          <button 
                             onClick={() => setActiveTab('discovery')}
                             className={`px-4 py-2 text-xs font-bold uppercase transition-colors border-b-2 ${activeTab === 'discovery' ? 'text-orange-400 border-orange-500' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
                          >
                             Descoberta (LLD)
                          </button>
                      </div>

                      {/* Items List */}
                      {activeTab === 'items' && (
                        <div>
                          <div className="flex justify-between items-center mb-2 mt-2">
                              <h4 className="text-xs font-bold text-slate-400 uppercase">Itens Configurados</h4>
                              <button onClick={addItemRow} className="text-xs bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded border border-slate-700 text-white flex items-center gap-1">
                                  <Plus size={12}/> Adicionar Item
                              </button>
                          </div>
                          <div className="bg-slate-900/50 rounded border border-slate-700 overflow-hidden">
                              <table className="w-full text-left text-xs">
                                  <thead className="bg-slate-800 text-slate-400">
                                      <tr>
                                          <th className="p-2 w-32">Fonte</th>
                                          <th className="p-2">Nome</th>
                                          <th className="p-2">Chave (Key)</th>
                                          <th className="p-2">OID / Argumentos do Script</th>
                                          <th className="p-2 w-24">Tipo</th>
                                          <th className="p-2 w-20">Unidade</th>
                                          <th className="p-2 w-10"></th>
                                      </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-800">
                                      {editingTemplate.items?.map((item, idx) => (
                                          <tr key={idx}>
                                              <td className="p-2">
                                                  <select 
                                                    value={item.method || 'SNMP'} 
                                                    onChange={e => updateItemRow(idx, 'method', e.target.value)} 
                                                    className={`w-full rounded text-xs border-none outline-none py-1 px-1 ${item.method === 'SCRIPT' ? 'bg-cyan-900 text-cyan-200' : 'bg-slate-800 text-slate-300'}`}
                                                  >
                                                      <option value="SNMP">SNMP OID</option>
                                                      <option value="SCRIPT">Ext. Script</option>
                                                  </select>
                                                  {item.method === 'SCRIPT' && (
                                                      <select 
                                                        value={item.scriptId || ''}
                                                        onChange={e => updateItemRow(idx, 'scriptId', e.target.value)}
                                                        className="w-full mt-1 bg-slate-950 text-[10px] text-slate-400 rounded border border-slate-700"
                                                      >
                                                          <option value="">Selecione Script...</option>
                                                          {scripts.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                                      </select>
                                                  )}
                                              </td>
                                              <td className="p-2">
                                                  <input type="text" value={item.name} onChange={e => updateItemRow(idx, 'name', e.target.value)} className="w-full bg-transparent outline-none text-slate-200 placeholder-slate-700" placeholder="Nome do Item"/>
                                              </td>
                                              <td className="p-2">
                                                  <input type="text" value={item.key} onChange={e => updateItemRow(idx, 'key', e.target.value)} className="w-full bg-transparent outline-none text-slate-200 font-mono placeholder-slate-700" placeholder="sys.cpu"/>
                                              </td>
                                              <td className="p-2">
                                                  <input 
                                                    type="text" 
                                                    value={item.oid} 
                                                    onChange={e => updateItemRow(idx, 'oid', e.target.value)} 
                                                    className={`w-full bg-transparent outline-none font-mono placeholder-slate-700 ${item.method === 'SCRIPT' ? 'text-cyan-400' : 'text-slate-200'}`} 
                                                    placeholder={item.method === 'SCRIPT' ? 'ex: $1 $2 (Args)' : '.1.3.6.1...'}
                                                  />
                                              </td>
                                              <td className="p-2">
                                                  <select value={item.type} onChange={e => updateItemRow(idx, 'type', e.target.value)} className="bg-slate-800 rounded text-slate-300 border-none outline-none text-xs">
                                                      <option value="numeric">Num</option>
                                                      <option value="string">Str</option>
                                                      <option value="text">Txt</option>
                                                  </select>
                                              </td>
                                              <td className="p-2">
                                                  <input type="text" value={item.unit} onChange={e => updateItemRow(idx, 'unit', e.target.value)} className="w-full bg-transparent outline-none text-slate-200 placeholder-slate-700" placeholder="%"/>
                                              </td>
                                              <td className="p-2 text-center">
                                                  <button onClick={() => removeItemRow(idx)} className="text-slate-600 hover:text-red-400"><Trash2 size={12}/></button>
                                              </td>
                                          </tr>
                                      ))}
                                  </tbody>
                              </table>
                              {(!editingTemplate.items || editingTemplate.items.length === 0) && (
                                  <div className="p-4 text-center text-slate-600 italic">Nenhum item configurado.</div>
                              )}
                          </div>
                        </div>
                      )}
                      
                      {activeTab === 'discovery' && (
                         <div className="text-center py-8 text-slate-500 border border-dashed border-slate-700 rounded-lg">
                            <Layers size={32} className="mx-auto mb-2 opacity-50"/>
                            <p>Edição de Regras de Descoberta (LLD) via UI disponível em breve.</p>
                            <p className="text-xs">Use a importação YAML/XML para carregar regras complexas.</p>
                            
                            {/* Simple Viewer for existing rules */}
                            {editingTemplate.discoveryRules && editingTemplate.discoveryRules.length > 0 && (
                               <div className="mt-4 text-left max-w-lg mx-auto bg-slate-900 p-4 rounded text-xs">
                                  <div className="font-bold text-slate-400 mb-2">Regras Atuais:</div>
                                  <ul className="list-disc pl-4 space-y-1">
                                    {editingTemplate.discoveryRules.map((r, i) => (
                                       <li key={i}>{r.name} ({r.itemPrototypes.length} protótipos)</li>
                                    ))}
                                  </ul>
                               </div>
                            )}
                         </div>
                      )}

                  </div>

                  <div className="p-4 border-t border-slate-700 bg-slate-900 flex justify-end gap-3">
                      <button onClick={() => setShowEditModal(false)} className="px-4 py-2 text-slate-400 hover:text-white text-sm">Cancelar</button>
                      <button onClick={handleSaveTemplate} className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded text-sm font-bold flex items-center gap-2">
                          <Save size={16} /> Salvar Template
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* --- MODAL: EDIT SCRIPT --- */}
      {showScriptModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-4xl rounded-xl flex flex-col h-[80vh] shadow-2xl border border-slate-600 animate-in zoom-in-95">
                <div className="p-4 border-b border-slate-700 bg-slate-900 flex justify-between items-center">
                    <h3 className="text-white font-bold flex items-center gap-2">
                        {editingScript.id ? 'Editar Script' : 'Novo Script de Coleta'}
                    </h3>
                    <button onClick={() => setShowScriptModal(false)} className="text-slate-500 hover:text-white"><X size={20}/></button>
                </div>
                
                <div className="flex flex-1 overflow-hidden">
                    {/* Settings Sidebar */}
                    <div className="w-64 bg-slate-900/50 border-r border-slate-800 p-4 space-y-4 overflow-y-auto">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nome do Script</label>
                            <input 
                                type="text" 
                                className="w-full bg-slate-800 border border-slate-600 rounded px-2 py-1.5 text-white text-sm focus:border-cyan-500 outline-none"
                                value={editingScript.name}
                                onChange={e => setEditingScript({...editingScript, name: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Linguagem</label>
                            <select 
                                className="w-full bg-slate-800 border border-slate-600 rounded px-2 py-1.5 text-white text-sm focus:border-cyan-500 outline-none"
                                value={editingScript.language}
                                onChange={e => setEditingScript({...editingScript, language: e.target.value as any})}
                            >
                                <option value="bash">Bash Shell</option>
                                <option value="python">Python 3</option>
                                <option value="perl">Perl</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Descrição</label>
                            <textarea 
                                className="w-full bg-slate-800 border border-slate-600 rounded px-2 py-1.5 text-white text-sm focus:border-cyan-500 outline-none h-24"
                                value={editingScript.description}
                                onChange={e => setEditingScript({...editingScript, description: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Parâmetros (Docs)</label>
                            <div className="bg-slate-800 p-2 rounded text-xs text-slate-400">
                                {editingScript.parameters?.length === 0 && <span className="italic">Nenhum parâmetro definido</span>}
                                {editingScript.parameters?.map((p, i) => (
                                    <div key={i} className="flex justify-between border-b border-slate-700 last:border-0 py-1">
                                        <span>$1: {p}</span>
                                        <button 
                                            onClick={() => setEditingScript(prev => ({...prev, parameters: prev.parameters?.filter((_, idx) => idx !== i)}))}
                                            className="text-red-500 hover:text-white"
                                        >
                                            <Trash2 size={10}/>
                                        </button>
                                    </div>
                                ))}
                                <div className="mt-2 flex gap-1">
                                    <input type="text" placeholder="Novo Param..." className="bg-slate-900 border border-slate-700 rounded px-1 w-full" id="newParamInput" />
                                    <button 
                                        onClick={() => {
                                            const input = document.getElementById('newParamInput') as HTMLInputElement;
                                            if(input.value) {
                                                setEditingScript(prev => ({...prev, parameters: [...(prev.parameters || []), input.value]}));
                                                input.value = '';
                                            }
                                        }}
                                        className="bg-cyan-900 text-cyan-400 px-2 rounded"
                                    >
                                        <Plus size={12}/>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Code Editor */}
                    <div className="flex-1 flex flex-col bg-slate-950">
                        <div className="bg-black/40 border-b border-slate-800 px-4 py-1 text-xs text-slate-500 flex justify-between">
                             <span>editor_mode: {editingScript.language}</span>
                             <span>lines: {editingScript.code?.split('\n').length}</span>
                        </div>
                        <textarea 
                            className="flex-1 w-full bg-[#0d1117] text-gray-300 font-mono text-sm p-4 outline-none resize-none"
                            value={editingScript.code}
                            onChange={e => setEditingScript({...editingScript, code: e.target.value})}
                            spellCheck={false}
                        />
                    </div>
                </div>

                <div className="p-4 border-t border-slate-700 bg-slate-900 flex justify-end gap-3">
                    <button onClick={() => setShowScriptModal(false)} className="px-4 py-2 text-slate-400 hover:text-white text-sm">Cancelar</button>
                    <button onClick={handleSaveScript} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-sm font-bold flex items-center gap-2">
                        <Save size={16} /> Salvar Script
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* --- MODAL: IMPORT SIMULATION --- */}
      {showImportModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="glass-card w-full max-w-lg rounded-xl flex flex-col shadow-2xl border border-slate-600 animate-in zoom-in-95 overflow-hidden">
                  <div className="p-4 border-b border-slate-700 bg-slate-900 flex justify-between items-center">
                      <h3 className="text-white font-bold flex items-center gap-2">
                          <Upload size={18} className="text-orange-400"/> Importar MIB / Template
                      </h3>
                      {!isImporting && <button onClick={closeImportModal} className="text-slate-500 hover:text-white"><X size={20}/></button>}
                  </div>

                  <div className="p-6 space-y-6">
                      {!isImporting && importLogs.length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-8 border-2 border-dashed border-slate-700 rounded-lg hover:bg-slate-800/30 transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                              <FileText size={48} className="text-slate-600 mb-4"/>
                              <p className="text-slate-300 font-medium">Clique para selecionar arquivo</p>
                              <p className="text-xs text-slate-500 mt-1">Suporta: .yaml (Zabbix), .xml, .mib</p>
                              <input 
                                  type="file" 
                                  ref={fileInputRef} 
                                  className="hidden" 
                                  accept=".xml,.mib,.txt,.yaml"
                                  onChange={handleFileUpload}
                              />
                          </div>
                      ) : (
                          <div className="bg-black border border-slate-700 rounded-lg p-4 font-mono text-xs h-64 overflow-y-auto shadow-inner">
                              <div className="flex items-center gap-2 text-slate-400 border-b border-slate-800 pb-2 mb-2">
                                  <Terminal size={12}/> System Import Process
                              </div>
                              {importLogs.map((log, i) => (
                                  <div key={i} className="mb-1 text-green-400 animate-in fade-in slide-in-from-left-2 duration-300">
                                      {log}
                                  </div>
                              ))}
                              {isImporting && (
                                  <div className="animate-pulse text-cyan-500 mt-2">_ Processando...</div>
                              )}
                              {!isImporting && importLogs.length > 0 && (
                                  <div className="mt-4 text-white font-bold flex items-center gap-2">
                                      <CheckCircle size={14} className="text-green-500"/> Processo Finalizado.
                                  </div>
                              )}
                          </div>
                      )}
                  </div>

                  <div className="p-4 border-t border-slate-700 bg-slate-900 flex justify-end">
                      {!isImporting && importLogs.length > 0 ? (
                           <button onClick={closeImportModal} className="px-6 py-2 bg-green-600 hover:bg-green-500 text-white rounded text-sm font-bold">
                               Concluir
                           </button>
                      ) : !isImporting ? (
                          <button onClick={closeImportModal} className="px-4 py-2 text-slate-400 hover:text-white text-sm">Cancelar</button>
                      ) : null}
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};

export default Templates;