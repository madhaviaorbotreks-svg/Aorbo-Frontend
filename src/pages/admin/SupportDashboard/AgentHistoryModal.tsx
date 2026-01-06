
import React, { useMemo } from 'react';
import { User, Ticket, HistoryEvent, HistoryEventType } from '../../../Type/SupportDashboardTypes';
import { XIcon } from './icons';
import { format, isToday, isYesterday, differenceInCalendarDays, parseISO } from 'date-fns';

interface AgentHistoryModalProps {
    agent: User;
    tickets: Ticket[];
    users: User[];
    onClose: () => void;
}

const getDayGroup = (date: Date): string => {
    const today = new Date();
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    const diff = differenceInCalendarDays(today, date);
    if (diff === 2) return 'Before Yesterday';
    if (diff < 7) return `${format(date, 'EEEE')} (${diff} days ago)`;
    return format(date, 'E, MMM d, yyyy');
}

const getActionDescription = (event: HistoryEvent, agent: User): React.ReactNode => {
    const details = event.details;

    switch (event.type) {
        case HistoryEventType.STARTED:
            return <span className="text-amber-600 font-bold flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500"></span>Started Working</span>;
        
        case HistoryEventType.ESCALATED:
             // Extract reason if available
            const reasonMatch = details.match(/Reason: (.*)/);
            const reason = reasonMatch ? reasonMatch[1] : '';
            return (
                <div className="flex flex-col">
                    <span className="text-orange-600 font-bold flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500"></span>Escalated</span>
                    {reason && <span className="text-xs text-slate-500 italic mt-0.5">Reason: "{reason}"</span>}
                </div>
            );

        case HistoryEventType.RESOLVED:
            return <span className="text-emerald-600 font-bold flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span>Resolved</span>;
            
        case HistoryEventType.COMMENT_ADDED:
            return <span className="text-slate-500 font-medium">Comment Added</span>;

        case HistoryEventType.ASSIGNED:
            // Regex to parse "reassigned from [FromAgent] to [ToAgent] (Manual|Auto)"
            const reassignmentMatch = details.match(/reassigned from (.*?) to (.*?)(?: by|$)/i);
            const assignmentTypeMatch = details.match(/\((Manual|Auto)\)/i);
            const assignmentType = assignmentTypeMatch ? assignmentTypeMatch[1] : null;

            const typeBadge = assignmentType ? (
                <span className={`ml-2 px-2 py-0.5 text-[10px] uppercase tracking-wide font-bold rounded-full border ${assignmentType === 'Auto' ? 'bg-sky-50 text-sky-600 border-sky-200' : 'bg-purple-50 text-purple-600 border-purple-200'}`}>
                    {assignmentType}
                </span>
            ) : null;

            if (reassignmentMatch) {
                const fromAgent = reassignmentMatch[1].trim();
                const toAgent = reassignmentMatch[2].trim();
                
                // Case 1: Ticket was assigned TO this agent (from someone else)
                if (toAgent.includes(agent.name)) {
                    return (
                        <div className="flex flex-col items-start">
                             <div className="flex items-center flex-wrap">
                                <span className="text-blue-600 font-bold">Received</span>
                                {typeBadge}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                                from <span className="font-semibold text-slate-700">{fromAgent}</span>
                            </div>
                        </div>
                    );
                }
                // Case 2: Ticket was assigned FROM this agent (to someone else)
                if (fromAgent.includes(agent.name)) {
                     return (
                        <div className="flex flex-col items-start">
                             <div className="flex items-center flex-wrap">
                                <span className="text-slate-500 font-bold line-through decoration-slate-400">Reassigned</span>
                                {typeBadge}
                            </div>
                             <div className="text-xs text-slate-500 mt-0.5">
                                to <span className="font-semibold text-slate-700">{toAgent}</span>
                            </div>
                        </div>
                    );
                }
            }
            
            // Handle initial assignment or manual assignment by Team Head where agent is the target
            // "Assigned to [Agent] ..."
            if (details.toLowerCase().includes('assigned to ' + agent.name.toLowerCase())) {
                 return (
                    <div className="flex items-center flex-wrap">
                        <span className="text-blue-600 font-bold">Assigned</span>
                        {typeBadge}
                    </div>
                 );
            }

            // Fallback for other assignment messages
            return <span className="text-slate-600 font-semibold">Assigned</span>;

        default:
            return <span className="font-semibold text-slate-600">{event.type}</span>;
    }
};


const AgentHistoryModal: React.FC<AgentHistoryModalProps> = ({ agent, tickets, users, onClose }) => {
    
    const agentActivity = useMemo(() => {
        const activity: { [key: string]: { event: HistoryEvent, ticket: Ticket }[] } = {};

        tickets.forEach(ticket => {
            ticket.history.forEach(event => {
                let isRelevant = false;
                
                // 1. Actions performed BY the agent
                if (event.actorId === agent.id) {
                    if ([
                        HistoryEventType.STARTED,
                        HistoryEventType.ESCALATED,
                        HistoryEventType.RESOLVED,
                        HistoryEventType.COMMENT_ADDED,
                        HistoryEventType.ASSIGNED // In case they perform a self-assign or reassign
                    ].includes(event.type)) {
                        isRelevant = true;
                    }
                }
                
                // 2. Actions performed TO the agent (specifically Assignments)
                // This catches when a Team Head assigns a ticket TO this agent or it's reassigned FROM them
                if (!isRelevant && event.type === HistoryEventType.ASSIGNED && (event.details.includes(agent.name) || event.details.match(new RegExp(`from ${agent.name}`, 'i')))) {
                    isRelevant = true;
                }

                if (isRelevant) {
                    const eventDate = parseISO(event.timestamp);
                    const dayGroup = getDayGroup(eventDate);
                    if (!activity[dayGroup]) {
                        activity[dayGroup] = [];
                    }
                    activity[dayGroup].push({ event, ticket });
                }
            });
        });

        // Sort events within each day group descending
        Object.keys(activity).forEach(dayGroup => {
            activity[dayGroup].sort((a, b) => parseISO(b.event.timestamp).getTime() - parseISO(a.event.timestamp).getTime());
        });

        return activity;
    }, [agent.id, agent.name, tickets]);

    const sortedDayGroups = useMemo(() => {
        return Object.keys(agentActivity).sort((a, b) => {
            const dateA = agentActivity[a][0] ? parseISO(agentActivity[a][0].event.timestamp) : new Date(0);
            const dateB = agentActivity[b][0] ? parseISO(agentActivity[b][0].event.timestamp) : new Date(0);
            return dateB.getTime() - dateA.getTime();
        });
    }, [agentActivity]);

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col animate-[fadeIn_0.3s_ease-out] border border-slate-200 overflow-hidden">
                <div className="flex justify-between items-center px-6 py-5 border-b bg-gradient-to-r from-slate-50 to-white">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">Activity History</h2>
                        <p className="text-sm text-slate-500">Full timeline for <span className="font-bold text-indigo-600">{agent.name}</span></p>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-2 rounded-full transition-all duration-200 transform hover:rotate-90">
                        <XIcon className="h-6 w-6" />
                    </button>
                </div>
                <div className="flex-grow overflow-y-auto p-6 space-y-8 bg-slate-50/30">
                    {sortedDayGroups.length > 0 ? sortedDayGroups.map(dayGroup => (
                        <div key={dayGroup} className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
                            <div className="bg-slate-50 px-6 py-3 border-b border-slate-100 flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-indigo-400"></div>
                                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">{dayGroup}</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-100">
                                    <thead>
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider w-24">Time</th>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider w-32">Ticket ID</th>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider w-56">Action</th>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Issue Reason</th>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Requester</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {agentActivity[dayGroup].map(({ event, ticket }) => (
                                            <tr key={`${event.id}-${ticket.id}`} className="hover:bg-slate-50/80 transition-colors group">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 font-mono group-hover:text-indigo-600 transition-colors">
                                                    {format(parseISO(event.timestamp), 'h:mm a')}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                                                    {ticket.id}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    {getActionDescription(event, agent)}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate" title={ticket.issueReason}>
                                                    {ticket.issueReason}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                                    <div className="font-medium text-slate-900">{ticket.requester.name}</div>
                                                    <div className="text-xs text-slate-400">{ticket.requester.type}</div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )) : (
                        <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                            <div className="bg-slate-100 p-6 rounded-full mb-4 shadow-inner">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <p className="font-medium text-lg">No activity recorded for this agent.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AgentHistoryModal;
