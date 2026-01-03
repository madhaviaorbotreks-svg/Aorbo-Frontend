import React, { useState, useMemo } from 'react';
import { Review, AuditAction } from '../../../Type/ReviewTypes';
import { Search, Filter, Calendar, User, FileText, CheckCircle2, AlertTriangle, ShieldAlert, EyeOff, Ban } from 'lucide-react';

interface AuditLogsProps {
  reviews: Review[];
}

// Extended type for display purposes
interface GlobalLogEntry {
  id: string;
  action: AuditAction;
  performedBy: string;
  timestamp: string;
  details?: string;
  reviewId: string;
  trekName: string;
  vendorName: string;
}

const AuditLogs: React.FC<AuditLogsProps> = ({ reviews }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState<AuditAction | 'ALL'>('ALL');

  // 1. Flatten and Transform Data
  const allLogs = useMemo<GlobalLogEntry[]>(() => {
    return reviews.flatMap(review => 
      review.auditLog.map(log => ({
        ...log,
        reviewId: review.id,
        trekName: review.trekName,
        vendorName: review.vendorName
      }))
    ).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [reviews]);

  // 2. Filter Logic
  const filteredLogs = useMemo(() => {
    return allLogs.filter(log => {
      const matchesSearch = 
        log.performedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.reviewId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.details?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesAction = actionFilter === 'ALL' || log.action === actionFilter;

      return matchesSearch && matchesAction;
    });
  }, [allLogs, searchTerm, actionFilter]);

  // 3. Stats Calculation
  const stats = useMemo(() => {
    const totalActions = allLogs.length;
    const uniqueActors = new Set(allLogs.map(l => l.performedBy)).size;
    const todayCount = allLogs.filter(l => {
        const d = new Date(l.timestamp);
        const today = new Date();
        return d.getDate() === today.getDate() && d.getMonth() === today.getMonth();
    }).length;

    return { totalActions, uniqueActors, todayCount };
  }, [allLogs]);

  const getActionConfig = (action: AuditAction) => {
      switch (action) {
          case 'SUBMITTED': return { color: 'bg-blue-100 text-blue-700 border-blue-200', icon: FileText };
          case 'PUBLISHED': return { color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: CheckCircle2 };
          case 'FLAGGED': return { color: 'bg-orange-100 text-orange-700 border-orange-200', icon: AlertTriangle };
          case 'FLAG_DISMISSED': return { color: 'bg-indigo-100 text-indigo-700 border-indigo-200', icon: CheckCircle2 };
          case 'REJECTED': return { color: 'bg-red-100 text-red-700 border-red-200', icon: ShieldAlert };
          case 'SUPPRESSED': return { color: 'bg-slate-200 text-slate-700 border-slate-300', icon: EyeOff };
          default: return { color: 'bg-slate-100 text-slate-700 border-slate-200', icon: FileText };
      }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-slate-800">System Audit Trail</h1>
            <p className="text-slate-500 text-sm mt-1">Comprehensive log of all moderation activities and automated system actions.</p>
        </div>
        
        <div className="flex gap-4">
             <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm text-center">
                 <p className="text-[10px] uppercase font-bold text-slate-400">Total Logs</p>
                 <p className="text-xl font-bold text-slate-800">{stats.totalActions}</p>
             </div>
             <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm text-center">
                 <p className="text-[10px] uppercase font-bold text-slate-400">Active Agents</p>
                 <p className="text-xl font-bold text-slate-800">{stats.uniqueActors}</p>
             </div>
             <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm text-center">
                 <p className="text-[10px] uppercase font-bold text-slate-400">Actions Today</p>
                 <p className="text-xl font-bold text-indigo-600">{stats.todayCount}</p>
             </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                  type="text" 
                  placeholder="Search by Admin Name, Review ID, or Log Details..." 
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-slate-900 placeholder-slate-400"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
              />
          </div>
          <div className="relative w-full md:w-64">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select 
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm appearance-none bg-white cursor-pointer text-slate-900"
                  value={actionFilter}
                  onChange={(e) => setActionFilter(e.target.value as AuditAction | 'ALL')}
              >
                  <option value="ALL">All Actions</option>
                  <option value="SUBMITTED">Submitted</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="FLAGGED">Flagged</option>
                  <option value="FLAG_DISMISSED">Flag Dismissed</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="SUPPRESSED">Suppressed</option>
              </select>
          </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                  <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                          <th className="px-6 py-4 font-bold tracking-wider w-48">Timestamp</th>
                          <th className="px-6 py-4 font-bold tracking-wider w-40">Action</th>
                          <th className="px-6 py-4 font-bold tracking-wider w-56">Performed By</th>
                          <th className="px-6 py-4 font-bold tracking-wider w-48">Target Review</th>
                          <th className="px-6 py-4 font-bold tracking-wider">Details</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                      {filteredLogs.length === 0 ? (
                          <tr>
                              <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                                  No audit logs found matching your filters.
                              </td>
                          </tr>
                      ) : (
                          filteredLogs.map(log => {
                              const config = getActionConfig(log.action);
                              const Icon = config.icon;
                              return (
                                  <tr key={log.id} className="hover:bg-slate-50 transition group">
                                      <td className="px-6 py-4">
                                          <div className="flex items-center gap-2 text-slate-700">
                                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                              <span className="text-sm font-mono">{new Date(log.timestamp).toLocaleDateString()}</span>
                                          </div>
                                          <div className="text-xs text-slate-400 pl-5.5 font-mono">
                                              {new Date(log.timestamp).toLocaleTimeString()}
                                          </div>
                                      </td>
                                      <td className="px-6 py-4">
                                          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-bold ${config.color}`}>
                                              <Icon className="w-3.5 h-3.5" />
                                              {log.action.replace('_', ' ')}
                                          </div>
                                      </td>
                                      <td className="px-6 py-4">
                                          <div className="flex items-center gap-2">
                                              <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
                                                  {log.performedBy.charAt(0)}
                                              </div>
                                              <div>
                                                  <p className="text-sm font-medium text-slate-800">{log.performedBy}</p>
                                                  {log.performedBy.includes('Admin') && (
                                                      <span className="text-[10px] text-indigo-500 bg-indigo-50 px-1 rounded">STAFF</span>
                                                  )}
                                                  {log.performedBy.includes('System') && (
                                                      <span className="text-[10px] text-slate-500 bg-slate-100 px-1 rounded">AUTO</span>
                                                  )}
                                              </div>
                                          </div>
                                      </td>
                                      <td className="px-6 py-4">
                                          <div className="text-sm font-bold text-slate-700 group-hover:text-indigo-600 transition cursor-pointer">
                                              {log.reviewId}
                                          </div>
                                          <div className="text-xs text-slate-500 truncate max-w-[150px]">
                                              {log.trekName}
                                          </div>
                                      </td>
                                      <td className="px-6 py-4">
                                          <p className="text-sm text-slate-600 leading-snug">
                                              {log.details || <span className="text-slate-300 italic">No details recorded</span>}
                                          </p>
                                      </td>
                                  </tr>
                              );
                          })
                      )}
                  </tbody>
              </table>
          </div>
          
          <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 text-xs text-slate-500 flex justify-between">
              <span>Showing {filteredLogs.length} records</span>
              <span>Audit Trail Retention: 90 Days</span>
          </div>
      </div>
    </div>
  );
};

export default AuditLogs;