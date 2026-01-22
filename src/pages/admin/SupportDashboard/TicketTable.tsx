
import React, { useState, useMemo } from 'react';
import { User, Priority, Role, HistoryEventType, Ticket } from '../../../Type/SupportDashboardTypes';
import Badge from './Badge';
import SlaProgressBar from './SlaProgressBar';
import { ChevronDownIcon, ImageIcon, EyeIcon, CheckCircleIcon, ArrowUpCircleIcon, PlayIcon } from './icons';
import ExpandableText from './ExpandableText';
import { format } from 'date-fns';

interface TicketTableProps {
  tickets: Ticket[];
  users: User[];
  user: User;
  viewType: 'queue' | 'opened' | 'resolved';
  onViewTicket: (ticket: Ticket) => void;
  onStartTicket: (ticket: Ticket) => void;
  onResolveTicket: (ticket: Ticket) => void;
  onEscalateTicket: (ticket: Ticket) => void;
  slaStatusByTicketId: Record<number, { isOverdue: boolean; isApproaching: boolean }>;
  onViewProof: (url: string) => void;
  isTeamOverview?: boolean;
}

type SortKey = 'id' | 'priority' | 'sla' | 'created_at';
type SortDirection = 'asc' | 'desc';

// Module-level cache for deterministic agent coloring
const agentColorCache = new Map<number, string>();
const availableColors = [
  'bg-sky-50 hover:bg-sky-100 border-l-4 border-sky-400', 
  'bg-emerald-50 hover:bg-emerald-100 border-l-4 border-emerald-400',
  'bg-amber-50 hover:bg-amber-100 border-l-4 border-amber-400', 
  'bg-violet-50 hover:bg-violet-100 border-l-4 border-violet-400',
  'bg-rose-50 hover:bg-rose-100 border-l-4 border-rose-400', 
  'bg-indigo-50 hover:bg-indigo-100 border-l-4 border-indigo-400',
];

const getAgentColor = (agentId: number): string => {
  if (agentColorCache.has(agentId)) return agentColorCache.get(agentId)!;
  const colorIndex = Math.abs(agentId * 2654435761) % availableColors.length;
  const color = availableColors[colorIndex];
  agentColorCache.set(agentId, color);
  return color;
};

const TrekStatusBadge: React.FC<{ status: 'Completed' | 'Upcoming' | 'Ongoing' | 'Cancelled'}> = ({ status }) => {
    let colors = 'bg-slate-100 text-slate-800';
    if (status === 'Completed') colors = 'bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-800 border border-emerald-200';
    if (status === 'Ongoing') colors = 'bg-gradient-to-r from-yellow-100 to-amber-100 text-yellow-800 border border-yellow-200';
    if (status === 'Upcoming') colors = 'bg-gradient-to-r from-blue-100 to-sky-100 text-blue-800 border border-blue-200';
    if (status === 'Cancelled') colors = 'bg-gradient-to-r from-red-100 to-rose-100 text-red-800 border border-red-200';
    return <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full shadow-sm ${colors}`}>{status}</span>;
};

// Helper function to map API priority to Priority enum
const mapPriority = (priority: string): Priority => {
  const priorityMap: Record<string, Priority> = {
    'critical': Priority.Critical,
    'high': Priority.High,
    'medium': Priority.Medium,
    'low': Priority.Low
  };
  return priorityMap[priority.toLowerCase()] || Priority.Medium;
};

// Helper function to extract SLA hours from string
const extractSlaHours = (slaString: string): number => {
  const match = slaString.match(/(\d+)h/);
  return match ? parseInt(match[1], 10) : 72;
};

const TicketTable: React.FC<TicketTableProps> = ({ tickets, users, user, viewType, onViewTicket, onStartTicket, onResolveTicket, onEscalateTicket, slaStatusByTicketId, onViewProof, isTeamOverview }) => {
    const [sortKey, setSortKey] = useState<SortKey>('created_at');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
 const getStatusColor = (status:any) => {
        const colors = {
            'open': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'active': 'bg-blue-100 text-blue-800 border-blue-200',
            'resolved': 'bg-green-100 text-green-800 border-green-200'
        };
        return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
    };
    const priorityOrder: Record<Priority, number> = { [Priority.Critical]: 4, [Priority.High]: 3, [Priority.Medium]: 2, [Priority.Low]: 1 };

    const sortedTickets = useMemo(() => {
        return [...tickets].sort((a, b) => {
        let comparison = 0;
      switch (sortKey) {
        case 'id':
          comparison = b.id - a.id;
          break;
        case 'priority':
          const priorityA = mapPriority(a.priority);
          const priorityB = mapPriority(b.priority);
          comparison = priorityOrder[priorityB] - priorityOrder[priorityA];
          break;
        case 'sla':
          const slaHoursA = extractSlaHours(a.sla);
          const slaHoursB = extractSlaHours(b.sla);
          comparison = slaHoursA - slaHoursB;
          break;
        case 'created_at':
          comparison = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          break;
      }
      
      return sortDirection === 'asc' ? -comparison : comparison;
    });
  }, [tickets, sortKey, sortDirection]);

    const handleSort = (key: SortKey) => {
        if (sortKey === key) { setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');}
        else { setSortKey(key); setSortDirection('desc'); }
    };
    
    const getAgentDetails = (agentId: number) => users.find(u => u.id === agentId);

    const getRowClass = (ticket: Ticket) => {
        const status = slaStatusByTicketId[ticket.id];
        if (status?.isOverdue) return 'bg-red-50/80 hover:bg-red-100 border-l-4 border-red-500';
        if (status?.isApproaching) return 'bg-amber-50/80 hover:bg-amber-100 animate-pulseOutline border-l-4 border-amber-500';
        return 'bg-white hover:bg-slate-50 border-l-4 border-transparent group';
    };

    const SortableHeader: React.FC<{ sortKey: SortKey, children: React.ReactNode, className?: string }> = ({ sortKey: key, children, className }) => (
        <th scope="col" className={`px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-indigo-600 transition-colors ${className}`} onClick={() => handleSort(key)}>
        <div className="flex items-center">{children}{sortKey === key && (<ChevronDownIcon className={`w-4 h-4 ml-1 transition-transform ${sortDirection === 'asc' ? 'rotate-180' : ''}`} />)}</div>
        </th>
    );
    
    const columnHeader = isTeamOverview ? "Team Member / Agent Details" : "Source / Agent";

  // Function to get ticket status display
  const getStatusDisplay = (status: string) => {
    const statusMap: Record<string, { text: string; color: string }> = {
      'open': { text: 'Open', color: 'bg-blue-100 text-blue-800' },
      'in_progress': { text: 'In Progress', color: 'bg-amber-100 text-amber-800' },
      'resolved': { text: 'Resolved', color: 'bg-emerald-100 text-emerald-800' },
      'closed': { text: 'Closed', color: 'bg-slate-100 text-slate-800' },
      'escalated': { text: 'Escalated', color: 'bg-orange-100 text-orange-800' }
    };
    
    const display = statusMap[status.toLowerCase()] || { text: status, color: 'bg-slate-100 text-slate-800' };
    return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${display.color}`}>{display.text}</span>;
  };

  return (
    <div className="overflow-x-auto rounded-lg shadow-sm border border-slate-200">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50/80 backdrop-blur-sm">
          <tr>
            <SortableHeader sortKey="id">Ticket ID &amp; Date</SortableHeader>
            <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">{columnHeader}</th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Requester</th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Contact</th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Issue / Reason</th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
           
            <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Last Comments</th>
            <th scope="col" className="px-4 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Proofs</th>
            <th scope="col" className="relative px-4 py-3"><span>Actions</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {sortedTickets.map(ticket => {
            const assignedAgent = getAgentDetails(ticket.assigned_to);
            
            // Simplified source/agent display for now
            let sourceAgentDisplay: React.ReactNode = null;
            
            if (isTeamOverview) {
              sourceAgentDisplay = assignedAgent ? (
                <>
                  <div className="font-bold text-slate-800">{assignedAgent.agentId || `AG${assignedAgent.id}`}</div>
                  <div className="text-indigo-600">{assignedAgent.name}</div>
                </>
              ) : (
                <span className="text-slate-400">Unassigned</span>
              );
            } else {
              sourceAgentDisplay = (
                <div className="text-sm text-slate-600 italic bg-slate-100 px-2 py-0.5 rounded inline-block">
                  {assignedAgent ? `Assigned to: ${assignedAgent.name}` : 'Unassigned'}
                </div>
              );
            }

            // Check if ticket is resolved
            const isResolved = ticket.status === 'resolved' || ticket.status === 'closed';
            const resolvedDate = ticket.resolved_at ? format(new Date(ticket.resolved_at), 'dd-MMM-yyyy hh:mm a') : null;

            return (
              <tr key={ticket.id} className={`${getRowClass(ticket)} transition-colors duration-150`}>
                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-slate-900 align-top">
                  <div className="font-bold text-indigo-900">#{ticket.id}</div>
                  {ticket.ticket_id && (
                    <div className="text-xs text-slate-500">Ref: {ticket.ticket_id}</div>
                  )}
                  <div className="text-xs text-slate-500">{format(new Date(ticket.created_at), 'dd-MMM-yyyy')}</div>
                  <div className="text-xs text-slate-400">{format(new Date(ticket.created_at), 'hh:mm a')}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 align-top">
                  {sourceAgentDisplay}
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 align-top">
                  <div className="font-semibold text-slate-800">{ticket.customer?.name || ticket.name}</div>
                  <div className="text-xs text-slate-500">ID: {ticket.customer?.id || ticket.customer_id}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 align-top">
                  <div>{ticket.customer?.phone || ticket.phone_number}</div>
                  <div className="text-xs text-slate-400">{ticket.customer?.email || ticket.email}</div>
                </td>
                <td className="px-4 py-4 text-sm text-slate-500 align-top whitespace-nowrap">
                  <div className="font-semibold text-slate-800">{ticket.issue_type.replace(/_/g, ' ')}</div>
                </td>
                
               <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-full border ${getStatusColor(ticket.status)}`}>
                                        {ticket?.status?.toUpperCase()}
                                    </span>
                                </td>
                <td className="px-4 py-4 text-sm text-slate-500 align-top max-w-xs">
                  <ExpandableText text={ticket.last_comment} maxLength={100} />
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 align-top text-center">
                  {ticket.Escalate_status ? (
                    <button onClick={() => onViewProof(ticket.Escalate_status)} className="text-indigo-500 hover:text-indigo-700 p-1.5 rounded-full hover:bg-indigo-50 transition-colors" title="View escalation details">
                      <ImageIcon className="w-6 h-6" />
                    </button>
                  ) : '-'}
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium align-top">
                  {viewType === 'queue' ? (
                    <button onClick={() => onStartTicket(ticket)} className="flex items-center gap-1 px-4 py-1.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-600 rounded-md hover:from-indigo-600 hover:to-purple-700 shadow-sm hover:shadow transition-all transform hover:-translate-y-0.5">
                      <PlayIcon className="w-4 h-4" /> Start
                    </button>
                  ) : isResolved ? (
                    <button onClick={() => onViewTicket(ticket)} className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-sky-500 to-blue-600 rounded-md hover:from-sky-600 hover:to-blue-700 shadow-sm transition-all">
                      <EyeIcon className="w-3.5 h-3.5" /> View Details
                    </button>
                  ) : (
                    <div className="flex flex-col gap-2 w-full max-w-[150px] ml-auto">
                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          onClick={() => onViewTicket(ticket)} 
                          className="flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-sky-500 to-blue-600 rounded-md hover:from-sky-600 hover:to-blue-700 shadow-sm transition-all"
                        >
                          <EyeIcon className="w-3.5 h-3.5" /> View
                        </button>
                        {ticket?.status !== 'escalated' && user?.prefix !== 'team head' && (
                        <button 
                          onClick={() => onEscalateTicket(ticket)} 
                          className="flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-orange-400 to-red-500 rounded-md hover:from-orange-500 hover:to-red-600 shadow-sm transition-all"
                        >
                          <ArrowUpCircleIcon className="w-3.5 h-3.5" /> Escalate
                        </button>
                        )}
                      </div>
                      {ticket?.status !== 'resolved' && (
                      <button 
                        onClick={() => onResolveTicket(ticket)} 
                        className="flex items-center justify-center gap-1 w-full px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-emerald-500 to-green-600 rounded-md hover:from-emerald-600 hover:to-green-700 shadow-sm transition-all"
                      >
                        <CheckCircleIcon className="w-3.5 h-3.5" /> Resolve
                      </button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {tickets.length === 0 && (<div className="text-center py-12 text-slate-500 italic">No tickets found in this view.</div>)}
    </div>
  );
};

export default TicketTable;
