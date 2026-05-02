import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Search, FileClock, CheckCircle2, XCircle, Edit, User, Activity, ChevronRight, ChevronLeft } from 'lucide-react';
import { fetchAuditVendors, fetchAuditAgents, exportAuditLogs } from '../../../lib/approval';

interface GlobalAuditLogsProps {
  setIsLoading?: (loading: boolean) => void;
}

interface AuditLog {
  id: number;
  vendor_id: number;
  actor_id?: number;
  actor_name?: string;
  trek_id: number;
  current_status: string;
  target_entity: string;
  details: string;
  createdAt: string;
  updatedAt: string;
  trek: {
    id: number;
    title: string;
    vendor_id: number;
    vendor: {
      id: number;
      business_name: string;
      vin_id: string;
      user_id: number;
      user: { id: number; name: string; email: string; };
    };
  };
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: AuditLog[];
  pagination: { total: number; page: number; limit: number; total_pages: number; };
}

interface FormattedLog {
  id: string;
  agentId: string;
  agentName: string;
  agentAvatar: string;
  actionType: 'approve' | 'reject' | 'edit' | 'status_change';
  entityId: string;
  entityName: string;
  details: string;
  timestamp: string;
  agentEmail: string;
  currentStatus: string;
  businessName: string;
  trekId: number;
}

const PAGE_SIZE = 10;

export const GlobalAuditLogs: React.FC<GlobalAuditLogsProps> = ({ setIsLoading }: any) => {
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAction, setSelectedAction] = useState('all');
  const [selectedAgent, setSelectedAgent] = useState('all');
  const [auditLogs, setAuditLogs] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  // BUGFIX [AL-5]: agentsList fetched from dedicated API endpoint, not derived from current page.
  const [agentsList, setAgentsList] = useState<{ id: string; name: string }[]>([]);

  // BUGFIX [AL-3]: fetchAuditLogsData now passes search/agent/action to the server.
  // BUGFIX [AL-15]: Filter changes trigger a fresh API call with updated params.
  const fetchAuditLogsData = useCallback(async (
    page: number,
    limit: number = pageSize,
    search: string = searchQuery,
    action: string = selectedAction,
    agent: string = selectedAgent
  ) => {
    try {
      setLoading(true);
      // BUGFIX [AL-3]: Pass filter params to server-side filtering endpoint.
      const res: any = await fetchAuditVendors(page, limit, search, action, agent);
      setAuditLogs(res);
      setLoading(false);
      setIsLoading?.(false);
    } catch (e) {
      console.error('Failed to fetch audit logs:', e);
      setLoading(false);
    }
  }, [pageSize, searchQuery, selectedAction, selectedAgent, setIsLoading]);

  // BUGFIX [AL-5]: Fetch distinct agents list from dedicated API on mount.
  useEffect(() => {
    const loadAgents = async () => {
      try {
        const res: any = await fetchAuditAgents();
        if (res?.data) setAgentsList(res.data);
      } catch (e) {
        console.error('Failed to fetch audit agents:', e);
      }
    };
    loadAgents();
  }, []);

  useEffect(() => {
    fetchAuditLogsData(currentPage, pageSize);
  }, [currentPage, pageSize]);

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  // BUGFIX [AL-15]: Filter change triggers page reset AND a fresh server-side API call.
  useEffect(() => {
    setCurrentPage(1);
    fetchAuditLogsData(1, pageSize, searchQuery, selectedAction, selectedAgent);
  }, [searchQuery, selectedAction, selectedAgent]);

  const logs: FormattedLog[] = useMemo(() => {
    if (!auditLogs?.data) return [];
    return auditLogs.data.map(log => {
      // BUGFIX [AL-14]: agentId reads from actor_id (admin who acted), not vendor_id (trek owner).
      const agentId = log.actor_id
        ? `AGENT${log.actor_id.toString().padStart(3, '0')}`
        : `AGENT${log.vendor_id.toString().padStart(3, '0')}`;
      // BUGFIX [AL-6]: agentName reads actor_name (admin who acted) first.
      const agentName = log.actor_name || log.trek?.vendor?.user?.name || 'Unknown Agent';
      const agentEmail = log.trek?.vendor?.user?.email || '';

      let entityId = '';
      let entityName = log.trek?.title || 'Unknown Trek';

      if (log.target_entity?.includes('-MTR')) {
        const parts = log.target_entity.split('-');
        entityName = parts[0] || entityName;
        entityId = parts[1] || '';
      } else if (log.target_entity === 'TREK') {
        entityId = `TREK${log.trek_id}`;
      } else {
        entityId = log.target_entity || '';
      }

      let actionType: 'approve' | 'reject' | 'edit' | 'status_change' = 'status_change';
      const details = log.details?.toLowerCase() || '';
      // BUGFIX [AL-1]: Updated action filter to match actual DB format with quotes.
      if (details.includes("to 'approved'")) actionType = 'approve';
      else if (details.includes("to 'rejected'")) actionType = 'reject';
      else if (details.includes('edited') || details.includes('updated')) actionType = 'edit';

      return {
        id: `LOG${log.id}`,
        agentId,
        agentName,
        agentAvatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(agentName)}&background=6366f1&color=fff&size=128`,
        actionType,
        entityId,
        entityName,
        // BUGFIX [AL-10]: Show details as-is from DB — no redundant appending.
        details: log.details || '',
        timestamp: log.createdAt,
        currentStatus: log.current_status,
        agentEmail,
        businessName: log.trek?.vendor?.business_name || 'Unknown Business',
        trekId: log.trek_id,
      };
    });
  }, [auditLogs]);

  // Client-side filter still applied for instant UI feedback while server re-fetches
  const filteredLogs = logs.filter(log => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = !query || (
      log.agentName.toLowerCase().includes(query) ||
      log.agentEmail.toLowerCase().includes(query) ||
      log.businessName.toLowerCase().includes(query) ||
      log.entityName.toLowerCase().includes(query) ||
      log.details.toLowerCase().includes(query)
    );
    const matchesAction = selectedAction === 'all' || log.actionType === selectedAction;
    const matchesAgent = selectedAgent === 'all' || log.agentId === selectedAgent;
    return matchesSearch && matchesAction && matchesAgent;
  });

  const pagination = auditLogs?.pagination;
  const totalPages = pagination?.total_pages ?? 1;
  const totalRecords = pagination?.total ?? 0;

  // BUGFIX [AL-4]: displayTotal shows filtered count when filters active, server total otherwise.
  const hasActiveFilters = searchQuery || selectedAction !== 'all' || selectedAgent !== 'all';
  const displayTotal = hasActiveFilters ? filteredLogs.length : totalRecords;

  // BUGFIX [AL-11]: showPagination hides controls when filtered results are empty.
  const showPagination = totalPages > 1 && !(filteredLogs.length === 0 && hasActiveFilters);

  const getPageNumbers = () => {
    const pages: (number | '...')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  const getActionLabel = (type: string) => {
    switch (type) {
      case 'approve': return <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase border border-emerald-200">Approved</span>;
      case 'reject': return <span className="bg-rose-100 text-rose-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase border border-rose-200">Rejected</span>;
      case 'edit': return <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase border border-indigo-200">Edited</span>;
      case 'status_change': return <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase border border-amber-200">Status Changed</span>;
      default: return <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold uppercase border border-slate-200">{type}</span>;
    }
  };

  const getStatusBadge = (status: string) => {
    const cfg: Record<string, { bg: string; text: string; border: string }> = {
      pending: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
      approved: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
      rejected: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
      draft: { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200' },
    };
    const c = cfg[status?.toLowerCase()] || { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' };
    return <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${c.bg} ${c.text} ${c.border}`}>{status}</span>;
  };

  const formatDateTime = (isoString: string) =>
    new Date(isoString).toLocaleString('en-IN', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });

  // BUGFIX [AL-12]: Export fetches ALL matching records from server, not just current page.
  const handleExportCsv = async () => {
    try {
      const res: any = await exportAuditLogs({ search: searchQuery, action: selectedAction, agent: selectedAgent });
      const allLogs: AuditLog[] = res?.data || [];
      if (allLogs.length === 0) return;
      const headers = ['Log ID', 'Agent Name', 'Business Name', 'Action', 'Trek ID', 'Trek Name', 'Current Status', 'Details', 'Timestamp'];
      const csvData = allLogs.map((log: AuditLog) => [
        log.id,
        log.actor_name || log.trek?.vendor?.user?.name || '',
        log.trek?.vendor?.business_name || '',
        log.current_status,
        `TREK${log.trek_id}`,
        log.trek?.title || '',
        log.current_status,
        (log.details || '').replace(/\n/g, ' '),
        formatDateTime(log.createdAt),
      ]);
      const csvContent = [headers.join(','), ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.setAttribute('href', URL.createObjectURL(blob));
      link.setAttribute('download', `audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error('Export failed:', e);
    }
  };

  return (
    <div className="p-8 h-full flex flex-col bg-gray-50/50">
      <header className="mb-8">
        <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center">
          <div className="p-2 bg-indigo-100 rounded-lg mr-3 text-indigo-600"><FileClock size={28} /></div>
          Trek Approval Audit Logs
        </h2>
        <p className="text-slate-500 mt-2 font-medium">Comprehensive trail of all agent activities and system events.</p>
      </header>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6 bg-white p-2 rounded-2xl border border-slate-200 shadow-lg shadow-slate-200/50">
        <div className="flex flex-1 w-full md:w-auto items-center space-x-3 px-2">
          <div className="relative w-full max-w-lg group">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            {/* BUGFIX [AL-13]: Placeholder updated to reflect actual searchable fields. */}
            <input
              type="text"
              placeholder="Search by trek name or vendor name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="flex items-center space-x-2 px-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <div className="relative flex-shrink-0">
            <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            {/* BUGFIX [AL-5]: Agent dropdown populated from dedicated API, not current page. */}
            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              className="pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white appearance-none cursor-pointer transition-all hover:bg-slate-100 min-w-[150px]"
            >
              <option value="all">All Agents</option>
              {agentsList.map(agent => (
                <option key={agent.id} value={agent.id}>{agent.name}</option>
              ))}
            </select>
          </div>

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
              <option value="status_change">Status Changed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div className="grid grid-cols-12 gap-4 px-8 py-4 bg-slate-50 border-b border-slate-200 text-[11px] font-black text-slate-400 uppercase tracking-widest">
          <div className="col-span-2">Agent</div>
          <div className="col-span-2">Action</div>
          <div className="col-span-2">Target Entity</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-3">Details</div>
          <div className="col-span-1 text-right">Time</div>
        </div>

        <div className="overflow-y-auto flex-1">
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : filteredLogs.length > 0 ? (
            filteredLogs.map((log) => (
              <div key={log.id} className="grid grid-cols-12 gap-4 px-8 py-5 border-b border-slate-100 hover:bg-slate-50 transition-colors items-center group">
                <div className="col-span-2 flex items-center space-x-3">
                  <img src={log.agentAvatar} alt={log.agentName} className="w-9 h-9 rounded-full border border-slate-200" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-700 transition-colors truncate" title={log.agentName}>{log.agentName}</p>
                    <p className="text-[10px] text-slate-500 truncate" title={log.businessName}>{log.businessName}</p>
                    <p className="text-[10px] text-slate-400 font-mono bg-slate-100 px-1.5 rounded w-fit mt-0.5 truncate">{log.agentId}</p>
                  </div>
                </div>
                <div className="col-span-2">{getActionLabel(log.actionType)}</div>
                <div className="col-span-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate" title={log.entityName}>{log.entityName}</p>
                    <p className="text-[10px] text-slate-500 font-mono flex items-center mt-0.5">
                      <span className="bg-slate-100 px-1 rounded border border-slate-200 truncate" title={log.entityId}>{log.entityId || `TREK${log.trekId}`}</span>
                    </p>
                  </div>
                </div>
                <div className="col-span-2">{getStatusBadge(log.currentStatus)}</div>
                <div className="col-span-3 min-w-0">
                  <p className="text-xs text-slate-600 leading-relaxed font-medium line-clamp-2" title={log.details}>{log.details}</p>
                </div>
                <div className="col-span-1 text-right">
                  <span className="text-[10px] font-bold text-slate-700 whitespace-nowrap">{formatDateTime(log.timestamp).split(',')[0]}</span>
                  {/* BUGFIX [AL-8]: Time column shows actual time, not year. */}
                  <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">
                    {new Date(log.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
                  </span>
                </div>
              </div>
            ))
          ) : (
            // BUGFIX [AL-11]: Show "No results" message when filters yield zero results.
            <div className="flex flex-col items-center justify-center h-48 text-slate-400">
              <FileClock size={32} className="mb-2 opacity-20" />
              <p className="text-sm">
                {hasActiveFilters ? 'No log entries found matching your criteria.' : 'No audit logs available.'}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap">Rows per page</span>
              <select
                value={pageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                disabled={loading}
                className="border border-slate-200 rounded-lg text-xs font-bold text-slate-600 py-1.5 px-2 bg-white hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer transition-all disabled:opacity-50"
              >
                {[10, 20, 50, 100].map(size => <option key={size} value={size}>{size}</option>)}
              </select>
            </div>
            <span className="text-slate-200 text-sm">|</span>
            {/* BUGFIX [AL-4]: displayTotal shows filtered count when filters active, server total otherwise. */}
            <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap">
              <span className="font-bold text-slate-600">{displayTotal === 0 ? 0 : (currentPage - 1) * pageSize + 1}</span>
              {' – '}
              <span className="font-bold text-slate-600">{Math.min(currentPage * pageSize, displayTotal)}</span>
              {' of '}
              <span className="font-bold text-slate-600">{displayTotal}</span>
              {' records'}
              {hasActiveFilters && totalRecords > 0 && (
                <span className="text-slate-400 ml-1">(filtered from {totalRecords})</span>
              )}
            </span>
          </div>

          {/* BUGFIX [AL-11]: Pagination hidden when filtered results are empty. */}
          {showPagination && (
            <div className="flex items-center gap-1">
              <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1 || loading}
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 text-xs font-bold hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all" title="First page">«</button>
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1 || loading}
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                <ChevronLeft size={13} />
              </button>
              {getPageNumbers().map((page, idx) =>
                page === '...' ? (
                  <span key={`ellipsis-${idx}`} className="w-8 h-8 flex items-center justify-center text-xs text-slate-400">···</span>
                ) : (
                  <button key={page} onClick={() => setCurrentPage(page as number)} disabled={loading}
                    className={`w-8 h-8 rounded-lg border text-xs font-bold transition-all disabled:cursor-not-allowed ${currentPage === page ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-200' : 'bg-white border-slate-200 text-slate-600 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-600'}`}>
                    {page}
                  </button>
                )
              )}
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages || loading}
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                <ChevronRight size={13} />
              </button>
              <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages || loading}
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 text-xs font-bold hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all" title="Last page">»</button>
            </div>
          )}

          {/* BUGFIX [AL-12]: Export fetches all records from server, not just current page. */}
          <button onClick={handleExportCsv} disabled={loading}
            className="text-[11px] font-bold uppercase tracking-wide text-slate-400 hover:text-indigo-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap">
            ↓ Export CSV
          </button>
        </div>
      </div>
    </div>
  );
};
