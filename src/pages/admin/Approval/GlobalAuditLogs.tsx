import React, { useState, useMemo } from 'react';
import { Search, FileClock, CheckCircle2, XCircle, Edit, User, Activity } from 'lucide-react';
import { AgentAction } from '../../../../types';

interface GlobalAuditLogsProps {
    logs: AgentAction[];
}

export const GlobalAuditLogs: React.FC<GlobalAuditLogsProps> = ({ logs }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAction, setSelectedAction] = useState('all');
  const [selectedAgent, setSelectedAgent] = useState('all');

  // Extract unique agents for dropdown
  const agents = useMemo(() => {
    const uniqueMap = new Map();
    logs.forEach(log => {
      if (!uniqueMap.has(log.agentId)) {
        uniqueMap.set(log.agentId, log.agentName);
      }
    });
    return Array.from(uniqueMap.entries()).map(([id, name]) => ({ id, name }));
  }, [logs]);
  
  const filteredLogs = logs.filter(log => {
      const query = searchQuery.toLowerCase();
      
      const matchesSearch = (
          log.agentName.toLowerCase().includes(query) ||
          log.agentId.toLowerCase().includes(query) ||
          (log.entityId && log.entityId.toLowerCase().includes(query)) ||
          (log.entityName && log.entityName.toLowerCase().includes(query))
      );

      const matchesAction = selectedAction === 'all' || log.actionType === selectedAction;
      const matchesAgent = selectedAgent === 'all' || log.agentId === selectedAgent;

      return matchesSearch && matchesAction && matchesAgent;
  });

  const getActionIcon = (type: string) => {
      switch (type) {
          case 'approve': return <CheckCircle2 size={16} className="text-emerald-500" />;
          case 'reject': return <XCircle size={16} className="text-rose-500" />;
          case 'edit': return <Edit size={16} className="text-indigo-500" />;
          default: return <FileClock size={16} className="text-slate-500" />;
      }
  };

  const getActionLabel = (type: string) => {
    switch (type) {
        case 'approve': return <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase border border-emerald-200">Approved</span>;
        case 'reject': return <span className="bg-rose-100 text-rose-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase border border-rose-200">Rejected</span>;
        case 'edit': return <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase border border-indigo-200">Edited</span>;
        default: return <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold uppercase border border-slate-200">{type}</span>;
    }
  };

  const formatDateTime = (isoString: string) => {
      return new Date(isoString).toLocaleString('en-IN', {
          month: 'short', day: 'numeric', year: 'numeric',
          hour: '2-digit', minute: '2-digit', hour12: true
      });
  };

  return (
    <div className="p-8 h-full flex flex-col bg-gray-50/50">
      <header className="mb-8">
        <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center">
            <div className="p-2 bg-indigo-100 rounded-lg mr-3 text-indigo-600">
                <FileClock size={28} />
            </div>
            System Audit Logs
        </h2>
        <p className="text-slate-500 mt-2 font-medium">Comprehensive trail of all agent activities and system events.</p>
      </header>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6 bg-white p-2 rounded-2xl border border-slate-200 shadow-lg shadow-slate-200/50">
         
         <div className="flex flex-1 w-full md:w-auto items-center space-x-3 px-2">
            <div className="relative w-full max-w-lg group">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                <input 
                    type="text" 
                    placeholder="Search Logs..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all placeholder:text-slate-400"
                />
            </div>
         </div>

         <div className="flex items-center space-x-2 px-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            {/* Agent Filter */}
            <div className="relative flex-shrink-0">
                 <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                 <select 
                    value={selectedAgent}
                    onChange={(e) => setSelectedAgent(e.target.value)}
                    className="pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white appearance-none cursor-pointer transition-all hover:bg-slate-100 min-w-[150px]"
                 >
                    <option value="all">All Agents</option>
                    {agents.map(agent => (
                        <option key={agent.id} value={agent.id}>{agent.name}</option>
                    ))}
                 </select>
            </div>

            {/* Action Filter */}
            <div className="relative flex-shrink-0">
                 <Activity size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                 <select 
                    value={selectedAction}
                    onChange={(e) => setSelectedAction(e.target.value)}
                    className="pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white appearance-none cursor-pointer transition-all hover:bg-slate-100 min-w-[150px]"
                 >
                    <option value="all">All Actions</option>
                    <option value="approve">Approved</option>
                    <option value="reject">Rejected</option>
                    <option value="edit">Edited</option>
                 </select>
            </div>
         </div>
      </div>

      {/* Table */}
      <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          <div className="grid grid-cols-12 gap-4 px-8 py-4 bg-slate-50 border-b border-slate-200 text-[11px] font-black text-slate-400 uppercase tracking-widest">
              <div className="col-span-3">Agent</div>
              <div className="col-span-2">Action</div>
              <div className="col-span-3">Target Entity</div>
              <div className="col-span-3">Details</div>
              <div className="col-span-1 text-right">Time</div>
          </div>
          
          <div className="overflow-y-auto flex-1">
             {filteredLogs.map((log) => (
                 <div key={log.id} className="grid grid-cols-12 gap-4 px-8 py-5 border-b border-slate-100 hover:bg-slate-50 transition-colors items-center group">
                     
                     {/* Agent Info */}
                     <div className="col-span-3 flex items-center space-x-3">
                         <img src={log.agentAvatar} alt={log.agentName} className="w-9 h-9 rounded-full border border-slate-200" />
                         <div>
                             <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">{log.agentName}</p>
                             <p className="text-[10px] text-slate-500 font-mono bg-slate-100 px-1.5 rounded w-fit mt-0.5">{log.agentId}</p>
                         </div>
                     </div>

                     {/* Action Type */}
                     <div className="col-span-2">
                        {getActionLabel(log.actionType)}
                     </div>

                     {/* Target Entity */}
                     <div className="col-span-3">
                         {log.entityId ? (
                             <div>
                                 <p className="text-sm font-bold text-slate-800 truncate" title={log.entityName}>{log.entityName}</p>
                                 <p className="text-[10px] text-slate-500 font-mono flex items-center mt-0.5">
                                    <span className="bg-slate-100 px-1 rounded border border-slate-200">{log.entityId}</span>
                                 </p>
                             </div>
                         ) : (
                             <span className="text-xs text-slate-400 italic">N/A</span>
                         )}
                     </div>

                     {/* Details */}
                     <div className="col-span-3">
                         <p className="text-xs text-slate-600 leading-relaxed font-medium">{log.details}</p>
                     </div>

                     {/* Time */}
                     <div className="col-span-1 text-right">
                         <span className="text-[10px] font-bold text-slate-700 whitespace-nowrap">
                            {formatDateTime(log.timestamp).split(',')[0]}
                         </span>
                         <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">
                            {formatDateTime(log.timestamp).split(',')[1]}
                         </span>
                     </div>
                 </div>
             ))}
             {filteredLogs.length === 0 && (
                 <div className="flex flex-col items-center justify-center h-48 text-slate-400">
                    <FileClock size={32} className="mb-2 opacity-20" />
                    <p className="text-sm">No log entries found matching criteria.</p>
                 </div>
             )}
          </div>
          <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 text-[10px] text-slate-400 flex justify-between items-center font-bold uppercase tracking-wide">
             <span>Showing {filteredLogs.length} of {logs.length} records</span>
             <button className="hover:text-indigo-600 transition-colors">Export Logs (CSV)</button>
          </div>
      </div>
    </div>
  );
};