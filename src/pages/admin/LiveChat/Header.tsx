import React, { useState, useEffect } from 'react';
import { AgentProfile } from '../../../Type/LiveChatTypes';

import { format } from 'date-fns';
import { Settings, LogOut, User, History, ChevronsRight, Minus } from 'lucide-react';
import { liveService } from '../../../lib/liveService';
import { useAuth } from "../../../contexts/AuthContext";



interface HeaderProps {
  agent: AgentProfile;
  openCount: number;
  closedCount: number;
  onLogout: () => void;
  onNavigate: (view: 'dashboard' | 'profile' | 'history') => void;
  onAppMinimize: () => void;
  onDockChat: () => void;
  showDockButton: boolean;
}

const Header: React.FC<HeaderProps> = ({ 
  agent, 
  openCount, 
  closedCount, 
  onLogout, 
  onNavigate, 
  onAppMinimize,
  onDockChat,
  showDockButton
}) => {
   const auth: any = useAuth();
   const { user } = auth;
   const [dashboard, setDashboard]= useState({"total": 0, "assigned": 0, "active": 0, "closed": 0})
   useEffect(()=>{ fetchData()},[]);
   const fetchData=async()=>{
      try {
         const result = await liveService?.getLiveDashboardData(user?.id);
         if(result?.success){
            setDashboard(result?.data);
         };
      } catch (error) {
         console.log(error,'error');
      }
   }
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-16 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-between px-6 shadow-md z-30 shrink-0 border-b border-slate-700">
      {/* Left: Brand & Time */}
      <div className="flex items-center gap-6 cursor-pointer" onClick={() => onNavigate('dashboard')}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-blue-500/20 border border-white/10">L</div>
          <div>
             <h1 className="font-bold text-lg leading-tight tracking-tight text-white">Live Chat Panel</h1>
             <p className="text-[10px] text-blue-200 font-medium tracking-wider uppercase">Official Support Suite</p>
          </div>
        </div>
        <div className="h-8 w-[1px] bg-slate-700/50"></div>
        <div className="text-sm text-slate-300 font-mono tracking-tight hidden sm:block">
           {format(currentTime, 'EEE, dd MMM • HH:mm:ss')} (IST)
        </div>
      </div>

      {/* Center: Stats */}
      <div className="hidden lg:flex items-center gap-8 bg-slate-800/50 px-6 py-1.5 rounded-full border border-white/5">
         <div className="flex flex-col items-center">
            <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Assigned</span>
            <span className="text-base font-bold leading-none text-slate-200">{dashboard?.assigned || 0}</span>
         </div>
         <div className="w-[1px] h-6 bg-slate-700"></div>
         <div className="flex flex-col items-center text-green-400">
            <span className="text-[9px] text-green-500/70 uppercase font-bold tracking-wider">Active</span>
            <span className="text-base font-bold leading-none">{dashboard?.active || 0}</span>
         </div>
         <div className="w-[1px] h-6 bg-slate-700"></div>
         <div className="flex flex-col items-center">
            <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Closed</span>
            <span className="text-base font-bold leading-none text-slate-200">{dashboard?.closed || 0}</span>
         </div>
      </div>

      {/* Right: Agent Profile & Controls */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 text-right">
           <div className="hidden lg:block">
              <div className="text-sm font-semibold text-white">{agent.name}</div>
              <div className="text-xs text-blue-300 flex items-center justify-end gap-1">
                 <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> {agent.id}
              </div>
           </div>
           <div className="h-8 w-8 rounded-full bg-gray-900 text-white flex items-center justify-center">
              <span className="font-medium">
                  {agent?.name?.[0] || "A"}
              </span>
           </div>
           {/* <img src={agent.avatar} alt="Avatar" className="w-10 h-10 rounded-full border-2 border-slate-600 ring-2 ring-slate-800 object-cover" /> */}
        </div>

        <div className="flex items-center gap-1 bg-slate-800 rounded-lg p-1 ml-2 border border-slate-700">
           {/* App Minimize Button */}
           <button 
              onClick={onAppMinimize} 
              title="Collapse Panel"
              className="p-2 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-colors relative group"
           >
              <ChevronsRight size={18} />
           </button>

           {/* Dock Chat Button (Moved from ChatPanel) */}
           <button 
              onClick={onDockChat}
              disabled={!showDockButton}
              title="Minimize Active Chat"
              className={`p-2 rounded transition-colors relative group ${
                showDockButton 
                  ? 'hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer' 
                  : 'text-slate-600 cursor-not-allowed opacity-50'
              }`}
           >
              <Minus size={18} />
           </button>
           
           <div className="h-4 w-[1px] bg-slate-700"></div>
           
           <div className="relative group">
              <button className="p-2 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-colors">
                  <Settings size={18} />
              </button>
              {/* Dropdown Menu */}
              <div className="absolute right-0 top-full mt-2 w-48 bg-white text-slate-800 rounded-lg shadow-xl border border-slate-200 hidden group-hover:block animate-in fade-in zoom-in duration-75 z-50">
                 <div className="p-2 space-y-1">
                    <button 
                      onClick={() => onNavigate('profile')}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-100 rounded text-left font-medium text-slate-700"
                    >
                       <User size={16} className="text-slate-400" /> Profile
                    </button>
                    <button 
                      onClick={() => onNavigate('history')}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-100 rounded text-left font-medium text-slate-700"
                    >
                       <History size={16} className="text-slate-400" /> Chat History
                    </button>
                    <div className="h-[1px] bg-slate-200 my-1"></div>
                    <button onClick={onLogout} className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-red-50 text-red-600 rounded text-left font-bold">
                       <LogOut size={16} /> Logout
                    </button>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Header;