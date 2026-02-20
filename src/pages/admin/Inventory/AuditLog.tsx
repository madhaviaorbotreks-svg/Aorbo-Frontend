
import React, { useState, useMemo } from 'react';
import { AuditEntry } from '../../../Type/inventoryTypes';

interface AuditLogProps {
  logs: AuditEntry[];
}

const AuditLog: React.FC<AuditLogProps> = ({ logs }) => {
  const [filters, setFilters] = useState({
    searchTbr: '',
    searchAgent: '',
    fromDate: '',
    toDate: ''
  });

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchTbr = String(log.tbr.id).toLowerCase().includes(filters.searchTbr.toLowerCase()) ||
        log.tbr.name.toLowerCase().includes(filters.searchTbr.toLowerCase());
      const matchAgent = log.performer.name.toLowerCase().includes(filters.searchAgent.toLowerCase()) ||
        String(log.performer.id).toLowerCase().includes(filters.searchAgent.toLowerCase());

      const dateObj = new Date(log.actionTime);
      const isValidDate = !isNaN(dateObj.getTime());

      const dateStr = isValidDate ? dateObj.toLocaleDateString('en-IN') : 'Unknown';
      const isoDate = isValidDate ? dateObj.toISOString().split('T')[0] : '';

      const matchFrom = filters.fromDate ? (isoDate && isoDate >= filters.fromDate) : true;
      const matchTo = filters.toDate ? (isoDate && isoDate <= filters.toDate) : true;

      return matchTbr && matchAgent && matchFrom && matchTo;
    });
  }, [logs, filters]);

  const groupedLogs = useMemo(() => {
    const groups: { [key: string]: AuditEntry[] } = {};
    filteredLogs.forEach(log => {
      const datePart = new Date(log.actionTime).toLocaleDateString('en-IN');
      if (!groups[datePart]) groups[datePart] = [];
      groups[datePart].push(log);
    });
    return groups;
  }, [filteredLogs]);

  const getDateLabel = (dateStr: string) => {
    const today = new Date().toLocaleDateString('en-IN');
    const yesterday = new Date(Date.now() - 86400000).toLocaleDateString('en-IN');
    if (dateStr === today) return 'Today';
    if (dateStr === yesterday) return 'Yesterday';
    return dateStr;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-white p-6 rounded-2xl shadow-sm border space-y-4">
        <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center">
          <i className="fas fa-filter text-indigo-500 mr-2 text-sm"></i> Filters
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">TBR Reference</label>
            <input
              type="text"
              placeholder="Search ID or Name"
              value={filters.searchTbr}
              onChange={(e) => setFilters({ ...filters, searchTbr: e.target.value })}
              className="w-full border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Performer</label>
            <input
              type="text"
              placeholder="Search Name or ID"
              value={filters.searchAgent}
              onChange={(e) => setFilters({ ...filters, searchAgent: e.target.value })}
              className="w-full border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">From Date</label>
            <input
              type="date"
              value={filters.fromDate}
              onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })}
              className="w-full border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">To Date</label>
            <input
              type="date"
              value={filters.toDate}
              onChange={(e) => setFilters({ ...filters, toDate: e.target.value })}
              className="w-full border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
          </div>
        </div>
      </div>

      <div className="space-y-8">
        {Object.entries(groupedLogs).sort((a, b) => b[0].localeCompare(a[0])).map(([date, entries]) => (
          <div key={date}>
            <div className="flex items-center space-x-4 mb-4">
              <div className="h-px flex-1 bg-gray-200"></div>
              <span className="text-xs font-black text-gray-500 uppercase tracking-widest bg-gray-50 px-4 py-1.5 rounded-full border border-gray-100 shadow-sm">
                {getDateLabel(date)}
              </span>
              <div className="h-px flex-1 bg-gray-200"></div>
            </div>

            <div className="bg-white border rounded-2xl overflow-hidden shadow-sm">
              <table className="w-full text-left">
                <thead className="bg-gray-50/80 border-b">
                  <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    <th className="px-6 py-4">Time</th>
                    <th className="px-6 py-4">Performer</th>
                    <th className="px-6 py-4">Trek Details</th>
                    <th className="px-6 py-4">Action</th>
                    <th className="px-6 py-4">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {/* Fix: Explicitly cast entries as AuditEntry[] to avoid 'map' does not exist on type 'unknown' error */}
                  {(entries as AuditEntry[]).map(log => (
                    <tr key={log.id} className="hover:bg-indigo-50/30 transition group">
                      <td className="px-6 py-4 text-xs font-bold text-gray-500">
                        {new Date(log.actionTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-gray-900">{log.performer.name}</div>
                        <div className="text-[10px] text-gray-400 font-bold uppercase">{log.performer.id}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-indigo-600 group-hover:underline cursor-pointer">{log.tbr.id}</div>
                        <div className="text-xs text-gray-500 truncate max-w-[200px]">{log.tbr.name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-black uppercase border border-indigo-100 shadow-sm">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-600 italic leading-relaxed max-w-sm">
                          "{log.reason}"
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

        {filteredLogs.length === 0 && (
          <div className="p-20 text-center bg-white border-2 border-dashed rounded-3xl text-gray-300">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="fas fa-search text-3xl opacity-30"></i>
            </div>
            <p className="text-xl font-bold text-gray-400">No activity logged yet</p>
            <p className="text-sm">Process a vendor request to see entries here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditLog;