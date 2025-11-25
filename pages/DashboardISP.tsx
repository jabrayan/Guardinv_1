
import React, { useState } from 'react';
import ConfigurableChart from '../components/ConfigurableChart';
import WidgetText from '../components/WidgetText';
import { Dashboard, DashboardWidget, MetricPoint } from '../types';
import { MOCK_HOSTS, AVAILABLE_METRICS, TRAFFIC_METRICS } from '../constants';
import { Layout, Plus, Edit3, Trash2, Check, X, BarChart2, Save, Grid, LayoutDashboard, ArrowLeft, Monitor, Globe, Router, Radio, Users, Server, Box, Hash, Type, Palette } from 'lucide-react';

// Helper to generate mock data
const getMockDataForMetric = (metricId: string): MetricPoint[] => {
    const baseData = [...TRAFFIC_METRICS];
    if (metricId.includes('cpu')) return baseData.map(p => ({ time: p.time, value: Math.floor(Math.random() * 60) + 20 }));
    if (metricId.includes('temp')) return baseData.map(p => ({ time: p.time, value: Math.floor(Math.random() * 20) + 40 }));
    if (metricId.includes('Errors')) return baseData.map(p => ({ time: p.time, value: Math.random() > 0.8 ? Math.floor(Math.random() * 100) : 0 }));
    return baseData.map(p => ({ time: p.time, value: Math.floor(p.value * (0.5 + Math.random())) }));
};

// --- MOCK DASHBOARDS ---
const MOCK_DASHBOARDS: Dashboard[] = [
    {
        id: 'd1',
        title: 'OLT HUAWEI',
        category: 'Acesso',
        icon: 'Radio',
        widgets: [
            // Top Row Stats (Big Numbers)
            { id: 'w1', type: 'stat', layout: { w: 'quarter', h: 150 }, statConfig: { title: 'ONUs ONLINE', value: 610, color: '#166534' } }, // Green
            { id: 'w2', type: 'stat', layout: { w: 'quarter', h: 150 }, statConfig: { title: 'ONUs AUTORIZADAS', value: 872, color: '#1e3a8a' } }, // Blue
            { id: 'w3', type: 'stat', layout: { w: 'quarter', h: 150 }, statConfig: { title: 'ONUs OFFLINE', value: 262, color: '#991b1b' } }, // Red
            { id: 'w4', type: 'stat', layout: { w: 'quarter', h: 150 }, statConfig: { title: 'Uptime', value: '297d', subValue: '12:18:48', color: '#065f46' } }, // Emerald
            
            // Middle Row Charts
            {
                id: 'w5', type: 'chart', layout: { w: 'half', h: 300 },
                chartConfig: { hostId: 'h1', metricId: 'ifInOctets', title: 'Download GPON (Total)', color: '#f59e0b', type: 'area', curveType: 'monotone', strokeWidth: 2, showGrid: true, fillOpacity: 0.6 }
            },
            {
                id: 'w6', type: 'chart', layout: { w: 'half', h: 300 },
                chartConfig: { hostId: 'h1', metricId: 'ifOutOctets', title: 'Upload GPON (Total)', color: '#8b5cf6', type: 'area', curveType: 'monotone', strokeWidth: 2, showGrid: true, fillOpacity: 0.6 }
            }
        ]
    },
    {
        id: 'd2',
        title: 'Visão Geral Rede',
        category: 'Core',
        icon: 'Globe',
        widgets: [
            {
                id: 'w7', type: 'chart', layout: { w: 'full', h: 400 },
                chartConfig: { hostId: 'h1', metricId: 'ifInOctets', title: 'Tráfego Backbone Total', color: '#0ea5e9', type: 'area', curveType: 'step', strokeWidth: 2, showGrid: true, fillOpacity: 0.5 }
            }
        ]
    },
    { 
        id: 'd-showcase', 
        title: 'Grafana Showcase', 
        category: 'Demo', 
        icon: 'Palette', 
        widgets: [
            { 
                id: 'w-text', type: 'text', layout: { w: 'third', h: 250 },
                textConfig: { title: 'Instruções NOC', content: '# Alerta Importante\nMonitorar **Link Principal** entre 18h e 22h.\n\n- Verificar logs BGP\n- Checar rotas IPv6' }
            },
            {
                id: 'w-gauge', type: 'chart', layout: { w: 'third', h: 250 },
                chartConfig: { hostId: 'h1', metricId: 'cpuLoad', title: 'CPU Core 01 (Gauge)', color: '#ef4444', type: 'gauge', curveType: 'monotone', strokeWidth: 2, showGrid: false, fillOpacity: 1, max: 100 }
            },
            {
                id: 'w-pie', type: 'chart', layout: { w: 'third', h: 250 },
                chartConfig: { hostId: 'h1', metricId: 'ifInOctets', title: 'Distribuição Protocolos', color: '#8b5cf6', type: 'pie', curveType: 'monotone', strokeWidth: 2, showGrid: false, fillOpacity: 1 }
            },
            {
                id: 'w-bargauge', type: 'chart', layout: { w: 'half', h: 300 },
                chartConfig: { hostId: 'h1', metricId: 'ifInOctets', title: 'Consumo por Interface (Bar Gauge)', color: '#0ea5e9', type: 'bargauge', curveType: 'monotone', strokeWidth: 2, showGrid: false, fillOpacity: 1, max: 1000 }
            },
            {
                id: 'w-table', type: 'chart', layout: { w: 'half', h: 300 },
                chartConfig: { hostId: 'h1', metricId: 'ifErrors', title: 'Log de Erros (Table)', color: '#94a3b8', type: 'table', curveType: 'monotone', strokeWidth: 2, showGrid: false, fillOpacity: 1 }
            }
        ]
    },
    { id: 'd3', title: 'PPPoE SuperNet', category: 'Serviços', icon: 'Users', widgets: [] },
    { id: 'd4', title: 'BGP Supernet', category: 'Core', icon: 'Router', widgets: [] },
];

const DashboardISP: React.FC = () => {
    const [dashboards, setDashboards] = useState<Dashboard[]>(MOCK_DASHBOARDS);
    const [selectedDashboardId, setSelectedDashboardId] = useState<string | null>(null);
    const [isEditMode, setIsEditMode] = useState(false);
    
    // Modals
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showAddWidgetModal, setShowAddWidgetModal] = useState(false);

    // New Dashboard Form
    const [newDashTitle, setNewDashTitle] = useState('');
    const [newDashCategory, setNewDashCategory] = useState('');

    // New Widget Form
    const [newWidgetType, setNewWidgetType] = useState<'chart' | 'stat' | 'text'>('chart');
    const [chartConfigForm, setChartConfigForm] = useState<any>({ metric: AVAILABLE_METRICS[0].id, host: MOCK_HOSTS[0].id, type: 'area' });
    const [statConfigForm, setStatConfigForm] = useState<any>({ title: '', value: '', color: '#166534' });

    const selectedDashboard = dashboards.find(d => d.id === selectedDashboardId);

    // --- Handlers ---

    const handleCreateDashboard = () => {
        if (!newDashTitle) return;
        const newDash: Dashboard = {
            id: `d-${Date.now()}`,
            title: newDashTitle,
            category: newDashCategory || 'Geral',
            icon: 'LayoutDashboard',
            widgets: []
        };
        setDashboards([...dashboards, newDash]);
        setShowCreateModal(false);
        setNewDashTitle('');
    };

    const handleAddWidget = () => {
        if (!selectedDashboardId) return;
        
        let newWidget: DashboardWidget;
        
        if (newWidgetType === 'chart') {
            const metric = AVAILABLE_METRICS.find(m => m.id === chartConfigForm.metric);
            newWidget = {
                id: `w-${Date.now()}`,
                type: 'chart',
                layout: { w: 'half', h: 300 },
                chartConfig: {
                    hostId: chartConfigForm.host,
                    metricId: chartConfigForm.metric,
                    title: metric?.label || 'Novo Gráfico',
                    color: '#3b82f6',
                    type: chartConfigForm.type,
                    curveType: 'monotone',
                    strokeWidth: 2,
                    showGrid: true,
                    fillOpacity: 0.5,
                    // Defaults for specific types
                    max: chartConfigForm.type === 'gauge' || chartConfigForm.type === 'bargauge' ? 100 : undefined
                }
            };
        } else if (newWidgetType === 'stat') {
            newWidget = {
                id: `w-${Date.now()}`,
                type: 'stat',
                layout: { w: 'quarter', h: 150 },
                statConfig: {
                    title: statConfigForm.title || 'Nova Estatística',
                    value: statConfigForm.value || '0',
                    color: statConfigForm.color
                }
            };
        } else {
            // Text Widget
            newWidget = {
                id: `w-${Date.now()}`,
                type: 'text',
                layout: { w: 'third', h: 250 },
                textConfig: {
                    title: 'Novo Painel de Texto',
                    content: '# Digite seu markdown aqui\n- Item 1\n- Item 2'
                }
            };
        }

        setDashboards(prev => prev.map(d => {
            if (d.id === selectedDashboardId) {
                return { ...d, widgets: [...d.widgets, newWidget] };
            }
            return d;
        }));
        setShowAddWidgetModal(false);
    };

    const handleDeleteWidget = (widgetId: string) => {
        if (!selectedDashboardId) return;
        setDashboards(prev => prev.map(d => {
            if (d.id === selectedDashboardId) {
                return { ...d, widgets: d.widgets.filter(w => w.id !== widgetId) };
            }
            return d;
        }));
    };

    const handleUpdateTextWidget = (widgetId: string, newConfig: any) => {
        if (!selectedDashboardId) return;
        setDashboards(prev => prev.map(d => {
            if (d.id === selectedDashboardId) {
                return { ...d, widgets: d.widgets.map(w => w.id === widgetId ? { ...w, textConfig: newConfig } : w) };
            }
            return d;
        }));
    };

    // Helper to get Icon component
    const getIcon = (name: string) => {
        const icons: any = { Radio, Globe, Users, Router, Box, Server, LayoutDashboard, Palette };
        const Icon = icons[name] || LayoutDashboard;
        return <Icon size={24} />;
    };

    const getWidthClass = (w: string) => {
        switch (w) {
            case 'full': return 'col-span-1 md:col-span-2 xl:col-span-4';
            case 'half': return 'col-span-1 md:col-span-1 xl:col-span-2';
            case 'third': return 'col-span-1 md:col-span-1 xl:col-span-1.3'; // approx - using grid-cols-3 logic is hard in 4-col grid, so defaulting to larger
            case 'quarter': return 'col-span-1 md:col-span-1 xl:col-span-1';
            default: return 'col-span-2';
        }
    };

    // --- RENDER: HUB VIEW ---
    if (!selectedDashboardId) {
        return (
            <div className="p-8 min-h-screen bg-[url('https://grainy-gradients.vercel.app/noise.svg')]">
                <div className="max-w-7xl mx-auto space-y-8">
                    <div className="flex justify-between items-end">
                        <div>
                            <h1 className="text-4xl font-black text-white tracking-tight mb-2">Dashboards ISP</h1>
                            <p className="text-slate-400">Selecione um painel para visualizar ou gerenciar</p>
                        </div>
                        <button 
                            onClick={() => setShowCreateModal(true)}
                            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-900/20 transition-all transform hover:scale-105"
                        >
                            <Plus size={20}/> Novo Dashboard
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {dashboards.map(dash => (
                            <div 
                                key={dash.id}
                                onClick={() => setSelectedDashboardId(dash.id)}
                                className="group bg-slate-900/50 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-6 cursor-pointer transition-all hover:shadow-[0_0_20px_rgba(8,145,178,0.1)] hover:-translate-y-1 backdrop-blur-sm"
                            >
                                <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 group-hover:text-cyan-400 group-hover:bg-slate-800/80 transition-colors mb-4">
                                    {getIcon(dash.icon)}
                                </div>
                                <h3 className="text-lg font-bold text-slate-200 group-hover:text-white mb-1">{dash.title}</h3>
                                <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">{dash.category}</p>
                                <div className="mt-6 flex items-center justify-between text-slate-600 text-xs group-hover:text-slate-400">
                                    <span>{dash.widgets.length} widgets</span>
                                    <ArrowLeft className="rotate-180 opacity-0 group-hover:opacity-100 transition-opacity" size={16}/>
                                </div>
                            </div>
                        ))}
                        
                        {/* Add New Placeholder Card */}
                        <button 
                            onClick={() => setShowCreateModal(true)}
                            className="border-2 border-dashed border-slate-800 hover:border-slate-600 rounded-2xl p-6 flex flex-col items-center justify-center text-slate-600 hover:text-slate-400 transition-colors gap-3 min-h-[200px]"
                        >
                            <Plus size={32} />
                            <span className="font-medium">Criar Personalizado</span>
                        </button>
                    </div>
                </div>

                {/* Create Modal */}
                {showCreateModal && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 w-full max-w-md shadow-2xl">
                            <h3 className="text-xl font-bold text-white mb-4">Novo Dashboard</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Título</label>
                                    <input type="text" value={newDashTitle} onChange={e => setNewDashTitle(e.target.value)} className="w-full bg-slate-800 border-slate-700 rounded px-3 py-2 text-white focus:border-cyan-500 outline-none"/>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Categoria</label>
                                    <input type="text" value={newDashCategory} onChange={e => setNewDashCategory(e.target.value)} className="w-full bg-slate-800 border-slate-700 rounded px-3 py-2 text-white focus:border-cyan-500 outline-none" placeholder="Ex: Monitoramento"/>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button onClick={() => setShowCreateModal(false)} className="px-4 py-2 text-slate-400 hover:text-white">Cancelar</button>
                                <button onClick={handleCreateDashboard} className="px-4 py-2 bg-blue-600 text-white rounded font-bold">Criar</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // --- RENDER: DASHBOARD DETAIL VIEW ---
    return (
        <div className="flex flex-col h-screen bg-[#020617] overflow-hidden">
            {/* Toolbar */}
            <div className="bg-slate-900/80 border-b border-slate-800 p-4 flex items-center justify-between backdrop-blur-md z-10">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => setSelectedDashboardId(null)}
                        className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                    >
                        <ArrowLeft size={20}/>
                    </button>
                    <div>
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            {getIcon(selectedDashboard?.icon || '')} {selectedDashboard?.title}
                        </h2>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">{selectedDashboard?.category}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => setIsEditMode(!isEditMode)}
                        className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${isEditMode ? 'bg-yellow-600 text-white' : 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700'}`}
                    >
                        {isEditMode ? <Check size={16}/> : <Edit3 size={16}/>}
                        {isEditMode ? 'Finalizar' : 'Editar Layout'}
                    </button>
                    {isEditMode && (
                        <button 
                            onClick={() => setShowAddWidgetModal(true)}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-bold flex items-center gap-2 animate-in fade-in"
                        >
                            <Plus size={16}/> Adicionar Widget
                        </button>
                    )}
                </div>
            </div>

            {/* Dashboard Grid Canvas */}
            <div className="flex-1 overflow-y-auto p-6 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-100">
                <div className="max-w-[1920px] mx-auto grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                    {selectedDashboard?.widgets.map(widget => (
                        <div 
                            key={widget.id}
                            className={`${getWidthClass(widget.layout.w)} relative group transition-all`}
                            style={{ height: widget.layout.h }}
                        >
                            {/* Content Based on Type */}
                            {widget.type === 'chart' && widget.chartConfig ? (
                                <ConfigurableChart 
                                    initialConfig={widget.chartConfig}
                                    defaultData={getMockDataForMetric(widget.chartConfig.metricId)}
                                    className="h-full shadow-xl"
                                />
                            ) : widget.type === 'stat' && widget.statConfig ? (
                                <div 
                                    className="h-full rounded-xl p-6 flex flex-col justify-center relative overflow-hidden shadow-xl"
                                    style={{ backgroundColor: widget.statConfig.color }}
                                >
                                    <div className="relative z-10">
                                        <p className="text-white/80 text-xs font-bold uppercase tracking-wider mb-1">{widget.statConfig.title}</p>
                                        <div className="text-5xl font-black text-white tracking-tighter">
                                            {widget.statConfig.value}
                                        </div>
                                        {widget.statConfig.subValue && (
                                            <p className="text-white/60 text-sm font-mono mt-1">{widget.statConfig.subValue}</p>
                                        )}
                                    </div>
                                    {/* Decorative Background Icon */}
                                    <div className="absolute right-[-20px] bottom-[-20px] text-white/10">
                                        <Hash size={120} />
                                    </div>
                                </div>
                            ) : widget.type === 'text' && widget.textConfig ? (
                                <WidgetText 
                                    config={widget.textConfig}
                                    isEditing={isEditMode}
                                    onSave={(newConfig) => handleUpdateTextWidget(widget.id, newConfig)}
                                />
                            ) : null}

                            {/* Edit Overlay */}
                            {isEditMode && (
                                <div className={`absolute inset-0 bg-slate-900/80 backdrop-blur-sm rounded-xl border-2 border-yellow-500/50 flex items-center justify-center z-50 animate-in fade-in ${widget.type === 'text' ? 'pointer-events-none' : ''}`}>
                                    <button onClick={() => handleDeleteWidget(widget.id)} className="bg-red-600 text-white p-3 rounded-full hover:bg-red-500 shadow-lg pointer-events-auto">
                                        <Trash2 size={20}/>
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                    
                    {selectedDashboard?.widgets.length === 0 && (
                        <div className="col-span-full h-96 flex flex-col items-center justify-center text-slate-600 border-2 border-dashed border-slate-800 rounded-xl">
                            <LayoutDashboard size={64} className="opacity-20 mb-4"/>
                            <p>Dashboard vazio. Adicione widgets para começar.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Widget Modal */}
            {showAddWidgetModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 w-full max-w-lg shadow-2xl">
                        <h3 className="text-xl font-bold text-white mb-4">Adicionar Widget</h3>
                        
                        {/* Type Selector */}
                        <div className="flex gap-2 mb-6">
                            <button 
                                onClick={() => setNewWidgetType('chart')}
                                className={`flex-1 py-3 rounded-lg border text-xs font-bold uppercase flex flex-col items-center gap-1 ${newWidgetType === 'chart' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                            >
                                <BarChart2 size={16}/> Gráfico
                            </button>
                            <button 
                                onClick={() => setNewWidgetType('stat')}
                                className={`flex-1 py-3 rounded-lg border text-xs font-bold uppercase flex flex-col items-center gap-1 ${newWidgetType === 'stat' ? 'bg-green-600 border-green-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                            >
                                <Hash size={16}/> Stat Card
                            </button>
                            <button 
                                onClick={() => setNewWidgetType('text')}
                                className={`flex-1 py-3 rounded-lg border text-xs font-bold uppercase flex flex-col items-center gap-1 ${newWidgetType === 'text' ? 'bg-purple-600 border-purple-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                            >
                                <Type size={16}/> Texto / HTML
                            </button>
                        </div>

                        {/* Dynamic Form */}
                        {newWidgetType === 'chart' ? (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Métrica</label>
                                    <select className="w-full bg-slate-800 border-slate-700 rounded px-3 py-2 text-white" value={chartConfigForm.metric} onChange={e => setChartConfigForm({...chartConfigForm, metric: e.target.value})}>
                                        {AVAILABLE_METRICS.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Host</label>
                                    <select className="w-full bg-slate-800 border-slate-700 rounded px-3 py-2 text-white" value={chartConfigForm.host} onChange={e => setChartConfigForm({...chartConfigForm, host: e.target.value})}>
                                        {MOCK_HOSTS.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tipo Visual</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {['area', 'line', 'bar', 'pie', 'gauge', 'table'].map(t => (
                                            <button key={t} onClick={() => setChartConfigForm({...chartConfigForm, type: t})} className={`py-1.5 rounded text-[10px] uppercase font-bold border ${chartConfigForm.type === t ? 'bg-slate-700 text-white border-slate-500' : 'bg-slate-800 text-slate-500 border-transparent'}`}>{t}</button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : newWidgetType === 'stat' ? (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Título</label>
                                    <input type="text" className="w-full bg-slate-800 border-slate-700 rounded px-3 py-2 text-white" placeholder="Ex: ONUs ONLINE" value={statConfigForm.title} onChange={e => setStatConfigForm({...statConfigForm, title: e.target.value})}/>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Valor (Simulado)</label>
                                    <input type="text" className="w-full bg-slate-800 border-slate-700 rounded px-3 py-2 text-white" placeholder="Ex: 150" value={statConfigForm.value} onChange={e => setStatConfigForm({...statConfigForm, value: e.target.value})}/>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Cor de Fundo</label>
                                    <div className="flex gap-2">
                                        {['#166534', '#991b1b', '#1e3a8a', '#ca8a04', '#4c1d95'].map(c => (
                                            <button key={c} onClick={() => setStatConfigForm({...statConfigForm, color: c})} className={`w-8 h-8 rounded-full border-2 ${statConfigForm.color === c ? 'border-white shadow-lg scale-110' : 'border-transparent'}`} style={{backgroundColor: c}}/>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="p-4 bg-slate-800/50 rounded text-center text-slate-400 text-xs italic">
                                Um painel de texto padrão será criado. Você poderá editá-lo no modo de edição.
                            </div>
                        )}

                        <div className="flex justify-end gap-3 mt-6">
                            <button onClick={() => setShowAddWidgetModal(false)} className="px-4 py-2 text-slate-400 hover:text-white">Cancelar</button>
                            <button onClick={handleAddWidget} className="px-4 py-2 bg-blue-600 text-white rounded font-bold">Adicionar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardISP;
