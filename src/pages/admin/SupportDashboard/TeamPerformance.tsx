
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { User, Ticket, HistoryEventType, Status, Comment, HistoryEvent, Role, Priority, Metric, ComparisonMetric, PerformanceTrend } from '../../../Type/SupportDashboardTypes';
import AgentHistoryModal from './AgentHistoryModal';
import PerformanceTrends from './PerformanceTrends';
import { formatDuration } from '../../../lib/util/sla';
import Badge from './Badge';
import { SearchIcon, UserIcon, BriefcaseIcon, ChevronDownIcon, BoltIcon, ExclamationCircleIcon, CheckCircleIcon, ArrowUpCircleIcon, ClockIcon } from './icons';
import { AgentStat } from './AgentComparisonChart';
import ReassignmentConfirmationModal from './ReassignmentConfirmationModal';
import { apiRole } from '../../../lib/roleService';
interface TeamPerformanceProps {
    user: User;
    agents: User[];
    selectedAgentIds:Set<number>;
    setSelectedAgentIds: React.Dispatch<React.SetStateAction<Set<number>>>; 
     metric: Metric;  
    setMetric: React.Dispatch<React.SetStateAction<Metric>>;  
    metricStatus: ComparisonMetric;  
    setMetricStatus: React.Dispatch<React.SetStateAction<ComparisonMetric>>; 
    tickets: Ticket[];
    cards: any;
    teamAgent: User | User[];
    searchQuery: string;
    team_type: number;
    setSearchQuery: (query: string) => void;
    viewMode: 'stats' | 'trends';
    setViewMode: (mode: 'stats' | 'trends') => void;
    roleFilter: 'All' | Role;
    setRoleFilter: (filter: 'All' | Role) => void;
    users: User[];
    onUpdateTicket: (ticket: Ticket) => void;
    onUpdateTickets: (tickets: Ticket[]) => void;
    onUpdateUser: (user: User) => void;
    teamPerformance:PerformanceTrend
}

// Helper function to recommend an agent based on expertise matching the ticket's context.
const isAgentRecommended = (agent: User, ticket: Ticket): boolean => {
    if (!agent.expertise || agent.expertise.length === 0) return false;

    // Combine ticket category and issue type into a single string for matching.
    const relevantText = `${ticket.category} ${ticket.issueType}`.toLowerCase();

    // Check if any of the agent's skills are mentioned in the ticket's context.
    return agent.expertise.some(skill =>
        relevantText.includes(skill.toLowerCase())
    );
};

const SummaryCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; colorClass: string }> = ({ title, value, icon, colorClass }) => (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div className={`p-3 rounded-full ${colorClass}`}>
            {icon}
        </div>
        <div>
            
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">{title}</p>
            <p className="text-xl font-bold text-slate-800">{value}</p>
        </div>
    </div>
);

const ReassignPanel: React.FC<{
    user: User;
    agent: User;
    teamAgents: User[];
    tickets: Ticket[];
    agentStats: AgentStat[];
    team_type: number,
    onUpdateTickets: (tickets: Ticket[]) => void;
}> = ({ user, agent, teamAgents, tickets, team_type, agentStats, onUpdateTickets }) => {
    const [loading, setLoading] = useState(false);
    const [agentTickets, setAgentTickets] = useState<Ticket[]>([]);
    const moveAssignee = async (ticketIds: number[], type: 'quick' | 'auto', agentId?: number) => {
        try {
            setLoading(true);
            const payload = {
                ticket_ids: ticketIds,
                team_type: team_type,
                type: type,
                ...(agentId && { agent_id: agentId })
            };

            const response = await apiRole.moveAssignee(payload);

            if (response.success) {
                await fetchAgentTickets();
                onUpdateTickets([]); 
                return true;
            }
            throw new Error(response.message || 'Reassignment failed');
        } catch (error:any) {
            console.error('❌ Reassignment API failed:', error);
            return false;
        } finally {
            setLoading(false);
        }
    };
    const fetchAgentTickets = useCallback(async () => {
        if (!agent.team_lead_id) return;

        setLoading(true);
        try {
            const response = await apiRole.supportDashboard(agent.team_lead_id as number);

            if (response?.success && response.data) {
                const apiTickets: Ticket[] = response.data.assignedReports.map((report: any) => ({
                    id: report.id.toString(),
                    assignedAgentId: report.assigned_to,
                    status: report.status as Status,
                    priority: report.priority as Priority,
                    issueReason: `${report.issue_type}: ${report.issue_category}`,
                    issueType: report.issue_type,
                    issueCategory: report.issue_category,
                    customerName: report.customer?.name || report.name,
                    customerPhone: report.phone_number || report.customer?.phone,
                    customerEmail: report.customer?.email || report.email,
                    description: report.description,
                    createdAt: report.created_at,
                    updatedAt: report.updated_at,
                    resolvedAt: report.resolved_at,
                    comments: [],
                    history: [],
                    lastUpdatedAt: report.updated_at,
                    source: report.source,
                    sla: report.sla,
                }));

                const activeTickets = apiTickets.filter(t =>
                    ![Status.Resolved, Status.Closed].includes(t.status)
                );

                setAgentTickets(activeTickets);
            }
        } catch (error) {
            console.error('❌ Failed to fetch agent tickets:', error);
            setAgentTickets([]);
        } finally {
            setLoading(false);
        }
    }, [agent.id]);

    const ticketsToReassign = useMemo(() => {
        const activePropTickets = tickets.filter(t =>
            t.assignedAgentId === agent.id &&
            ![Status.Resolved, Status.Closed].includes(t.status)
        );

        return agentTickets.length > 0 ? agentTickets : activePropTickets;
    }, [tickets, agentTickets, agent.id]);
    useEffect(() => {
        fetchAgentTickets();
    }, [user]);

    const [selectedTicketIds, setSelectedTicketIds] = useState<Set<string>>(new Set());
    const [targetAgentId, setTargetAgentId] = useState<string>("");

    const [modalConfig, setModalConfig] = useState<{
        isOpen: boolean;
        type: 'manual' | 'auto';
        count: number;
        targetAgentName?: string;
        ticketIds: string[];
        targetAgentId?: number;
        actionType: 'quick' | 'auto';
    }>({
        isOpen: false,
        type: 'manual',
        count: 0,
        ticketIds: [],
        actionType: 'quick',
    });

    useEffect(() => {
        setSelectedTicketIds(new Set());
        setTargetAgentId("");
    }, [ticketsToReassign.length]);

    const handleToggleSelect = (ticketId: string) => {
        setSelectedTicketIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(ticketId)) {
                newSet.delete(ticketId);
            } else {
                newSet.add(ticketId);
            }
            return newSet;
        });
    };

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedTicketIds(new Set(ticketsToReassign.map(t => t.id)));
        } else {
            setSelectedTicketIds(new Set());
        }
    };

    const handleSingleReassign = (ticket: Ticket, newAgentIdStr: string) => {
        const newAgentId = Number(newAgentIdStr);
        if (!newAgentId) return;
        const newAgent = teamAgents.find(a => a.id === newAgentId);
        if (!newAgent) return;

        setModalConfig({
            isOpen: true,
            type: 'manual',
            count: 1,
            targetAgentName: newAgent.name,
           
            ticketIds: [ticket.id],
            targetAgentId: newAgentId,
            actionType: 'quick',
        });
    };

    const executeReassignment = async () => {
        if (modalConfig.ticketIds.length === 0) return;

        const ticketIdsNum = modalConfig.ticketIds.map(id => parseInt(id));

        const success = await moveAssignee(
            ticketIdsNum,
            modalConfig.actionType,
            modalConfig.targetAgentId
        );

        if (success) {
            setModalConfig(prev => ({ ...prev, isOpen: false }));
            setSelectedTicketIds(new Set());
            setTargetAgentId("");
        }
    };

    if (loading) {
        return (
            <div className="p-8 text-center bg-slate-50 rounded-lg border border-slate-200">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-2"></div>
                <p className="text-slate-500">Loading agent tickets from API...</p>
            </div>
        );
    }

    if (ticketsToReassign.length === 0) {
        return (
            <div className="p-6 bg-slate-50 text-center text-slate-500 italic rounded-lg border border-slate-200">
                <p className="text-lg font-medium mb-2">No active tickets to reassign</p>
                <p className="text-sm mb-4">for <strong>{agent.name}</strong></p>
                <button
                    onClick={fetchAgentTickets}
                    className="px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-md hover:bg-indigo-100 transition-all"
                >
                    🔄 Refresh from API
                </button>
            </div>
        );
    }

    return (
        <div className="p-6 bg-gradient-to-b from-slate-50 to-slate-100 animate-[fadeIn_0.3s_ease-out] border-t-2 border-indigo-100 rounded-b-lg">
            <ReassignmentConfirmationModal
                isOpen={modalConfig.isOpen}
                onClose={() => setModalConfig(prev => ({ ...prev, isOpen: false }))}
                onConfirm={executeReassignment}
                type={modalConfig.type}
                count={modalConfig.count}
                sourceAgentName={agent.name}
                targetAgentName={modalConfig.targetAgentName}
            />

            <div className="p-4 mb-4 bg-white rounded-lg border shadow-sm border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h4 className="text-lg font-bold text-slate-800 mb-1 flex items-center gap-2">
                        <BriefcaseIcon className="w-5 h-5 text-indigo-600" />
                        Manage Tickets for <span className="text-indigo-600 font-semibold">{agent.name}</span>
                        {agentTickets.length > 0 && (
                            <span className="ml-2 px-2 py-1 bg-emerald-100 text-emerald-800 text-xs rounded-full">
                                {ticketsToReassign.length} active
                            </span>
                        )}
                    </h4>
                    <p className="text-sm text-slate-600">
                        {agentTickets.length > 0 ? 'API data loaded' : 'Using cached data'}.
                        Select tickets to manually reassign or use Auto-Assign.
                    </p>
                </div>
            </div>

            <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                <div className="max-h-96 overflow-y-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
                            <tr>
                                <th className="px-4 py-3 text-left w-10 bg-slate-50">
                                    <input
                                        type="checkbox"
                                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                        checked={ticketsToReassign.length > 0 && selectedTicketIds.size === ticketsToReassign.length}
                                        onChange={handleSelectAll}
                                    />
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50">Ticket ID</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50">Issue</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50">Priority</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50">Quick Reassign</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                            {ticketsToReassign.map(ticket => (
                                <tr key={ticket.id} className={`${selectedTicketIds.has(ticket.id) ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}>
                                    <td className="px-4 py-3">
                                        <input
                                            type="checkbox"
                                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                            checked={selectedTicketIds.has(ticket.id)}
                                            onChange={() => handleToggleSelect(ticket.id)}
                                        />
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-slate-900">{ticket.id}</td>
                                    <td className="px-4 py-3 text-sm text-slate-600 max-w-md truncate" title={ticket.issueReason}>{ticket.issueReason}</td>
                                    <td className="px-4 py-3 whitespace-nowrap"><Badge priority={ticket.priority as Priority} /></td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <select
                                            className="text-xs border-slate-300 rounded focus:ring-indigo-500 focus:border-indigo-500 p-1"
                                            onChange={(e) => handleSingleReassign(ticket, e.target.value)}
                                            value=""
                                        >
                                            <option value="" disabled>Move to...</option>
                                            {teamAgents
                                                .filter(a => a.roleId === team_type && a.prefix === 'agent')
                                                .map(target => (
                                                    <option key={target.id} value={target.id}>
                                                        {target.name}
                                                    </option>
                                                ))
                                            }
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-4">
                    {selectedTicketIds.size > 0 && (
                        <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-lg border border-indigo-100 shadow-sm animate-fadeIn">
                            <span className="text-sm font-medium text-slate-700 whitespace-nowrap">
                                Reassign <strong>{selectedTicketIds.size}</strong> selected to:
                            </span>
                            <select
                                value={targetAgentId}
                                onChange={(e) => setTargetAgentId(e.target.value)}
                                className="bg-white border border-slate-300 text-slate-900 text-sm rounded-md focus:ring-indigo-500 focus:border-indigo-500 p-2 flex-grow"
                            >
                                <option value="">Select agent...</option>
                                {teamAgents
                                    .filter(a => a.roleId === team_type && a.prefix === 'agent')
                                    .map(newAgent => {
                                        const expertiseText = newAgent.expertise ? `(${newAgent.expertise.slice(0, 2).join(', ')}...)` : '';
                                        return (
                                            <option key={newAgent.id} value={newAgent.id}>
                                                {newAgent.name} {expertiseText}
                                            </option>
                                        );
                                    })}
                            </select>
                           
                            <button
                                onClick={async () => {
                                    if (!targetAgentId) return;
                                    const ticketIdsNum = Array.from(selectedTicketIds).map(id => parseInt(id));
                                    await moveAssignee(ticketIdsNum, 'quick', parseInt(targetAgentId));
                                    setSelectedTicketIds(new Set());
                                    setTargetAgentId("");
                                }}
                                disabled={!targetAgentId || loading}
                                className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-md hover:from-emerald-600 hover:to-emerald-700 disabled:from-slate-400 disabled:to-slate-400 transition-all shadow-md flex-shrink-0"
                            >
                                {loading ? (
                                    <span className="flex items-center gap-2">
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Assigning...
                                    </span>
                                ) : (
                                    'Assign Now'
                                )}
                            </button>
                        </div>
                    )}

                    <div className="flex justify-center pt-2">
                        <button
                            onClick={async () => {
                                const ticketIdsNum = ticketsToReassign.map(t => parseInt(t.id));
                                await moveAssignee(ticketIdsNum, 'auto', ticketsToReassign?.[0]?.assignedAgentId);
                            }}
                            disabled={ticketsToReassign.length === 0 || loading}
                            className="flex items-center justify-center gap-2 px-8 py-3 text-sm font-bold text-white bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-lg hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 disabled:from-slate-400 disabled:to-slate-500 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 w-full sm:w-auto disabled:cursor-not-allowed disabled:transform-none"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    Auto-Assigning...
                                </span>
                            ) : (
                                <>
                                    <BoltIcon className="w-5 h-5" />
                                    Auto-Assign All ({ticketsToReassign.length})
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const TeamPerformance: React.FC<TeamPerformanceProps> = ({ user, agents, tickets, cards, teamAgent, team_type, searchQuery, setSearchQuery, viewMode, setViewMode, roleFilter, setRoleFilter, users, onUpdateTicket, onUpdateTickets, onUpdateUser,selectedAgentIds,setSelectedAgentIds,metric,setMetric,metricStatus,setMetricStatus,teamPerformance }) => {
    const [viewingHistoryFor, setViewingHistoryFor] = useState<User | null>(null);
    const [expandedAgentId, setExpandedAgentId] = useState<number | null>(null);
    const [sortConfig, setSortConfig] = useState<{ key: keyof AgentStat | 'name'; direction: 'asc' | 'desc' }>({ key: 'activeTickets', direction: 'desc' });
    // Filters for agent stats view


    const agentStats = useMemo((): AgentStat[] => {
        return agents?.map(agent => {
            const activeTickets = tickets?.filter(t => t?.assignedAgentId === agent?.id && ![Status.Resolved, Status.Closed].includes(t?.status))?.length;

            const resolvedTicketsByAgent = tickets.filter(t =>
                t?.history.some(h => h.actorId === agent.id && h.type === HistoryEventType.RESOLVED)
            );
            const resolvedCount = resolvedTicketsByAgent.length;

            const escalatedByAgentCount = tickets.filter(t =>
                t?.history.some(h => h.actorId === agent.id && h.type === HistoryEventType.ESCALATED)
            ).length;

            let avgResolutionTimeMs = 0;
            if (resolvedCount > 0) {
                const totalResolutionTime = resolvedTicketsByAgent.reduce((acc, t) => {
                    const startedEvent = t?.history.find(h => h.actorId === agent.id && h.type === HistoryEventType.STARTED) || t.history.find(h => h.type === HistoryEventType.ASSIGNED && h.details.includes(agent.name));
                    const resolvedEvent = t?.history.find(h => h.actorId === agent.id && h.type === HistoryEventType.RESOLVED);

                    if (startedEvent && resolvedEvent) {
                        return acc + (new Date(resolvedEvent.timestamp).getTime() - new Date(startedEvent.timestamp).getTime());
                    } else if (resolvedEvent && t.createdAt) {
                        return acc + (new Date(resolvedEvent.timestamp).getTime() - new Date(t.createdAt).getTime());
                    }
                    return acc;
                }, 0);
                avgResolutionTimeMs = totalResolutionTime / resolvedCount;
            }

            // Calculate source breakdown
            const sourceBreakdown = resolvedTicketsByAgent.reduce((acc, ticket) => {
                acc[ticket.source] = (acc[ticket.source] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);

            return {
                ...agent,
                activeTickets,
                resolvedCount,
                escalatedByAgentCount,
                avgResolutionTime: formatDuration(avgResolutionTimeMs),
                avgResolutionTimeMs: avgResolutionTimeMs,
                sourceBreakdown
            };
        });
    }, [agents, tickets]);


    const teamSummary = useMemo(() => {
        const totalActive = agentStats.reduce((sum, agent) => sum + agent.activeTickets, 0);
        const totalResolved = agentStats.reduce((sum, agent) => sum + agent.resolvedCount, 0);
        const totalEscalated = agentStats.reduce((sum, agent) => sum + agent.escalatedByAgentCount, 0);

        let totalTimeMs = 0;
        let resolvedWithTime = 0;
        agentStats.forEach(agent => {
            if (agent.resolvedCount > 0) {
                totalTimeMs += agent.avgResolutionTimeMs * agent.resolvedCount;
                resolvedWithTime += agent.resolvedCount;
            }
        });

        const teamAvgTime = resolvedWithTime > 0 ? totalTimeMs / resolvedWithTime : 0;

        return {
            active: totalActive,
            resolved: totalResolved,
            escalated: totalEscalated,
            avgTime: formatDuration(teamAvgTime)
        };
    }, [agentStats]);

    const sortedAndFilteredAgentStats = useMemo(() => {
        const filtered = agentStats.filter(agent => {
            const searchMatch = agent.name.toLowerCase().includes(searchQuery.toLowerCase());
            const roleMatch = roleFilter === 'All' || agent.role === roleFilter;
            return searchMatch && roleMatch;
        });

        return [...filtered].sort((a, b) => {
            if (!sortConfig.key) return 0;

            let aValue: any = a[sortConfig.key];
            let bValue: any = b[sortConfig.key];

            if (sortConfig.key === 'avgResolutionTime') {
                aValue = a.avgResolutionTimeMs;
                bValue = b.avgResolutionTimeMs;
            }

            if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });

    }, [agentStats, searchQuery, roleFilter, sortConfig]);

    const handleSort = (key: keyof AgentStat | 'name') => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    const handleToggleExpand = (agentId: number) => {
        setExpandedAgentId(prevId => (prevId === agentId ? null : agentId));
    };

    const SortableHeader: React.FC<{ sortKey: keyof AgentStat | 'name'; children: React.ReactNode; className?: string }> = ({ sortKey, children, className }) => (
        <th scope="col" className={`px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer group hover:bg-slate-100 transition-colors ${className}`} onClick={() => handleSort(sortKey)}>
            <div className={`inline-flex items-center ${className?.includes('text-center') ? 'justify-center' : ''}`}>
                {children}
                <ChevronDownIcon className={`w-4 h-4 ml-1.5 text-slate-400 group-hover:text-indigo-500 transition-colors transform ${sortConfig.key === sortKey && sortConfig.direction === 'asc' ? 'rotate-180' : ''} ${sortConfig.key === sortKey ? 'text-indigo-500' : 'opacity-0 group-hover:opacity-100'}`} />
            </div>
        </th>
    );

    return (
        <div className="mt-6">
            <div className="flex justify-end mb-6">
                <div className="inline-flex rounded-lg shadow-sm bg-slate-100 p-1 border border-slate-200">
                    <button
                        onClick={() => setViewMode('stats')}
                        className={`px-6 py-2 text-sm font-medium rounded-md transition-all ${viewMode === 'stats'
                                ? 'bg-white text-indigo-600 shadow-sm'
                                : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        Agent Stats
                    </button>
                    <button
                        onClick={() => setViewMode('trends')}
                        className={`px-6 py-2 text-sm font-medium rounded-md transition-all ${viewMode === 'trends'
                                ? 'bg-white text-indigo-600 shadow-sm'
                                : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        Performance Trends
                    </button>
                </div>
            </div>

            {viewMode === 'stats' ? (
                <>
                    {/* Team Overview Summary */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 animate-[fadeIn_0.3s_ease-out]">
                        <SummaryCard
                            title="Team Active"
                            value={cards?.team_active}
                            icon={<ExclamationCircleIcon className="w-6 h-6 text-slate-600" />}
                            colorClass="bg-slate-100"
                        />
                        <SummaryCard
                            title="Team Resolved"
                            value={cards?.team_resolved}
                            icon={<CheckCircleIcon className="w-6 h-6 text-emerald-600" />}
                            colorClass="bg-emerald-100"
                        />
                        <SummaryCard
                            title="Team Escalated"
                            value={cards?.team_escalated}
                            icon={<ArrowUpCircleIcon className="w-6 h-6 text-amber-600" />}
                            colorClass="bg-amber-100"
                        />
                        <SummaryCard
                            title="Team Avg Time"
                            value={cards?.team_avg_time}
                            icon={<ClockIcon className="w-6 h-6 text-indigo-600" />}
                            colorClass="bg-indigo-100"
                        />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 mb-6 p-5 bg-white rounded-xl shadow-sm border border-slate-100">
                        <div className="flex-grow">
                            <label htmlFor="agent-search" className="block text-sm font-semibold text-slate-700 mb-1.5">Search by Name</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <SearchIcon className="h-5 w-5 text-slate-400" />
                                </div>
                                <input
                                    type="search"
                                    id="agent-search"
                                    placeholder="e.g., Anil Kumar"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block pl-10 p-2.5 transition-shadow"
                                />
                            </div>
                        </div>
                        <div className="flex items-end gap-4 sm:w-1/3">
                            <div className="w-full">
                                <label htmlFor="role-filter" className="block text-sm font-semibold text-slate-700 mb-1.5">Role</label>
                                <select
                                    id="role-filter"
                                    value={roleFilter}
                                    onChange={(e) => setRoleFilter(e.target.value as 'All' | Role)}
                                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5 transition-shadow"
                                >
                                    <option value="All">All Roles</option>
                                    <option value={Role.Agent}>Agent</option>
                                    <option value={Role.TeamHead}>Team Head</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-xl shadow-sm border border-slate-200 bg-white">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <SortableHeader sortKey="name">Agent</SortableHeader>
                                    <SortableHeader sortKey="activeTickets" className="text-center">
                                        <div className="flex items-center gap-1.5 justify-center">
                                            <ExclamationCircleIcon className="w-4 h-4 text-slate-500" />
                                            <span>Active</span>
                                        </div>
                                    </SortableHeader>
                                    <SortableHeader sortKey="resolvedCount" className="text-center">
                                        <div className="flex items-center gap-1.5 justify-center">
                                            <CheckCircleIcon className="w-4 h-4 text-slate-500" />
                                            <span>Resolved</span>
                                        </div>
                                    </SortableHeader>
                                    <SortableHeader sortKey="escalatedByAgentCount" className="text-center">
                                        <div className="flex items-center gap-1.5 justify-center">
                                            <ArrowUpCircleIcon className="w-4 h-4 text-slate-500" />
                                            <span>Escalated</span>
                                        </div>
                                    </SortableHeader>
                                    <SortableHeader sortKey="avgResolutionTime" className="text-center">
                                        <div className="flex items-center gap-1.5 justify-center">
                                            <ClockIcon className="w-4 h-4 text-slate-500" />
                                            <span>Avg. Res. Time</span>
                                        </div>
                                    </SortableHeader>
                                    <th scope="col" className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                                {Array.isArray(teamAgent) && teamAgent?.length > 0 ? teamAgent?.map((stat: any) => {

                                    return (
                                        <React.Fragment key={stat?.id}>
                                            <tr className={`transition-colors duration-150 odd:bg-white even:bg-slate-50/50 hover:bg-indigo-50/30 group`}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="flex-shrink-0 h-11 w-11 relative">
                                                            {stat?.role === Role.TeamHead ?
                                                                <BriefcaseIcon className="h-11 w-11 rounded-full text-purple-600 bg-purple-100 p-2.5" /> :
                                                                <UserIcon className="h-11 w-11 rounded-full text-indigo-600 bg-indigo-100 p-2.5" />
                                                            }
                                                            {stat?.activeTickets > 0 && (
                                                                <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-400 ring-2 ring-white" />
                                                            )}
                                                        </div>
                                                        <div className="ml-4">
                                                            <div className="flex items-center gap-2">
                                                                <div className="text-sm font-bold text-slate-900">{stat?.name}</div>
                                                            </div>
                                                            <div className="text-xs text-slate-500 font-medium mt-0.5">{stat?.agent_id} &bull; <span className="text-indigo-600/80">{stat?.role}</span></div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                                    <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-sm font-bold bg-slate-100 text-slate-800 tabular-nums">
                                                        {stat?.active}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                                    <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-sm font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 tabular-nums">
                                                        {stat?.resolved}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium text-amber-700 tabular-nums">
                                                    {stat?.escalated > 0 ? (
                                                        <span className="flex items-center justify-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-100">
                                                            {stat?.escalated}
                                                            <ArrowUpCircleIcon className="w-3 h-3" />
                                                        </span>
                                                    ) : (
                                                        <span className="text-slate-300">-</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium text-indigo-600 tabular-nums font-mono">
                                                    {stat?.avg_time}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                                    <div className="flex justify-center items-center gap-3 opacity-90 group-hover:opacity-100 transition-opacity">
                                                        <button
                                                            onClick={() => handleToggleExpand(stat?.team_lead_id)}
                                                            // disabled={stat?.active === 0}
                                                            className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-700 rounded-md hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed shadow-sm transition-all"
                                                        >
                                                            Manage
                                                        </button>
                                                        <button onClick={() => setViewingHistoryFor(stat)} className="px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-md hover:bg-indigo-100 shadow-sm transition-all">
                                                            History
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                            {expandedAgentId === stat.team_lead_id && (
                                                <tr>
                                                    <td colSpan={6} className="p-0 border-t-0">
                                                        <ReassignPanel
                                                            user={user}
                                                            agent={stat}
                                                            teamAgents={agents}
                                                            tickets={tickets}
                                                            agentStats={agentStats}
                                                            onUpdateTickets={onUpdateTickets}
                                                            team_type={team_type}
                                                        />
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    )
                                }) : (
                                    <tr>
                                        <td colSpan={6} className="text-center py-16 text-slate-400">
                                            <p className="font-semibold text-lg">No Agents Found</p>
                                            <p className="text-sm mt-1">Try adjusting your search or filter criteria.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            ) : (
                <PerformanceTrends agents={agents} tickets={tickets} agentStats={agentStats} selectedAgentIds={selectedAgentIds} setSelectedAgentIds={setSelectedAgentIds} metric={metric} setMetric={setMetric} metricStatus={metricStatus} setMetricStatus={setMetricStatus} team_type={team_type} teamPerformanceData={teamPerformance}/>
            )}

            {viewingHistoryFor && (
                <AgentHistoryModal
                    agent={viewingHistoryFor}
                    onClose={() => setViewingHistoryFor(null)}
                />
            )}
        </div>
    );
};

export default TeamPerformance;
