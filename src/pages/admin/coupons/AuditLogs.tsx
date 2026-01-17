
import React, { useState } from 'react';
import { Search, Clock, Shield, Calendar, Filter, User, Activity } from 'lucide-react';
import { AuditLog } from '../../../Type/CouponTypes';

interface AuditLogsProps {
    logs: AuditLog[];
}

const AuditLogs: React.FC<AuditLogsProps> = ({ logs }) => {
  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState<string>('ALL');
  const [filterPerformer, setFilterPerformer] = useState<string>('');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');

  // Filtering Logic
  const filteredLogs = logs.filter(log => {
    // Text Search
    if (searchTerm && !log.details.toLowerCase().includes(searchTerm.toLowerCase()) && !log.target.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    
    // Action Filter
    if (filterAction !== 'ALL' && log.action !== filterAction) return false;
    
    // Performer Filter
    if (filterPerformer && !log.performer.toLowerCase().includes(filterPerformer.toLowerCase())) return false;

    // Date Range Filter
    const logDate = new Date(log.timestamp);
    if (dateFrom && logDate < new Date(dateFrom)) return false;
    if (dateTo) {
        const endDate = new Date(dateTo);
        endDate.setHours(23, 59, 59);
        if (logDate > endDate) return false;
    }

    return true;
  });

  // Grouping Logic
  const groupedLogs = filteredLogs.reduce((acc: Record<string, AuditLog[]>, log) => {
    const date = new Date(log.timestamp);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    let key = date.toLocaleDateString();
    
    if (date.toDateString() === today.toDateString()) {
      key = 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      key = 'Yesterday';
    }

    if (!acc[key]) acc[key] = [];
    acc[key].push(log);
    return acc;
  }, {});

  // Sort keys to ensure Today comes first
  const sortedKeys = Object.keys(groupedLogs).sort((a, b) => {
    if (a === 'Today') return -1;
    if (b === 'Today') return 1;
    if (a === 'Yesterday') return -1;
    if (b === 'Yesterday') return 1;
    return new Date(b).getTime() - new Date(a).getTime(); // Descending
  });

  const getActionBadge = (action: string) => {
      switch(action) {
          case 'CREATE': return 'bg-green-100 text-green-700 border-green-200';
          case 'UPDATE': return 'bg-blue-100 text-blue-700 border-blue-200';
          case 'DELETE': return 'bg-red-100 text-red-700 border-red-200';
          case 'ACTIVATE': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
          case 'DEACTIVATE': return 'bg-amber-100 text-amber-700 border-amber-200';
          case 'CONFIG_CHANGE': return 'bg-purple-100 text-purple-700 border-purple-200';
          default: return 'bg-gray-100 text-gray-700 border-gray-200';
      }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex justify-between items-end">
        <div>
           <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
               <Activity className="text-orange-500"/> System Audit Logs
           </h2>
           <p className="text-gray-500 text-sm mt-1">Immutable record of all administrative actions.</p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-wrap gap-4 items-center">
         <div className="relative flex-1 min-w-[200px]">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Search details or target code..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 w-full bg-gray-50"
            />
        </div>
        
        <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-400" />
            <select 
                className="py-2 pl-2 pr-8 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:ring-orange-500 focus:border-orange-500 cursor-pointer"
                value={filterAction}
                onChange={(e) => setFilterAction(e.target.value)}
            >
                <option value="ALL">All Actions</option>
                <option value="CREATE">Create</option>
                <option value="UPDATE">Update</option>
                <option value="DELETE">Delete</option>
                <option value="ACTIVATE">Activate</option>
                <option value="DEACTIVATE">Deactivate</option>
            </select>
        </div>

        <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Performer..." 
              value={filterPerformer}
              onChange={(e) => setFilterPerformer(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 w-40 bg-gray-50"
            />
        </div>

        <div className="flex items-center gap-2 bg-gray-50 p-1 rounded-xl border border-gray-200">
            <div className="flex items-center px-2">
                <Calendar size={14} className="text-gray-400 mr-2"/>
                <span className="text-xs font-bold text-gray-500 uppercase">Range</span>
            </div>
            <input 
                type="date" 
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="bg-white border-0 rounded-lg text-xs py-1.5 focus:ring-0 text-gray-600"
            />
            <span className="text-gray-400">-</span>
            <input 
                type="date" 
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="bg-white border-0 rounded-lg text-xs py-1.5 focus:ring-0 text-gray-600"
            />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex-1 overflow-y-auto">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 border-b border-gray-100 sticky top-0 z-10">
                    <tr>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Time</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Action</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Target</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Performer</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Details</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {sortedKeys.map((dateKey) => (
                        <React.Fragment key={dateKey}>
                            <tr className="bg-gray-50/50">
                                <td colSpan={5} className="px-6 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">
                                    {dateKey}
                                </td>
                            </tr>
                            {groupedLogs[dateKey].map((log) => (
                                <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-sm text-gray-600 font-mono">
                                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wide border ${getActionBadge(log.action)}`}>
                                            {log.action}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-900 font-mono">
                                        {log.target}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center text-[10px] font-bold text-orange-700 border border-orange-200">
                                                {log.performer.charAt(0)}
                                            </div>
                                            <span className="text-sm text-gray-700">{log.performer}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500 max-w-md truncate">
                                        {log.details}
                                    </td>
                                </tr>
                            ))}
                        </React.Fragment>
                    ))}
                    {sortedKeys.length === 0 && (
                        <tr>
                            <td colSpan={5} className="text-center py-12 text-gray-400 text-sm">No logs match your filters</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default AuditLogs;
