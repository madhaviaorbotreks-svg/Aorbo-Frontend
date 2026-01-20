
import React, { useState, useMemo } from 'react';
import { User, Ticket, HistoryEventType, ComparisonMetric, Metric, PerformanceTrend } from '../../../Type/SupportDashboardTypes';
import PerformanceChart from './PerformanceChart';
import { subDays, format, startOfDay } from 'date-fns';
import AgentComparisonChart, { AgentStat } from './AgentComparisonChart';
import { SLA_HOURS } from './constants';


const CHART_COLORS = [
    { stroke: 'stroke-blue-500', bg: 'bg-blue-500', gradientFrom: 'from-blue-500' },
    { stroke: 'stroke-emerald-500', bg: 'bg-emerald-500', gradientFrom: 'from-emerald-500' },
    { stroke: 'stroke-rose-500', bg: 'bg-rose-500', gradientFrom: 'from-rose-500' },
    { stroke: 'stroke-amber-500', bg: 'bg-amber-500', gradientFrom: 'from-amber-500' },
    { stroke: 'stroke-violet-500', bg: 'bg-violet-500', gradientFrom: 'from-violet-500' },
    { stroke: 'stroke-sky-500', bg: 'bg-sky-500', gradientFrom: 'from-sky-500' },
    { stroke: 'stroke-indigo-500', bg: 'bg-indigo-500', gradientFrom: 'from-indigo-500' },
    { stroke: 'stroke-pink-500', bg: 'bg-pink-500', gradientFrom: 'from-pink-500' },
    { stroke: 'stroke-cyan-500', bg: 'bg-cyan-500', gradientFrom: 'from-cyan-500' },
    { stroke: 'stroke-lime-500', bg: 'bg-lime-500', gradientFrom: 'from-lime-500' },
    { stroke: 'stroke-fuchsia-500', bg: 'bg-fuchsia-500', gradientFrom: 'from-fuchsia-500' },
    { stroke: 'stroke-teal-500', bg: 'bg-teal-500', gradientFrom: 'from-teal-500' },
    { stroke: 'stroke-orange-500', bg: 'bg-orange-500', gradientFrom: 'from-orange-500' },
];

interface PerformanceTrendsProps {
    agents: User[];
    tickets: Ticket[];
    agentStats: AgentStat[];
    selectedAgentIds: Set<number>;
    setSelectedAgentIds: React.Dispatch<React.SetStateAction<Set<number>>>;
    metric: Metric;
    setMetric: React.Dispatch<React.SetStateAction<Metric>>;
    metricStatus: ComparisonMetric;
    setMetricStatus: React.Dispatch<React.SetStateAction<ComparisonMetric>>;
    team_type: number;
    teamPerformanceData:PerformanceTrend

}

const PerformanceTrends: React.FC<PerformanceTrendsProps> = ({ agents, tickets, agentStats, selectedAgentIds, setSelectedAgentIds, metric, setMetric, metricStatus, setMetricStatus, team_type,teamPerformanceData }) => {

    const agentColorMap = useMemo(() => {
        const map = new Map<number, typeof CHART_COLORS[0]>();
        agents.forEach((agent, index) => {
            map.set(agent.id, CHART_COLORS[index % CHART_COLORS.length]);
        });
        return map;
    }, [agents]);

    const handleAgentSelection = (agentId: number) => {
        setSelectedAgentIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(agentId)) {
                newSet.delete(agentId);
            } else {
                newSet.add(agentId);
            }
            return newSet;
        });
    };

    const handleSelectAll = () => setSelectedAgentIds(new Set(agents.map(a => a.id)));
    const handleDeselectAll = () => setSelectedAgentIds(new Set());

    const last7Days = useMemo(() => Array.from({ length: 7 }, (_, i) => startOfDay(subDays(new Date(), i))).reverse(), []);
    const labels = useMemo(() => last7Days.map(d => format(d, 'MMM d')), [last7Days]);

    const trendData = useMemo(() => {
        const datasets = agents
            .filter(agent => selectedAgentIds.has(agent.id))
            .map((agent) => {
                const data = last7Days.map(day => {
                    const dayStart = day.getTime();
                    const dayEnd = dayStart + 24 * 60 * 60 * 1000;

                    const ticketsResolvedOnDay = tickets.filter(t =>
                        t.history.some(h =>
                            h.actorId === agent.id &&
                            h.type === HistoryEventType.RESOLVED &&
                            new Date(h.timestamp).getTime() >= dayStart &&
                            new Date(h.timestamp).getTime() < dayEnd
                        )
                    );

                    if (metric === 'resolved') {
                        return ticketsResolvedOnDay.length;
                    } else { // avgTime
                        if (ticketsResolvedOnDay.length === 0) return 0;

                        const totalTime = ticketsResolvedOnDay.reduce((acc, t) => {
                            const created = new Date(t.createdAt).getTime();
                            const resolvedEvent = t.history.find(h =>
                                h.actorId === agent.id &&
                                h.type === HistoryEventType.RESOLVED &&
                                new Date(h.timestamp).getTime() >= dayStart &&
                                new Date(h.timestamp).getTime() < dayEnd
                            );
                            if (resolvedEvent) {
                                return acc + (new Date(resolvedEvent.timestamp).getTime() - created);
                            }
                            return acc;
                        }, 0);
                        return totalTime / ticketsResolvedOnDay.length;
                    }
                });

                return {
                    agentName: agent.name,
                    data,
                    color: agentColorMap.get(agent.id)!
                };
            });

        return { labels, datasets };
    }, [agents, tickets, selectedAgentIds, metric, last7Days, labels, agentColorMap]);

    const breachTrendData = useMemo(() => {
        const datasets = agents
            .filter(agent => selectedAgentIds.has(agent.id))
            .map((agent) => {
                const data = last7Days.map(day => {
                    const dayStart = day.getTime();
                    const dayEnd = dayStart + 24 * 60 * 60 * 1000;

                    return tickets.filter(t => {
                        if (!t.startedAt || t.assignedAgentId !== agent.id) return false;
                        const slaMillis = SLA_HOURS[t.priority] * 3600 * 1000;
                        const breachTimestamp = new Date(t.startedAt).getTime() + slaMillis;
                        return breachTimestamp >= dayStart && breachTimestamp < dayEnd;
                    }).length;
                });

                return {
                    agentName: agent.name,
                    data,
                    color: agentColorMap.get(agent.id)!
                };
            });
        return { labels, datasets };
    }, [agents, tickets, selectedAgentIds, last7Days, labels, agentColorMap]);

    const warningTrendData = useMemo(() => {
        const warningTicketsByDay: Record<string, Set<string>> = {};

        agents
            .filter(agent => selectedAgentIds.has(agent.id))
            .forEach(agent => {
                last7Days.forEach(day => {
                    const dayKey = format(day, 'yyyy-MM-dd');
                    if (!warningTicketsByDay[dayKey]) {
                        warningTicketsByDay[dayKey] = new Set();
                    }
                    tickets.forEach(ticket => {
                        if (!ticket.startedAt || ticket.assignedAgentId !== agent.id) return;
                        const slaMillis = SLA_HOURS[ticket.priority] * 3600 * 1000;
                        const warningTime = new Date(ticket.startedAt).getTime() + (slaMillis * 0.8);
                        const breachTime = new Date(ticket.startedAt).getTime() + slaMillis;

                        if (warningTime >= day.getTime() && warningTime < day.getTime() + 24 * 60 * 60 * 1000 && breachTime > day.getTime()) {
                            warningTicketsByDay[dayKey].add(ticket.id);
                        }
                    });
                });
            });

        const datasets = agents
            .filter(agent => selectedAgentIds.has(agent.id))
            .map(agent => {
                const data = last7Days.map(day => {
                    let count = 0;
                    tickets.forEach(ticket => {
                        if (!ticket.startedAt || ticket.assignedAgentId !== agent.id) return;
                        const slaMillis = SLA_HOURS[ticket.priority] * 3600 * 1000;
                        const warningTime = new Date(ticket.startedAt).getTime() + (slaMillis * 0.8);
                        if (warningTime >= day.getTime() && warningTime < day.getTime() + 24 * 60 * 60 * 1000) {
                            count++;
                        }
                    });
                    return count;
                });
                return {
                    agentName: agent.name,
                    data,
                    color: agentColorMap.get(agent.id)!
                };
            });

        return { labels, datasets };
    }, [agents, tickets, selectedAgentIds, last7Days, labels, agentColorMap]);

    return (
        <div className="mt-4 space-y-6">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2">
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="font-semibold text-slate-800 text-sm">Select Agents to Compare</h4>
                            <div className="flex items-center gap-2">
                                <button onClick={handleSelectAll} className="text-xs font-medium text-primary hover:underline">Select All</button>
                                <span className="text-slate-300">|</span>
                                <button onClick={handleDeselectAll} className="text-xs font-medium text-primary hover:underline">Deselect All</button>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {agents.filter(a => a.prefix === 'agent' && a.roleId === team_type)
                                .map(agent => {
                                    const color = agentColorMap.get(agent.id);
                                    const isSelected = selectedAgentIds.has(agent.id);
                                    return (
                                        <button
                                            key={agent.id}
                                            onClick={() => handleAgentSelection(agent.id)}
                                            className={`px-3 py-1.5 text-sm rounded-full flex items-center gap-2.5 transition-all duration-200 border transform hover:scale-105 ${isSelected ? 'bg-white shadow-sm font-semibold border-slate-200' : 'bg-transparent text-slate-600 border-transparent hover:bg-slate-100'
                                                }`}
                                        >
                                            <span className={`w-3 h-3 rounded-full ${color?.bg} ring-2 ring-offset-1 ${isSelected ? 'ring-offset-white' : 'ring-offset-slate-50'} ${isSelected ? color?.bg.replace('bg-', 'ring-') : 'ring-transparent'}`}></span>
                                            {agent.name}
                                        </button>
                                    );
                                })}
                        </div>
                    </div>
                    <div>
                        <h4 className="font-semibold text-slate-800 text-sm mb-3">Performance Metric</h4>
                        <div className="inline-flex rounded-md shadow-sm w-full">
                            <button
                                onClick={() => setMetric('resolved')}
                                className={`px-4 py-2 text-sm font-medium border w-1/2 rounded-l-lg transition-colors ${metric === 'resolved'
                                    ? 'bg-primary text-white border-primary'
                                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                    }`}
                            >
                                Tickets Resolved
                            </button>
                            <button
                                onClick={() => setMetric('avg_time')}
                                className={`-ml-px px-4 py-2 text-sm font-medium border w-1/2 rounded-r-lg transition-colors ${metric === 'avg_time'
                                    ? 'bg-primary text-white border-primary'
                                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                    }`}
                            >
                                Avg. Resolution Time
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <PerformanceChart
                    title="7-Day Performance Trend"
                    subtitle={metric === 'resolved' ? 'Total Tickets Resolved Per Day' : 'Average Resolution Time Per Day'}
                    labels={trendData.labels}
                    datasets={trendData.datasets}
                    metric={metric}
                    teamPerformance={teamPerformanceData?.data?.performanceTrend}
                />
                <AgentComparisonChart agentStats={agentStats.filter(a => selectedAgentIds.has(a.id))} metric={metricStatus} setMetric={setMetricStatus} teamPerformance={teamPerformanceData?.data?.agentStats} />
                <PerformanceChart
                    title="7-Day SLA Breach Trend"
                    subtitle="New SLA Breaches Per Day"
                    labels={breachTrendData.labels}
                    datasets={breachTrendData.datasets}
                    metric="breaches"
                     teamPerformance={teamPerformanceData?.data?.slaBreachTrend}
                />
                <PerformanceChart
                    title="7-Day SLA Warning Trend"
                    subtitle="New SLA Warnings Per Day (at 80% of SLA)"
                    labels={warningTrendData.labels}
                    datasets={warningTrendData.datasets}
                    metric="warnings"
                     teamPerformance={teamPerformanceData?.data?.slaWarningTrend}
                />
            </div>
        </div>
    );
};

export default PerformanceTrends;
