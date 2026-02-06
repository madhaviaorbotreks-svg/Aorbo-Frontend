import React, { useMemo } from 'react';
import { Ticket, TicketStatus } from '../../../Type/LiveChatTypes';
import { MAX_QUEUE_VISIBLE, MAX_CLOSED_VISIBLE } from './constants';
import { MessageSquare, CheckCircle, Clock, User, ArrowRight, XCircle, ShieldAlert } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface SidebarProps {
  tickets: Ticket[];
  activeChatId: string | null;
  onSelectTicket: (id: string) => void;
  isMinimized: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ tickets, activeChatId, onSelectTicket, isMinimized }) => {
  
  const { queuedTickets, closedTickets } = useMemo(() => {
    const queued = tickets.filter(t => t.status === TicketStatus.QUEUED || t.status === TicketStatus.ACTIVE).sort((a, b) => {
      if (a.status === TicketStatus.ACTIVE && b.status !== TicketStatus.ACTIVE) return -1;
      if (b.status === TicketStatus.ACTIVE && a.status !== TicketStatus.ACTIVE) return 1;
      return b.createdAt.getTime() - a.createdAt.getTime();
    });

    const closed = tickets.filter(t => [TicketStatus.RESOLVED, TicketStatus.ESCALATED, TicketStatus.CANCELLED].includes(t.status)).sort((a, b) => b.lastActivityAt.getTime() - a.lastActivityAt.getTime());
    return { queuedTickets: queued, closedTickets: closed };
  }, [tickets]);

  if (isMinimized) {
    return (
      <div className="w-16 bg-slate-900 h-full flex flex-col items-center py-4 space-y-6 border-r border-slate-800">
         <div className="relative">
            <MessageSquare className="text-white" />
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {queuedTickets.length}
            </span>
         </div>
         <CheckCircle className="text-slate-500" />
      </div>
    );
  }

  return (
    <div className="w-80 bg-white h-full flex flex-col border-r border-slate-200 shadow-xl z-10">
      {/* Queue Panel Header */}
      <div className="p-4 bg-slate-50 border-b border-slate-100">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex justify-between items-center mb-1">
          Active Queue
          <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-md text-xs font-bold">{queuedTickets.length}</span>
        </h2>
        <p className="text-[10px] text-slate-400">Assigned tickets pending action</p>
      </div>

      {/* Queue List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-slate-50/50">
        {queuedTickets.slice(0, MAX_QUEUE_VISIBLE).map(ticket => (
          <div
            key={ticket.id}
            onClick={() => onSelectTicket(ticket.id)}
            className={`group p-4 rounded-xl border cursor-pointer transition-all relative hover:-translate-y-0.5 ${
              activeChatId === ticket.id
                ? 'bg-white border-blue-500 shadow-md ring-1 ring-blue-100'
                : 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-sm'
            }`}
          >
            {/* Active Indicator Strip */}
            {ticket.status === TicketStatus.ACTIVE && (
               <div className="absolute left-0 top-4 bottom-4 w-1 bg-blue-500 rounded-r"></div>
            )}

            <div className="flex justify-between items-start mb-2 pl-2">
              <div className="flex flex-col">
                 <span className="font-bold text-slate-800 text-sm leading-tight truncate max-w-[180px]">{ticket.vendorName}</span>
                 <span className="text-[10px] text-slate-400 font-mono mt-0.5">{ticket.ticket_id}</span>
                 <span className="text-[10px] text-slate-400 font-mono mt-0.5"><b>Reason:</b> {ticket.description}</span>
              </div>
              {ticket.status === TicketStatus.ACTIVE ? (
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-sm shadow-green-200"></div>
              ) : (
                 <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
              )}
            </div>

            <div className="flex justify-between items-end pl-2">
               <div className="text-[10px] text-slate-500 flex items-center gap-1">
                  <Clock size={10} />
                  {formatDistanceToNow(ticket.lastActivityAt, { addSuffix: true })}
               </div>
               
               {(ticket.unreadCount || 0) > 0 ? (
                 <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm shadow-red-200 animate-bounce">
                   {ticket.unreadCount} new
                 </span>
               ) : (
                  <ArrowRight size={14} className="text-slate-300 group-hover:text-blue-500 transition-colors" />
               )}
            </div>
          </div>
        ))}

        {queuedTickets.length === 0 && (
          <div className="flex flex-col items-center justify-center h-40 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl m-2">
            <Clock size={24} className="mb-2 opacity-50"/>
            <span className="text-sm font-medium">Queue is empty</span>
          </div>
        )}
      </div>

      {/* Closed Tickets Section */}
      <div className="h-1/3 bg-slate-100 border-t border-slate-200 flex flex-col">
        <div className="px-4 py-3 bg-slate-100 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Closed History</h2>
          <span className="text-[10px] text-slate-400 font-mono bg-slate-200 px-1.5 rounded">{closedTickets.length}</span>
        </div>
        <div className="overflow-y-auto flex-1 p-2 space-y-2">
          {closedTickets.slice(0, MAX_CLOSED_VISIBLE).map(ticket => (
            <div key={ticket.id} className="bg-white p-3 rounded-lg border border-slate-200 text-xs hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => onSelectTicket(ticket.id)}>
              <div className="flex justify-between mb-1">
                <span className="font-bold text-slate-700 truncate max-w-[150px]">{ticket.vendorName}</span>
                <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded font-bold uppercase text-[9px] ${
                  ticket.status === TicketStatus.RESOLVED ? 'text-green-700 bg-green-50 border border-green-100' :
                  ticket.status === TicketStatus.ESCALATED ? 'text-orange-700 bg-orange-50 border border-orange-100' :
                  'text-red-700 bg-red-50 border border-red-100'
                }`}>
                  {ticket.status === TicketStatus.RESOLVED && <CheckCircle size={8} />}
                  {ticket.status === TicketStatus.ESCALATED && <ShieldAlert size={8} />}
                  {ticket.status === TicketStatus.CANCELLED && <XCircle size={8} />}
                  {ticket.status === TicketStatus.RESOLVED ? 'Resolved' : ticket.status === TicketStatus.ESCALATED ? 'Escalated' : 'Cancelled'}
                </span>
              </div>
              <div className="text-slate-400 flex justify-between">
                 <span className="truncate max-w-[100px]">{ticket.ticket_id}</span>
                 <span className="truncate max-w-[80px]">{ticket.issueType=='accounts_issue' ? "Account Issue" : "Technical Issue"}</span>
              </div>
                 <span className="text-[10px] text-slate-400 font-mono mt-0.5"><b>Reason:</b> {ticket.description}</span>
            </div>
          ))}
          {closedTickets.length === 0 && (
             <div className="text-center py-6 text-slate-400 text-xs italic">No closed tickets yet.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;