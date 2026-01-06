
import React, { useState, useMemo } from 'react';
import { User } from '../../../Type/SupportDashboardTypes';
import { ClockIcon, ChartBarIcon, CheckCircleIcon, ExclamationCircleIcon, ArrowUpCircleIcon } from './icons';

export interface AgentStat extends User {
    activeTickets: number;
    resolvedCount: number;
    escalatedByAgentCount: number;
    avgResolutionTime: string;
    avgResolutionTimeMs: number;
    sourceBreakdown: Record<string, number>;
}

interface AgentComparisonChartProps {
  agentStats: AgentStat[];
}

type ComparisonMetric = 'resolvedCount' | 'activeTickets' | 'escalatedByAgentCount' | 'avgResolutionTimeMs';

const METRIC_CONFIG: { [key in ComparisonMetric]: { label: string; icon: React.FC<{className?: string}> } } = {
    resolvedCount: { label: 'Resolved', icon: CheckCircleIcon },
    activeTickets: { label: 'Active', icon: ExclamationCircleIcon },
    escalatedByAgentCount: { label: 'Escalated', icon: ArrowUpCircleIcon },
    avgResolutionTimeMs: { label: 'Avg. Time', icon: ClockIcon }
};

const CHART_GRADIENTS = [
    { id: 'grad-blue', from: '#60a5fa', to: '#2563eb' },
    { id: 'grad-emerald', from: '#34d399', to: '#059669' },
    { id: 'grad-rose', from: '#fb7185', to: '#e11d48' },
    { id: 'grad-amber', from: '#fbbf24', to: '#d97706' },
    { id: 'grad-violet', from: '#a78bfa', to: '#7c3aed' },
    { id: 'grad-sky', from: '#38bdf8', to: '#0284c7' },
    { id: 'grad-indigo', from: '#818cf8', to: '#4f46e5' },
    { id: 'grad-pink', from: '#f472b6', to: '#db2777' },
    { id: 'grad-cyan', from: '#22d3ee', to: '#0891b2' },
    { id: 'grad-lime', from: '#a3e635', to: '#65a30d' },
    { id: 'grad-fuchsia', from: '#e879f9', to: '#c026d3' },
    { id: 'grad-teal', from: '#2dd4bf', to: '#0d9488' },
    { id: 'grad-orange', from: '#fb923c', to: '#ea580c' },
];


const AgentComparisonChart: React.FC<AgentComparisonChartProps> = ({ agentStats }) => {
    const [metric, setMetric] = useState<ComparisonMetric>('resolvedCount');
    const [tooltip, setTooltip] = useState<{ x: number, y: number, agentName: string, value: string } | null>(null);

    const chartData = useMemo(() => {
        return agentStats.map(agent => ({
            name: agent.name.split(' ')[0], // Use first name for brevity
            value: agent[metric],
        }));
    }, [agentStats, metric]);

    const padding = { top: 40, right: 20, bottom: 40, left: 20 }; // Reduced left padding, increased top for labels
    const width = 550;
    const height = 300;
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    
    const maxValue = Math.max(1, ...chartData.map(d => d.value));
    
    const barWidth = agentStats.length > 0 ? chartWidth / agentStats.length : 0;
    const barPadding = Math.max(15, barWidth * 0.3);

    const yScale = (value: number) => chartHeight - (value / maxValue) * chartHeight;

    const handleMouseOver = (e: React.MouseEvent, agent: AgentStat) => {
        const rect = (e.target as SVGRectElement).getBoundingClientRect();
        const svgRect = (e.target as SVGRectElement).ownerSVGElement!.getBoundingClientRect();
        const x = rect.left - svgRect.left + rect.width / 2;
        const y = rect.top - svgRect.top;
        
        let valueLabel = '';
        if (metric === 'avgResolutionTimeMs') {
            valueLabel = agent.avgResolutionTime;
        } else {
            const value = agent[metric as keyof AgentStat] as number;
            const noun = METRIC_CONFIG[metric].label.split(' ')[0] || 'Items';
            valueLabel = `${value} ${noun}`;
        }

        setTooltip({
            x: x,
            y: y,
            agentName: agent.name,
            value: valueLabel,
        });
    };
    
    return (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative lg:col-span-1 overflow-hidden">
             <h4 className="text-lg font-bold text-slate-800 mb-2">Agent Comparison</h4>
             <h5 className="text-sm text-slate-500 mb-6">Performance breakdown by metric.</h5>
            
            <div className="mb-6">
                 <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100 rounded-xl">
                    {Object.entries(METRIC_CONFIG).map(([key, config]) => (
                        <button
                            key={key}
                            onClick={() => setMetric(key as ComparisonMetric)}
                            className={`flex-1 px-2 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all duration-300 ${
                                metric === key
                                    ? 'bg-white text-indigo-600 shadow-md scale-105'
                                    : 'bg-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-200'
                            }`}
                        >
                            <config.icon className="w-4 h-4" />
                            {config.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="relative">
                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
                    <defs>
                        {CHART_GRADIENTS.map((grad) => (
                            <linearGradient key={grad.id} id={grad.id} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={grad.from} />
                                <stop offset="100%" stopColor={grad.to} />
                            </linearGradient>
                        ))}
                        <filter id="bar-shadow" x="-20%" y="-20%" width="140%" height="140%">
                             <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#000000" floodOpacity="0.15"/>
                        </filter>
                    </defs>
                    <g transform={`translate(${padding.left}, ${padding.top})`}>
                        {/* Bars and Labels */}
                        {agentStats.map((agent, i) => {
                            const value = agent[metric];
                            const x = (i * barWidth) + barPadding / 2;
                            const y = yScale(value);
                            const barH = chartHeight - y;
                            const gradientId = CHART_GRADIENTS[i % CHART_GRADIENTS.length].id;

                            let valueLabel = '';
                            if (metric === 'avgResolutionTimeMs') {
                                valueLabel = agent.avgResolutionTime;
                            } else {
                                valueLabel = String(agent[metric as keyof AgentStat] as number);
                            }
                            
                            return (
                                <g key={agent.id} className="group">
                                    {/* Bar with Gradient and rounded top */}
                                    <rect
                                        x={x}
                                        y={y}
                                        width={barWidth - barPadding}
                                        height={barH}
                                        rx="8"
                                        fill={`url(#${gradientId})`}
                                        className="transition-all duration-300 hover:opacity-90 cursor-pointer hover:-translate-y-1"
                                        filter="url(#bar-shadow)"
                                        onMouseOver={(e) => handleMouseOver(e, agent)}
                                        onMouseOut={() => setTooltip(null)}
                                    />
                                    {/* Value Label On Top */}
                                    <text
                                        x={x + (barWidth - barPadding) / 2}
                                        y={y - 8}
                                        textAnchor="middle"
                                        className="text-xs font-bold fill-slate-700 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                                    >
                                        {valueLabel}
                                    </text>
                                    {/* Static Value Label (Always Visible for High Values, Optional style) */}
                                     <text
                                        x={x + (barWidth - barPadding) / 2}
                                        y={y - 10}
                                        textAnchor="middle"
                                        className="text-xs font-bold fill-slate-400 pointer-events-none opacity-100 group-hover:opacity-0 transition-opacity duration-200"
                                    >
                                        {metric !== 'avgResolutionTimeMs' ? valueLabel : ''}
                                    </text>

                                    {/* Axis Label */}
                                    <text
                                        x={x + (barWidth - barPadding) / 2}
                                        y={chartHeight + 20}
                                        textAnchor="middle"
                                        className="text-xs font-semibold fill-slate-500"
                                    >
                                        {agent.name.split(' ')[0]}
                                    </text>
                                </g>
                            );
                        })}
                         {/* Base Line */}
                         <line x1={0} x2={chartWidth} y1={chartHeight} y2={chartHeight} stroke="#e2e8f0" strokeWidth="2" />
                    </g>
                </svg>

                {tooltip && (
                    <div 
                        className="absolute p-3 text-center text-white bg-slate-800 rounded-xl shadow-2xl pointer-events-none z-50"
                        style={{ 
                            left: tooltip.x, 
                            top: tooltip.y, 
                            transform: 'translate(-50%, -120%)',
                        }}
                    >
                       <p className="font-bold text-sm">{tooltip.agentName}</p>
                       <p className="text-indigo-300 font-mono mt-1">{tooltip.value}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AgentComparisonChart;
