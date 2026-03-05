import React, { useMemo } from 'react';
import { AuditLogEntry } from '../../../../types';
import { ClipboardList, CheckCircle2, XCircle, Filter, ChevronDown, User, Calendar } from 'lucide-react';

interface AuditLogsTabProps {
  stats: { total: number; approved: number; rejected: number };
  groupedLogs: Record<string, AuditLogEntry[]>;
  logFilters: { action: string; admin: string; date: string };
  setLogFilters: (filters: any) => void;
  uniqueAdmins: string[];
  searchTerm: string;
}

const AuditLogsTab: React.FC<AuditLogsTabProps> = ({ 
  stats, groupedLogs: allGroupedLogs, logFilters, setLogFilters, uniqueAdmins, searchTerm
}) => {
  
  // Apply filters to the grouped logs
  const filteredGroupedLogs = useMemo(() => {
    const result: Record<string, AuditLogEntry[]> = {};
    Object.entries(allGroupedLogs).forEach(([date, logs]) => {
      const filteredLogs = logs.filter(log => {
        if (logFilters.action !== 'ALL') {
          const statusMap: Record<string, string> = {
            'APPROVE': 'APPROVED',
            'REJECT': 'REJECTED',
            'REVERIFY': 'REVERIFY'
          };
          const expectedStatus = statusMap[logFilters.action] || logFilters.action;
          if (log.application_status !== expectedStatus) {
            return false;
          }
        }
        if (logFilters.admin !== 'ALL') {
          const adminName = log.adminName || 'Super Admin';
          if (adminName !== logFilters.admin) {
            return false;
          }
        }
        if (logFilters.date) {
          const logDate = new Date(log.updated_at);
          const filterDate = new Date(logFilters.date);
          const logDateStr = logDate.toISOString().split('T')[0];
          const filterDateStr = filterDate.toISOString().split('T')[0];
          if (logDateStr !== filterDateStr) {
            return false;
          }
        }
        if (searchTerm.trim()) {
          const term = searchTerm.toLowerCase();
          return (
            log.adminName?.toLowerCase().includes(term) ||
            log.user?.name?.toLowerCase().includes(term) ||
            log.vin_id?.toLowerCase().includes(term) ||
            log.status_reason?.toLowerCase().includes(term) ||
            log.application_status?.toLowerCase().includes(term)
          );
        }
        return true;
      });
      if (filteredLogs.length > 0) {
        result[date] = filteredLogs;
      }
    });
    
    return result;
  }, [allGroupedLogs, logFilters, searchTerm]);

  const formatOnlyTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`;
  };

  return (
    <div className="space-y-6">
      {/* 1. Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Actions</div>
              <div className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</div>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-full">
              <ClipboardList className="w-5 h-5" />
            </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Approvals</div>
              <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.approved}</div>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-full">
               <CheckCircle2 className="w-5 h-5" />
            </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
               <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Rejections</div>
               <div className="text-2xl font-bold text-red-600 mt-1">{stats.rejected}</div>
            </div>
            <div className="p-3 bg-red-50 text-red-600 rounded-full">
               <XCircle className="w-5 h-5" />
            </div>
        </div>
      </div>

      {/* 2. Filter Bar */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex flex-col md:flex-row md:items-center gap-4">
         <div className="flex items-center text-sm font-bold text-gray-700 mr-2">
            <Filter className="w-4 h-4 mr-2" />
            Filters:
         </div>
         
         {/* Action Filter */}
         <div className="relative flex-1">
            <select 
              style={{ backgroundImage: 'none', WebkitAppearance: 'none', MozAppearance: 'none' }}
              className="appearance-none bg-gray-50 border border-gray-300 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full py-3 px-3 pr-8"
              value={logFilters.action}
              onChange={(e) => setLogFilters({...logFilters, action: e.target.value})}
            >
              <option value="ALL">All Actions</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECT">Rejected</option>
              <option value="REVERIFY">Re-verification</option>
            </select>
            <ChevronDown className="absolute right-2 top-3 w-4 h-4 text-gray-500 pointer-events-none" />
         </div>

         {/* Performed By Filter */}
         <div className="relative flex-1">
            <select 
              style={{ backgroundImage: 'none', WebkitAppearance: 'none', MozAppearance: 'none' }}
              className="appearance-none bg-gray-50 border border-gray-300 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full py-3 px-3 pr-8"
              value={logFilters.admin}
              onChange={(e) => setLogFilters({...logFilters, admin: e.target.value})}
            >
               <option value="ALL">Performed By (All)</option>
               <option value="Super Admin">Super Admin</option>
               <option value="AGENT">Agent</option>
               {/*
               {uniqueAdmins.map(admin => <option key={admin} value={admin}>{admin}</option>)}
               */}
            </select>
             <User className="absolute right-2 top-3 w-4 h-4 text-gray-500 pointer-events-none" />
         </div>

         {/* Date Filter */}
         <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Calendar className="w-4 h-4 text-gray-500" />
            </div>
            <input 
              type="date" 
              className="bg-gray-50 border border-gray-300 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full py-3 px-3 pl-10 pr-8" 
              value={logFilters.date}
              onChange={(e) => setLogFilters({...logFilters, date: e.target.value})}
            />
         </div>

         {/* Reset Button */}
         {(logFilters.action !== 'ALL' || logFilters.admin !== 'ALL' || logFilters.date) && (
           <button 
             onClick={() => setLogFilters({ action: 'ALL', admin: 'ALL', date: '' })}
             className="text-sm text-blue-600 hover:text-blue-800 font-medium whitespace-nowrap"
           >
             Clear Filters
           </button>
         )}
      </div>

      {/* 3. Grouped Logs Display */}
      <div className="space-y-8">
         {Object.keys(filteredGroupedLogs).map(dateGroup => (
           <div key={dateGroup} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
             <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-3 ml-1 flex items-center">
                <span className="w-2 h-2 bg-indigo-500 rounded-full mr-2"></span>
                {dateGroup}
             </h3>
             <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                <table className="w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-24">Time</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-40">Performed By</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-32">Action</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-32">Target Vendor</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-32">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                     {filteredGroupedLogs[dateGroup].map(log => (
                        <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                                {formatOnlyTime(log.updated_at)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                    <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 mr-2 border border-slate-200">
                                      {log.adminName?.substring(0, 2).toUpperCase() || "SA"}
                                    </div>
                                    <span className="text-sm font-medium text-gray-700 truncate max-w-[120px]" title={log.adminName||"Super Admin"}>{log.adminName||'Super Admin'}</span>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                {log.application_status === 'APPROVED' && <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">Approved</span>}
                                {log.application_status === 'REJECTED' && <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">Rejected</span>}
                                {log.application_status === 'REVERIFY' && <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700 border border-amber-200">Re-verify</span>}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap max-w-[180px]">
                                <div className="text-sm font-bold text-gray-900 truncate" title={log?.business_name}>{log?.business_name}</div>
                                <div className="text-xs text-gray-400 font-mono">{log.vin_id || log?.user?.id}</div>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">
                               <div className="truncate max-w-xs" title={log.status_reason}>{log.status_reason || "NA"}</div>
                            </td>
                        </tr>
                     ))}
                  </tbody>
                </table>
             </div>
           </div>
         ))}
         {Object.keys(filteredGroupedLogs).length === 0 && (
            <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
               <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-3" />
               <p className="text-gray-500 font-medium">No logs found matching your filters.</p>
               <button 
                 onClick={() => setLogFilters({ action: 'ALL', admin: 'ALL', date: '' })}
                 className="text-sm text-blue-600 hover:underline mt-2"
               >
                 Clear all filters
               </button>
            </div>
         )}
      </div>
    </div>
  );
};

export default AuditLogsTab;
