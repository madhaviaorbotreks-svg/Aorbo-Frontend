
import React, { useEffect, useMemo, useState } from 'react';
import { User, Ticket, HistoryEvent, HistoryEventType } from '../../../Type/SupportDashboardTypes';
import { XIcon } from './icons';
import { format, isToday, isYesterday, differenceInCalendarDays, parseISO } from 'date-fns';
import { apiRole } from '../../../lib/roleService';

interface HistoryItem {
    id: number;
    time: string;
    ticket_id: string;
    action: string;
    action_type: string;
    issue_reason: string;
    requester: {
        name: string;
    };
}

interface ApiHistoryResponse {
    success: boolean;
    role: string;
    range: string;
    data: { [key: string]: HistoryItem[] };
}

interface AgentHistoryModalProps {
    agent: User;
    onClose: () => void;
}

const getActionDescription = (item: HistoryItem, agent: User): React.ReactNode => {
    const { action, action_type } = item;

    const typeBadge = action_type ? (
        <span className={`ml-2 px-2 py-0.5 text-[10px] uppercase tracking-wide font-bold rounded-full border ${action_type === 'auto'
                ? 'bg-sky-50 text-sky-600 border-sky-200'
                : action_type === 'quick'
                    ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                    : 'bg-purple-50 text-purple-600 border-purple-200'
            }`}>
            {action_type}
        </span>
    ) : null;

    switch (action.toLowerCase()) {
        case 'reassigned':
            return (
                <div className="flex items-center flex-wrap">
                    <span className="text-slate-500 font-bold line-through decoration-slate-400">Reassigned</span>
                    {typeBadge}
                </div>
            );

        case 'active':
            return (
                <span className="text-blue-600 font-bold flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                    Started Working
                </span>
            );

        default:
            return (
                <div className="flex items-center flex-wrap">
                    <span className="text-slate-600 font-semibold capitalize">{action}</span>
                    {typeBadge}
                </div>
            );
    }
};

const AgentHistoryModal: React.FC<AgentHistoryModalProps> = ({ agent, onClose }) => {
    const [historyData, setHistoryData] = useState<ApiHistoryResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                setLoading(true);
                const response = await apiRole.getHistory(agent?.team_lead_id);
                if (response.success) {
                    setHistoryData(response);
                } else {
                    setError('Failed to fetch history data');
                }
            } catch (err) {
                setError('Error loading agent history');
            } finally {
                setLoading(false);
            }
        };

        if (agent?.team_lead_id) {
            fetchHistory();
        }
    }, [agent?.team_lead_id]);

    const sortedDayGroups = useMemo(() => {
        if (!historyData?.data) return [];

        return Object.keys(historyData.data)
            .sort((a, b) => {
                const order = ['Today', 'Yesterday', 'Before Yesterday'];
                const indexA = order.indexOf(a);
                const indexB = order.indexOf(b);

                if (indexA !== -1 && indexB !== -1) return indexA - indexB;
                if (indexA !== -1) return -1;
                if (indexB !== -1) return 1;
                return 0;
            });
    }, [historyData]);

    if (loading) {
        return (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col animate-[fadeIn_0.3s_ease-out] border border-slate-200">
                    <div className="flex justify-between items-center px-6 py-5 border-b bg-gradient-to-r from-slate-50 to-white">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">Activity History</h2>
                            <p className="text-sm text-slate-500">Loading data for <span className="font-bold text-indigo-600">{agent.name}</span></p>
                        </div>
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-2 rounded-full transition-all duration-200">
                            <XIcon className="h-6 w-6" />
                        </button>
                    </div>
                    <div className="flex-grow flex items-center justify-center">
                        <div className="text-slate-400 animate-pulse">Loading history...</div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col animate-[fadeIn_0.3s_ease-out] border border-slate-200 overflow-hidden">
                <div className="flex justify-between items-center px-6 py-5 border-b bg-gradient-to-r from-slate-50 to-white">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">Activity History</h2>
                        <p className="text-sm text-slate-500">Full timeline for <span className="font-bold text-indigo-600">{agent.name}</span> </p>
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
                                        {historyData!?.data[dayGroup]?.map((event, ticket) => (
                                            <tr key={`${event.id}`} className="hover:bg-slate-50/80 transition-colors group">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 font-mono group-hover:text-indigo-600 transition-colors">
                                                    {(event?.time)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                                                    {event?.ticket_id}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    {getActionDescription(event, agent)}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate" title={event?.issue_reason}>
                                                    {event?.issue_reason.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                                    <div className="font-medium text-slate-900">{event?.requester?.name}</div>
                                                    {/* <div className="text-xs text-slate-400">{ticket.requester.type}</div> */}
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
