import React, { useState, useMemo } from 'react';
import { Ticket, TicketStatus } from '../../../Type/LiveChatTypes';

import { format } from 'date-fns';
import { Search, Filter, ArrowLeft, CheckCircle, ShieldAlert, XCircle, ChevronDown, FileQuestion } from 'lucide-react';

interface HistoryViewProps {
  tickets: Ticket[];
  onBack: () => void;
}

const HistoryView: React.FC<HistoryViewProps> = ({ tickets, onBack }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Filter only closed tickets base list
  const historyTickets = useMemo(() => tickets.filter(t => 
    [TicketStatus.RESOLVED, TicketStatus.ESCALATED, TicketStatus.CANCELLED].includes(t.status)
  ), [tickets]);

  // Apply Search and Status Filters
  const filteredTickets = useMemo(() => {
    return historyTickets.filter(ticket => {
      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        ticket.id.toLowerCase().includes(query) ||
        ticket.vendorName.toLowerCase().includes(query) ||
        ticket.vendorId.toLowerCase().includes(query) ||
        (ticket.issueType && ticket.issueType.toLowerCase().includes(query));

      const matchesStatus = statusFilter === 'ALL' || ticket.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [historyTickets, searchQuery, statusFilter]);

  return (
    <div className="flex-1 h-full flex flex-col bg-slate-50 relative">
      {/* Backdrop for closing dropdown */}
      {isFilterOpen && (
        <div className="fixed inset-0 z-40 cursor-default" onClick={() => setIsFilterOpen(false)}></div>
      )}

      {/* Header */}
      <div className="p-6 border-b border-slate-200 bg-white shadow-sm flex justify-between items-center z-50 relative">
         <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
               <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl font-bold text-slate-800">Chat History</h1>
         </div>
         
         <div className="flex gap-3">
            {/* Search Input */}
            <div className="relative group">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={16} />
               <input 
                 type="text" 
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 placeholder="Search vendor, ID or issue..." 
                 className="pl-9 pr-8 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none w-72 transition-all shadow-sm"
               />
               {searchQuery && (
                 <button 
                   onClick={() => setSearchQuery('')}
                   className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-100 transition-all"
                 >
                   <XCircle size={14} />
                 </button>
               )}
            </div>

            {/* Filter Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className={`flex items-center gap-2 px-4 py-2.5 border rounded-xl text-sm font-medium transition-all shadow-sm ${
                  statusFilter !== 'ALL' || isFilterOpen
                    ? 'bg-slate-900 text-white border-slate-900 ring-2 ring-slate-900/20' 
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                 <Filter size={16} /> 
                 <span>{statusFilter === 'ALL' ? 'Filter Status' : statusFilter.charAt(0) + statusFilter.slice(1).toLowerCase()}</span>
                 <ChevronDown size={14} className={`ml-1 transition-transform duration-200 ${isFilterOpen ? 'rotate-180' : ''}`} />
              </button>

              {isFilterOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 z-50 animate-in fade-in zoom-in-95 duration-100 overflow-hidden">
                   <div className="p-1.5">
                      <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Select Status</div>
                      {['ALL', TicketStatus.RESOLVED, TicketStatus.ESCALATED, TicketStatus.CANCELLED].map(status => (
                         <button
                           key={status}
                           onClick={() => {
                             setStatusFilter(status);
                             setIsFilterOpen(false);
                           }}
                           className={`w-full flex items-center justify-between px-3 py-2.5 text-sm rounded-lg mb-0.5 transition-colors ${
                             statusFilter === status 
                               ? 'bg-indigo-50 text-indigo-700 font-bold' 
                               : 'text-slate-600 hover:bg-slate-50 font-medium'
                           }`}
                         >
                            <span>{status === 'ALL' ? 'All Tickets' : status.charAt(0) + status.slice(1).toLowerCase()}</span>
                            {statusFilter === status && <CheckCircle size={14} className="text-indigo-600" />}
                         </button>
                      ))}
                   </div>
                </div>
              )}
            </div>
         </div>
      </div>

      <div className="p-6 overflow-y-auto">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
           <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                 <tr>
                    <th className="px-6 py-4">Ticket ID</th>
                    <th className="px-6 py-4">Vendor</th>
                    <th className="px-6 py-4">Issue Type</th>
                    <th className="px-6 py-4">Date & Time</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Resolution</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                 {historyTickets.length === 0 ? (
                    <tr>
                       <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic">
                          <div className="flex flex-col items-center gap-3">
                             <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                                <FileQuestion className="text-slate-300" size={24} />
                             </div>
                             <span>No closed tickets history available yet.</span>
                          </div>
                       </td>
                    </tr>
                 ) : filteredTickets.length === 0 ? (
                    <tr>
                       <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                          <div className="flex flex-col items-center gap-3">
                             <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100">
                                <Search className="text-slate-400" size={24} />
                             </div>
                             <p className="font-medium">No results found for "<span className="text-slate-800">{searchQuery}</span>"</p>
                             <button 
                               onClick={() => { setSearchQuery(''); setStatusFilter('ALL'); }}
                               className="text-indigo-600 text-xs font-bold hover:underline"
                             >
                                Clear all filters
                             </button>
                          </div>
                       </td>
                    </tr>
                 ) : (
                    filteredTickets.map(ticket => (
                       <tr key={ticket.id} className="hover:bg-slate-50 transition-colors group">
                          <td className="px-6 py-4 font-mono text-slate-600 group-hover:text-slate-900">{ticket.id}</td>
                          <td className="px-6 py-4">
                             <div className="font-medium text-slate-900">{ticket.vendorName}</div>
                             <div className="text-xs text-slate-400 group-hover:text-blue-500 transition-colors">{ticket.vendorId}</div>
                          </td>
                          <td className="px-6 py-4 text-slate-700">{ticket.issueType || '—'}</td>
                          <td className="px-6 py-4 text-slate-600">
                             {format(ticket.lastActivityAt, 'MMM d, yyyy • h:mm a')}
                          </td>
                          <td className="px-6 py-4">
                             <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
                                ticket.status === TicketStatus.RESOLVED ? 'bg-green-50 text-green-700 border-green-200' :
                                ticket.status === TicketStatus.ESCALATED ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                'bg-red-50 text-red-700 border-red-200'
                             }`}>
                                {ticket.status === TicketStatus.RESOLVED && <CheckCircle size={12} />}
                                {ticket.status === TicketStatus.ESCALATED && <ShieldAlert size={12} />}
                                {ticket.status === TicketStatus.CANCELLED && <XCircle size={12} />}
                                {ticket.status}
                             </span>
                          </td>
                          <td className="px-6 py-4 text-slate-500 truncate max-w-xs">
                             {ticket.status === TicketStatus.ESCALATED && ticket.id === 'TKT-999' /* Just a mock check, normally in DB */ 
                               ? `Escalated to ${'Accounts'}` 
                               : 'Closed by Agent'}
                          </td>
                       </tr>
                    ))
                 )}
              </tbody>
           </table>
        </div>
        <div className="mt-4 text-center text-xs text-slate-400">
           Showing {filteredTickets.length} of {historyTickets.length} records
        </div>
      </div>
    </div>
  );
};

export default HistoryView;