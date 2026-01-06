
import React, { useState, useMemo } from 'react';
import { Ticket, User, Priority, Role, HistoryEventType } from '../../../Type/SupportDashboardTypes';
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
  slaStatusByTicketId: Record<string, { isOverdue: boolean; isApproaching: boolean }>;
  onViewProof: (url: string) => void;
  isTeamOverview?: boolean;
}

type SortKey = 'id' | 'priority' | 'sla';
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
}

const TicketTable: React.FC<TicketTableProps> = ({ tickets, users, user, viewType, onViewTicket, onStartTicket, onResolveTicket, onEscalateTicket, slaStatusByTicketId, onViewProof, isTeamOverview }) => {
    const [sortKey, setSortKey] = useState<SortKey>('id');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

    const priorityOrder: Record<Priority, number> = { [Priority.Critical]: 4, [Priority.High]: 3, [Priority.Medium]: 2, [Priority.Low]: 1 };

    const sortedTickets = useMemo(() => {
        return [...tickets].sort((a, b) => {
        let comparison = 0;
        if (sortKey === 'id') comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        else if (sortKey === 'priority') comparison = priorityOrder[b.priority] - priorityOrder[a.priority];
        else if (sortKey === 'sla') {
            const slaA = a.startedAt ? new Date(a.startedAt).getTime() : Infinity;
            const slaB = b.startedAt ? new Date(b.startedAt).getTime() : Infinity;
            comparison = slaA - slaB;
        }
        return sortDirection === 'asc' ? -comparison : comparison;
        });
    }, [tickets, sortKey, sortDirection]);

    const handleSort = (key: SortKey) => {
        if (sortKey === key) setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
        else { setSortKey(key); setSortDirection('desc'); }
    };
    
    const getAgentDetails = (agentId: number) => users.find(u => u.id === agentId);

    const getRowClass = (ticket: Ticket) => {
        const status = slaStatusByTicketId[ticket.id];
        if (status?.isOverdue) return 'bg-red-50/80 hover:bg-red-100 border-l-4 border-red-500';
        if (status?.isApproaching) return 'bg-amber-50/80 hover:bg-amber-100 animate-pulseOutline border-l-4 border-amber-500';

        // Only color escalated tickets for team heads in their queue
        if (user.role === Role.TeamHead && !isTeamOverview && ticket.assignedAgentId === user.id) {
            const escalationEvent = [...ticket.history].reverse().find(e => e.type === HistoryEventType.ESCALATED);
            if (escalationEvent && escalationEvent.actorId !== user.id) {
                const escalatingAgent = getAgentDetails(escalationEvent.actorId);
                // Check if the escalating agent is in the same team.
                if (escalatingAgent && escalatingAgent.team === user.team) {
                    return getAgentColor(escalationEvent.actorId);
                }
            }
        }
        
        return 'bg-white hover:bg-slate-50 border-l-4 border-transparent group';
    };

    const SortableHeader: React.FC<{ sortKey: SortKey, children: React.ReactNode, className?: string }> = ({ sortKey: key, children, className }) => (
        <th scope="col" className={`px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-indigo-600 transition-colors ${className}`} onClick={() => handleSort(key)}>
        <div className="flex items-center">{children}{sortKey === key && <ChevronDownIcon className={`w-4 h-4 ml-1 transition-transform ${sortDirection === 'asc' ? 'rotate-180' : ''}`} />}</div>
        </th>
    );
    
    const columnHeader = isTeamOverview ? "Team Member / Agent Details" : "Source / Agent";
    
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
                        <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
                        <SortableHeader sortKey="priority">Priority</SortableHeader>
                        <SortableHeader sortKey="sla">SLA Progress</SortableHeader>
                        <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Last Comment</th>
                        <th scope="col" className="px-4 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Proofs</th>
                        <th scope="col" className="relative px-4 py-3"><span className="sr-only">Actions</span></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                    {sortedTickets.map(ticket => {
                        const assignedAgent = getAgentDetails(ticket.assignedAgentId);
                        
                        const lastComment = ticket.comments.length > 0 ? ticket.comments[ticket.comments.length - 1] : null;
                        let commentText = lastComment?.text || null;

                        const escalationEvent = [...ticket.history].reverse().find(e => e.type === HistoryEventType.ESCALATED);
                        
                        if (user.role === Role.TeamHead && viewType === 'queue' && ticket.assignedAgentId === user.id && escalationEvent) {
                            commentText = (escalationEvent.details.match(/Reason: (.*)/s) || [])[1]?.trim() || 'No reason provided.';
                        }

                        let sourceAgentDisplay: React.ReactNode = null;
                        
                        if (isTeamOverview) {
                            // Rule 1: For Team Heads viewing "Team Tickets", show the assigned team member.
                            if (assignedAgent) {
                                sourceAgentDisplay = (
                                    <>
                                        <div className="font-bold text-slate-800">{assignedAgent.agentId}</div>
                                        <div className="text-indigo-600">{assignedAgent.name}</div>
                                    </>
                                );
                            } else {
                                sourceAgentDisplay = <span className="text-slate-400">Unassigned</span>;
                            }
                        } else {
                            // Logic for Agents or Team Heads viewing their own tickets.
                            const escalatingAgent = escalationEvent ? getAgentDetails(escalationEvent.actorId) : null;
                            const wasEscalatedToMeByMyTeam = 
                                user.role === Role.TeamHead &&
                                ticket.assignedAgentId === user.id &&
                                escalatingAgent &&
                                escalatingAgent.team === user.team;

                            if (wasEscalatedToMeByMyTeam) {
                                // Priority 1: Show the escalating team member.
                                sourceAgentDisplay = (
                                    <>
                                        <div className="font-bold text-slate-800" title={`Escalated by ${escalatingAgent!.name}`}>
                                            <span className="text-xs text-slate-500">From Team: </span>{escalatingAgent!.agentId}
                                        </div>
                                        <div className="text-indigo-600">{escalatingAgent!.name}</div>
                                    </>
                                );
                            } else if (ticket.initialLiveChatAgent) {
                                // Priority 2: Show the initial live chat agent.
                                sourceAgentDisplay = (
                                    <>
                                        <div className="font-bold text-slate-800" title="Handled by Live Chat Agent">
                                            <span className="text-xs text-slate-500">Chat: </span>{ticket.initialLiveChatAgent.id}
                                        </div>
                                        <div className="text-indigo-600">{ticket.initialLiveChatAgent.name}</div>
                                    </>
                                );
                            } else {
                                // Fallback: No specific agent source, so show the channel source.
                                sourceAgentDisplay = (
                                    <div className="text-sm text-slate-600 italic bg-slate-100 px-2 py-0.5 rounded inline-block">{ticket.source}</div>
                                );
                            }
                        }


                        return (
                            <tr key={ticket.id} className={`${getRowClass(ticket)} transition-colors duration-150`}>
                                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-slate-900 align-top">
                                    <div className="font-bold text-indigo-900">{ticket.id}</div>
                                    <div className="text-xs text-slate-500">{format(new Date(ticket.createdAt), 'dd-MMM-yyyy hh:mm a')}</div>
                                </td>
                                <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 align-top">
                                    {sourceAgentDisplay}
                                </td>
                                <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 align-top">
                                    <div className="font-semibold text-slate-800">{ticket.requester.name}</div>
                                    <div className="text-xs text-slate-500">{ticket.requester.id}</div>
                                </td>
                                <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 align-top">
                                    <div>{ticket.requester.phone}</div>
                                    <div className="text-xs text-slate-400">{ticket.requester.email}</div>
                                </td>
                                <td className="px-4 py-4 text-sm text-slate-500 align-top max-w-xs whitespace-pre-wrap">
                                    <div className="font-semibold text-slate-800">{ticket.issueType}</div>
                                    <div className="text-slate-600">{ticket.issueReason}</div>
                                </td>
                                <td className="px-4 py-4 text-sm text-slate-500 align-top max-w-xs">
                                    {ticket.requester.type === 'User' ? (
                                        <div>
                                            <div className="font-semibold text-slate-800">{ticket.category}</div>
                                            {ticket.trekDetails && (
                                                <div className="mt-1">
                                                    <div className="text-xs text-slate-500 mb-1">{ticket.trekDetails.id}</div>
                                                    <TrekStatusBadge status={ticket.trekDetails.status} />
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <span>-</span>
                                    )}
                                </td>
                                <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 align-top"><Badge priority={ticket.priority} /></td>
                                <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 align-top"><SlaProgressBar ticket={ticket} /></td>
                                <td className="px-4 py-4 text-sm text-slate-500 align-top max-w-xs">
                                    {commentText ? <ExpandableText text={commentText} /> : <span className="text-slate-400 italic text-xs">No comments</span>}
                                </td>
                                <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 align-top text-center">
                                    {ticket.proofImageUrl ? (
                                        <button onClick={() => onViewProof(ticket.proofImageUrl!)} className="text-indigo-500 hover:text-indigo-700 p-1.5 rounded-full hover:bg-indigo-50 transition-colors">
                                            <ImageIcon className="w-6 h-6" />
                                        </button>
                                    ) : '-'}
                                </td>
                                <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium align-top">
                                    {viewType === 'queue' ? (
                                        <button onClick={() => onStartTicket(ticket)} className="flex items-center gap-1 px-4 py-1.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-600 rounded-md hover:from-indigo-600 hover:to-purple-700 shadow-sm hover:shadow transition-all transform hover:-translate-y-0.5">
                                            <PlayIcon className="w-4 h-4" /> Start
                                        </button>
                                    ) : (
                                        // Action Buttons Logic
                                        viewType !== 'resolved' && user.role === Role.Agent ? (
                                            // Agent View Layout: View/Escalate on top row, Resolve centered below
                                            <div className="flex flex-col gap-2 w-full max-w-[150px] ml-auto">
                                                <div className="grid grid-cols-2 gap-2">
                                                     <button 
                                                        onClick={() => onViewTicket(ticket)} 
                                                        className="flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-sky-500 to-blue-600 rounded-md hover:from-sky-600 hover:to-blue-700 shadow-sm transition-all"
                                                    >
                                                        <EyeIcon className="w-3.5 h-3.5" /> View
                                                    </button>
                                                     <button 
                                                        onClick={() => onEscalateTicket(ticket)} 
                                                        className="flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-orange-400 to-red-500 rounded-md hover:from-orange-500 hover:to-red-600 shadow-sm transition-all"
                                                    >
                                                        <ArrowUpCircleIcon className="w-3.5 h-3.5" /> Escalate
                                                    </button>
                                                </div>
                                                <button 
                                                    onClick={() => onResolveTicket(ticket)} 
                                                    className="flex items-center justify-center gap-1 w-full px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-emerald-500 to-green-600 rounded-md hover:from-emerald-600 hover:to-green-700 shadow-sm transition-all"
                                                >
                                                    <CheckCircleIcon className="w-3.5 h-3.5" /> Resolve
                                                </button>
                                            </div>
                                        ) : (
                                            // Team Head or Resolved View (Standard Side-by-Side)
                                            <div className="flex items-center justify-end space-x-2">
                                                <button 
                                                    onClick={() => onViewTicket(ticket)} 
                                                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-sky-500 to-blue-600 rounded-md hover:from-sky-600 hover:to-blue-700 shadow-sm transition-all"
                                                >
                                                    <EyeIcon className="w-3.5 h-3.5" /> View
                                                </button>
                                                {viewType !== 'resolved' && (
                                                    <button 
                                                        onClick={() => onResolveTicket(ticket)} 
                                                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-emerald-500 to-green-600 rounded-md hover:from-emerald-600 hover:to-green-700 shadow-sm transition-all"
                                                    >
                                                        <CheckCircleIcon className="w-3.5 h-3.5" /> Resolve
                                                    </button>
                                                )}
                                            </div>
                                        )
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            {tickets.length === 0 && <div className="text-center py-12 text-slate-500 italic">No tickets found in this view.</div>}
        </div>
    );
};

export default TicketTable;
