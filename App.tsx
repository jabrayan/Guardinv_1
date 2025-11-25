
import React, { useState } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Hosts from './pages/Hosts';
import Users from './pages/Users';
import AiAssistant from './pages/AiAssistant';
import WarRoom from './pages/WarRoom';
import Flows from './pages/Flows';
import DDoS from './pages/DDoS';
import Maps from './pages/Maps';
import Templates from './pages/Templates';
import DashboardISP from './pages/DashboardISP';
import Reports from './pages/Reports';
import NextChatWidget from './components/NextChatWidget';
import { 
  LayoutDashboard, 
  Server, 
  Settings, 
  Bell, 
  Map, 
  Menu, 
  X,
  Search,
  User,
  LogOut,
  Database,
  BarChart3,
  ShieldAlert,
  Activity,
  Network,
  Users as UsersIcon,
  Bot,
  Zap,
  Shield,
  FileCode
} from 'lucide-react';

const Sidebar = ({ isOpen, setIsOpen }: { isOpen: boolean, setIsOpen: (v: boolean) => void }) => {
  const location = useLocation();
  const activeClass = "bg-cyan-900/20 text-cyan-400 border-r-2 border-cyan-500";
  const inactiveClass = "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 transition-colors";

  const navItems = [
    { name: 'Painel NOC', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Next AI', path: '/ai-analyst', icon: <Bot size={20} className="text-cyan-400" /> },
    { name: 'Sala de Guerra', path: '/war-room', icon: <Zap size={20} className="text-red-500" /> },
    { name: 'Proteção DDoS', path: '/ddos', icon: <ShieldAlert size={20} /> },
    { name: 'Análise de Fluxo', path: '/flows', icon: <Activity size={20} /> },
    { name: 'Hosts & Agentes', path: '/hosts', icon: <Server size={20} /> },
    { name: 'Dashboard ISP', path: '/elastic', icon: <Database size={20} /> },
    { name: 'Topologia', path: '/maps', icon: <Map size={20} /> },
    { name: 'Relatórios', path: '/reports', icon: <BarChart3 size={20} /> },
    { name: 'Templates SNMP', path: '/templates', icon: <FileCode size={20} /> },
    { name: 'Usuários', path: '/users', icon: <UsersIcon size={20} /> },
    { name: 'Configuração', path: '/config', icon: <Settings size={20} /> },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-20 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={`fixed md:sticky top-0 left-0 h-screen bg-slate-950 border-r border-slate-800 w-64 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-200 z-30 flex flex-col`}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Custom Logo: Shield with Pulse */}
            <div className="relative w-10 h-10 flex items-center justify-center group cursor-pointer">
              <div className="absolute inset-0 bg-cyan-500/20 rounded-full blur-md group-hover:bg-cyan-500/30 transition-all"></div>
              {/* Shield Base */}
              <Shield className="w-10 h-10 text-cyan-600 fill-slate-900" strokeWidth={1.5} />
              {/* Activity Pulse Overlay */}
              <Activity className="absolute w-5 h-5 text-cyan-300 drop-shadow-[0_0_3px_rgba(34,211,238,0.8)]" strokeWidth={2.5} />
            </div>
            
            <div>
              <span className="text-xl font-black text-white tracking-tight flex items-center leading-none">
                Guardian<span className="text-cyan-500">ISP</span>
              </span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mt-0.5">
                Secure Monitor
              </span>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="md:hidden text-slate-400">
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 custom-scrollbar">
          <div className="px-6 mb-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Operações</div>
          <ul className="space-y-1 mb-8">
            {navItems.slice(0, 7).map((item) => (
              <li key={item.path}>
                <Link 
                  to={item.path} 
                  className={`flex items-center gap-3 px-6 py-2.5 text-sm font-medium ${location.pathname === item.path ? activeClass : inactiveClass}`}
                  onClick={() => setIsOpen(false)}
                >
                  {item.icon}
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="px-6 mb-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Gerenciamento</div>
          <ul className="space-y-1">
             {navItems.slice(7).map((item) => (
              <li key={item.path}>
                <Link 
                  to={item.path} 
                  className={`flex items-center gap-3 px-6 py-2.5 text-sm font-medium ${location.pathname === item.path ? activeClass : inactiveClass}`}
                  onClick={() => setIsOpen(false)}
                >
                  {item.icon}
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        
        <div className="p-4 mx-4 mb-4 bg-slate-900/50 rounded-xl border border-slate-800">
           <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                 <User size={14} className="text-slate-400"/>
              </div>
              <div className="overflow-hidden">
                 <p className="text-xs font-bold text-slate-200 truncate">Admin Ops</p>
                 <p className="text-[10px] text-slate-500 truncate">admin@guardian.isp</p>
              </div>
           </div>
           <button className="w-full flex items-center justify-center gap-2 text-xs text-red-400 hover:text-red-300 py-1.5 hover:bg-red-900/10 rounded transition-colors">
              <LogOut size={12} /> Sair
           </button>
        </div>
      </div>
    </>
  );
};

const TopBar = ({ onMenuClick }: { onMenuClick: () => void }) => {
  return (
    <header className="h-16 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-10 flex items-center justify-between px-4 md:px-6">
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="md:hidden text-slate-400 hover:text-white">
          <Menu size={24} />
        </button>
        <div className="hidden md:flex items-center bg-slate-900/50 rounded-lg px-3 py-2 border border-slate-800 w-96 focus-within:border-cyan-500/50 focus-within:ring-1 focus-within:ring-cyan-500/20 transition-all">
          <Search size={16} className="text-slate-500 mr-2" />
          <input 
            type="text" 
            placeholder="Buscar IP, ASN, Host ou Alerta..." 
            className="bg-transparent border-none text-sm text-slate-200 focus:outline-none w-full placeholder-slate-600"
          />
          <div className="flex gap-1">
             <span className="text-[10px] bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded border border-slate-700">⌘K</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-2 mr-2">
           <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
           </span>
           <span className="text-xs text-slate-400 font-mono">BGP: ESTABELECIDO</span>
        </div>
        
        <button className="relative text-slate-400 hover:text-cyan-400 transition-colors p-2 hover:bg-slate-800 rounded-full">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-slate-950"></span>
        </button>
      </div>
    </header>
  );
};

const App: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <HashRouter>
      <div className="flex min-h-screen bg-[#020617] text-slate-200 font-sans selection:bg-cyan-500/30 selection:text-cyan-100">
        <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
        
        <div className="flex-1 flex flex-col min-w-0">
          <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
          
          <main className="flex-1 overflow-auto bg-[#020617] relative">
             {/* Background Grid Effect */}
             <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none"></div>
             <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900/40 via-[#020617] to-[#020617] pointer-events-none"></div>
             
             <div className="relative z-10">
               <Routes>
                 <Route path="/" element={<Dashboard />} />
                 <Route path="/war-room" element={<WarRoom />} />
                 <Route path="/hosts" element={<Hosts />} />
                 <Route path="/flows" element={<Flows />} />
                 <Route path="/ddos" element={<DDoS />} />
                 <Route path="/users" element={<Users />} />
                 <Route path="/maps" element={<Maps />} />
                 <Route path="/templates" element={<Templates />} />
                 <Route path="/elastic" element={<DashboardISP />} />
                 <Route path="/reports" element={<Reports />} />
                 <Route path="/ai-analyst" element={<AiAssistant />} />
                 {/* Placeholders for routes not fully implemented in this demo */}
                 <Route path="*" element={<Navigate to="/" replace />} />
               </Routes>
             </div>
          </main>
          
          {/* Next AI Chat Widget (Global) */}
          <NextChatWidget />
        </div>
      </div>
    </HashRouter>
  );
};

export default App;
