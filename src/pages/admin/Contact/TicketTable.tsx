
import React, { useState, useMemo } from 'react';
import { formatDate, formatDuration, isDurationAlert, isWithinDateRange, maskData } from './index';
import { TicketStatus, Priority, Ticket, VendorTicket, UserTicket } from '../../../../types';
import { Badge } from './Badge';
import { UI } from './UniversalStyles';
import { ChevronLeft, ChevronRight, Search, Briefcase, UserRound, Filter, Calendar } from 'lucide-react';

interface TicketTableProps {
  data: Ticket[];
  type: 'vendor' | 'user';
  revealPII: boolean;
  title: string;
  subtitle: string;
  setChatTicket: any;
}

const PAGE_SIZE = 12;

export const TicketTable: React.FC<TicketTableProps> = ({ data, type, revealPII, title, subtitle, setChatTicket }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({
    query: '',
    status: 'All',
    priority: 'All',
    fromDate: '',
    toDate: ''
  });

  const filteredData = useMemo(() => {
    const q = filters.query.toLowerCase();
    return data.filter(t => {
      const matchesSearch = t.ticket_id.toLowerCase().includes(q) || 
                            t.assigned_agent_name.toLowerCase().includes(q) ||
                            (type === 'vendor' ? (t as VendorTicket).vendor_name : (t as UserTicket).user_name).toLowerCase().includes(q);
      
      const matchesStatus = filters.status === 'All' || t.status === filters.status;
      const matchesPriority = filters.priority === 'All' || t.priority === filters.priority;
      const matchesDate = isWithinDateRange(t.created_at, filters.fromDate, filters.toDate);
      
      return matchesSearch && matchesStatus && matchesPriority && matchesDate;
    });
  }, [data, filters, type]);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredData.slice(start, start + PAGE_SIZE);
  }, [filteredData, currentPage]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));

  const handleFilterChange = (key: keyof typeof filters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  return (
    <div className={UI.card}>
      {/* Header & Filters */}
      <div className="p-6 border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${type === 'vendor' ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'}`}>
              {type === 'vendor' ? <Briefcase size={20}/> : <UserRound size={20}/>}
            </div>
            <div>
              <h2 className={UI.h2}>{title}</h2>
              <p className={UI.labelSmall}>{subtitle}</p>
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input 
              className={UI.input + " pl-10 w-64"} 
              placeholder="Search IDs, Names, Agents..." 
              value={filters.query} 
              onChange={e => handleFilterChange('query', e.target.value)} 
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 py-3 border-t border-slate-50">
          <div className="flex items-center gap-2">
            <Calendar size={14} className="text-slate-400" />
            <span className={UI.labelSmall}>Range:</span>
            <input type="date" className={UI.input} value={filters.fromDate} onChange={e => handleFilterChange('fromDate', e.target.value)} />
            <span className="text-slate-300 text-xs">to</span>
            <input type="date" className={UI.input} value={filters.toDate} onChange={e => handleFilterChange('toDate', e.target.value)} />
          </div>
          <div className="h-6 w-px bg-slate-200 mx-2" />
          <div className="flex items-center gap-3">
            <Filter size={14} className="text-slate-400" />
            <select className={UI.input} value={filters.status} onChange={e => handleFilterChange('status', e.target.value)}>
              <option value="All">All Status</option>
              {Object.values(TicketStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select className={UI.input} value={filters.priority} onChange={e => handleFilterChange('priority', e.target.value)}>
              <option value="All">All Priority</option>
              {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Responsive Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className={UI.th}>ID / Date</th>
              <th className={UI.th}>Agent</th>
              <th className={UI.th}>{type === 'vendor' ? 'Vendor' : 'Customer'}</th>
              <th className={UI.th}>Contact</th>
              {type === 'user' && <th className={UI.th}>Category</th>}
              <th className={UI.th}>Resolution Time</th>
              <th className={UI.th}>Priority</th>
              <th className={UI.th}>Subject</th>
              <th className={UI.th}>Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginatedData.map(ticket => {
              const phone = type === 'vendor' ? (ticket as VendorTicket).vendor_phone : (ticket as UserTicket).user_phone;
              const email = type === 'vendor' ? (ticket as VendorTicket).vendor_email : (ticket as UserTicket).user_email;
              const entityName = type === 'vendor' ? (ticket as VendorTicket).vendor_name : (ticket as UserTicket).user_name;
              const entityId = type === 'vendor' ? (ticket as VendorTicket).vendor_id : (ticket as UserTicket).user_id;

              return (
                <tr key={ticket.ticket_id} className="hover:bg-slate-50/50 transition-colors group" onClick={()=>setChatTicket(ticket)}>
                  <td className={UI.td}>
                    <div className={`font-black ${type === 'vendor' ? 'text-indigo-600' : 'text-emerald-600'}`}>{ticket.ticket_id}</div>
                    <div className="text-[9px] text-slate-400 uppercase font-bold">{formatDate(ticket.created_at)}</div>
                  </td>
                  <td className={UI.td}>
                    <div className="font-black text-slate-800">{ticket.assigned_agent_name}</div>
                    <div className="text-[9px] text-slate-400">{ticket.assigned_agent_id}</div>
                  </td>
                  <td className={UI.td}>
                    <div className="font-bold text-slate-900">{entityName}</div>
                    <div className="text-[9px] text-indigo-400 font-black">{entityId}</div>
                  </td>
                  <td className={UI.td}>
                    <div className="text-[10px] text-slate-700 font-semibold">{revealPII ? phone : maskData(phone, 'phone')}</div>
                    <div className="text-[9px] text-slate-400 lowercase">{revealPII ? email : maskData(email, 'email')}</div>
                  </td>
                  {type === 'user' && (
                    <td className={UI.td}>
                      <div className="text-[9px] font-black text-slate-800 uppercase">{(ticket as UserTicket).category}</div>
                      {(ticket as UserTicket).trek_id && <Badge type="trek" value={(ticket as UserTicket).trek_status || 'Upcoming'} />}
                    </td>
                  )}
                  <td className={UI.td}>
                    <div className={`text-[10px] font-black ${isDurationAlert(ticket.duration_sec) ? 'text-rose-600' : 'text-slate-500'}`}>
                      {formatDuration(ticket.duration_sec)}
                    </div>
                  </td>
                  <td className={UI.td}><Badge type="priority" value={ticket.priority} /></td>
                  <td className={UI.td}><div className="font-bold text-slate-800 text-[10px] line-clamp-1 max-w-[150px]">{ticket.issue_title}</div></td>
                  <td className={UI.td}><Badge type="status" value={ticket.status} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-4 bg-slate-50 flex items-center justify-between border-t border-slate-200">
        <span className={UI.labelSmall}>Entry {paginatedData.length > 0 ? (currentPage - 1) * PAGE_SIZE + 1 : 0} to {Math.min(currentPage * PAGE_SIZE, filteredData.length)} of {filteredData.length}</span>
        <div className="flex gap-2">
          <button 
            disabled={currentPage === 1} 
            onClick={() => setCurrentPage(p => p - 1)} 
            className="p-2 border border-slate-200 rounded-lg bg-white shadow-sm hover:bg-slate-50 disabled:opacity-30 transition-all"
          >
            <ChevronLeft size={14}/>
          </button>
          <div className="flex items-center px-4 text-[10px] font-black text-slate-500">
            Page {currentPage} / {totalPages}
          </div>
          <button 
            disabled={currentPage === totalPages} 
            onClick={() => setCurrentPage(p => p + 1)} 
            className="p-2 border border-slate-200 rounded-lg bg-white shadow-sm hover:bg-slate-50 disabled:opacity-30 transition-all"
          >
            <ChevronRight size={14}/>
          </button>
        </div>
      </div>
    </div>
  );
};
