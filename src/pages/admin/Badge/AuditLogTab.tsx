
import React, { useState, useMemo } from 'react';
import { Search, Download, History, User, Activity, Layout, FileText, Calendar } from 'lucide-react';
import { AuditLog } from '../../../Type/BadgeTypes';

interface AuditLogTabProps {
  logs: AuditLog[];
}

const AuditLogTab: React.FC<AuditLogTabProps> = ({ logs }) => {
  // Column Filters
  const [searchTerm, setSearchTerm] = useState(''); // Global/Performer
  const [actionFilter, setActionFilter] = useState('All');
  const [badgeFilter, setBadgeFilter] = useState('');
  const [detailsFilter, setDetailsFilter] = useState('');
  
  // Date Filters
  const [datePreset, setDatePreset] = useState<string>('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const presets = ['All', 'Today', 'This Week', 'This Month', 'This Year', 'Last Week', 'Last Month', 'Last Year'];

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      // Column Search - handle both old and new field names
      const performerName = log.performerName || log.performer || '';
      const performerId = log.performerId || '';
      const matchesSearch = performerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           performerId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesAction = actionFilter === 'All' || log.action === actionFilter;
      
      // Handle both badgeName/badgeId and targetName/target
      const badgeName = log.badgeName || log.targetName || log.entityName || '';
      const badgeId = log.badgeId || log.target || log.entityId || '';
      const matchesBadge = badgeName.toLowerCase().includes(badgeFilter.toLowerCase()) || 
                          badgeId.toLowerCase().includes(badgeFilter.toLowerCase());
      const matchesDetails = log.details.toLowerCase().includes(detailsFilter.toLowerCase());

      if (!matchesSearch || !matchesAction || !matchesBadge || !matchesDetails) return false;

      // Date logic
      const logDate = new Date(log.timestamp);
      const now = new Date();

      if (fromDate && logDate < new Date(fromDate)) return false;
      if (toDate && logDate > new Date(toDate)) return false;

      if (datePreset !== 'All') {
        const startOfWeek = (d: Date) => {
          const day = d.getDay(), diff = d.getDate() - day + (day === 0 ? -6 : 1);
          return new Date(d.setDate(diff));
        };

        if (datePreset === 'Today') {
          if (logDate.toDateString() !== now.toDateString()) return false;
        } else if (datePreset === 'This Week') {
          const sw = startOfWeek(new Date()); sw.setHours(0,0,0,0);
          if (logDate < sw) return false;
        } else if (datePreset === 'Last Week') {
          const sw = startOfWeek(new Date()); sw.setDate(sw.getDate() - 7); sw.setHours(0,0,0,0);
          const ew = new Date(sw); ew.setDate(ew.getDate() + 7);
          if (logDate < sw || logDate >= ew) return false;
        } else if (datePreset === 'This Month') {
          if (logDate.getMonth() !== now.getMonth() || logDate.getFullYear() !== now.getFullYear()) return false;
        } else if (datePreset === 'Last Month') {
          const lm = new Date(); lm.setMonth(lm.getMonth() - 1);
          if (logDate.getMonth() !== lm.getMonth() || logDate.getFullYear() !== lm.getFullYear()) return false;
        } else if (datePreset === 'This Year') {
          if (logDate.getFullYear() !== now.getFullYear()) return false;
        } else if (datePreset === 'Last Year') {
          if (logDate.getFullYear() !== now.getFullYear() - 1) return false;
        }
      }

      return true;
    });
  }, [logs, searchTerm, actionFilter, badgeFilter, detailsFilter, datePreset, fromDate, toDate]);

  const groupedLogs = useMemo(() => {
    return filteredLogs.reduce((acc, log) => {
      const date = new Date(log.timestamp).toLocaleDateString('en-US', { 
        year: 'numeric', month: 'long', day: 'numeric' 
      });
      if (!acc[date]) acc[date] = [];
      acc[date].push(log);
      return acc;
    }, {} as Record<string, AuditLog[]>);
  }, [filteredLogs]);

  const finalGroupedLogs = (Object.entries(groupedLogs) as [string, AuditLog[]][])
    .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime());

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-wrap items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-black flex items-center gap-2">
            <History className="text-indigo-600" /> Audit Stream
          </h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Immutable administrative operation records</p>
        </div>
        <button className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-black hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 uppercase tracking-widest text-[10px]">
          <Download size={16} /> Export Record
        </button>
      </div>

      {/* Advanced Filters Block */}
      <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Performer</label>
            <div className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-2xl border border-slate-100">
              <User size={16} className="text-indigo-400" />
              <input type="text" placeholder="ID or Name..." className="bg-transparent text-xs font-bold outline-none w-full" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Action Type</label>
            <div className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-2xl border border-slate-100">
              <Activity size={16} className="text-indigo-400" />
              <select className="bg-transparent text-xs font-bold outline-none w-full" value={actionFilter} onChange={e => setActionFilter(e.target.value)}>
                <option value="All">All Actions</option>
                <option value="CREATED">Created</option>
                <option value="EDITED">Edited</option>
                <option value="DELETED">Deleted</option>
                <option value="ACTIVATED">Activated</option>
                <option value="DEACTIVATED">Deactivated</option>
              </select>
            </div>
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Scope (Badge)</label>
            <div className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-2xl border border-slate-100">
              <Layout size={16} className="text-indigo-400" />
              <input type="text" placeholder="ID or Title..." className="bg-transparent text-xs font-bold outline-none w-full" value={badgeFilter} onChange={e => setBadgeFilter(e.target.value)} />
            </div>
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Detail Search</label>
            <div className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-2xl border border-slate-100">
              <FileText size={16} className="text-indigo-400" />
              <input type="text" placeholder="Keyword in report..." className="bg-transparent text-xs font-bold outline-none w-full" value={detailsFilter} onChange={e => setDetailsFilter(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4 border-t border-slate-50">
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Temporal Preset</label>
            <div className="flex flex-wrap gap-2">
              {presets.map(p => (
                <button 
                  key={p} 
                  onClick={() => setDatePreset(p)}
                  className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${datePreset === p ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-50 text-slate-400 hover:bg-slate-100 border border-slate-100'}`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Custom Range</label>
            <div className="flex items-center gap-3">
              <input type="date" className="flex-1 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100 text-xs font-bold" value={fromDate} onChange={e => setFromDate(e.target.value)} />
              <span className="text-slate-300 font-black">→</span>
              <input type="date" className="flex-1 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100 text-xs font-bold" value={toDate} onChange={e => setToDate(e.target.value)} />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-8 pb-20">
        {finalGroupedLogs.map(([date, dayLogs]) => (
          <div key={date} className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] whitespace-nowrap">{date}</span>
              <div className="h-px flex-1 bg-slate-100"></div>
            </div>
            
            <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
                  <tr>
                    <th className="px-10 py-5">Time</th>
                    <th className="px-10 py-5">Performer</th>
                    <th className="px-10 py-5">Action</th>
                    <th className="px-10 py-5">Scope</th>
                    <th className="px-10 py-5">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {dayLogs.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map(log => (
                    <tr key={log.id} className="hover:bg-slate-50/50 transition-all group">
                      <td className="px-10 py-6 text-slate-400 font-black text-[11px] font-mono">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </td>
                      <td className="px-10 py-6">
                        <div className="flex flex-col">
                          <span className="font-black text-slate-900 text-sm">{log.performerName || log.performer || 'Unknown'}</span>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">ID: {log.performerId || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="px-10 py-6">
                        <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm ${
                          log.action === 'CREATED' || log.action === 'CREATE' ? 'bg-emerald-100 text-emerald-700' :
                          log.action === 'EDITED' || log.action === 'UPDATE' ? 'bg-blue-100 text-blue-700' :
                          log.action === 'EXPIRED' || log.action === 'EXPIRE' ? 'bg-amber-100 text-amber-700' :
                          log.action === 'DELETED' || log.action === 'DELETE' ? 'bg-red-100 text-red-700' :
                          log.action === 'ACTIVATED' || log.action === 'ACTIVATE' ? 'bg-indigo-100 text-indigo-700' :
                          log.action === 'DEACTIVATED' || log.action === 'DEACTIVATE' ? 'bg-slate-100 text-slate-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="px-10 py-6">
                        <div className="flex flex-col">
                          <span className="font-black text-slate-800 text-sm">{log.badgeName || log.targetName || log.entityName || 'Unknown'}</span>
                          <span className="text-[10px] font-black text-slate-300">#{log.badgeId || log.target || log.entityId || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="px-10 py-6">
                        <p className="text-xs font-bold text-slate-500 italic max-w-sm">{log.details}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
        {finalGroupedLogs.length === 0 && (
          <div className="py-40 text-center opacity-20 flex flex-col items-center">
            <History size={64} className="mb-4" />
            <p className="text-2xl font-black uppercase tracking-[0.3em]">No Audit Trails Matches</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditLogTab;
