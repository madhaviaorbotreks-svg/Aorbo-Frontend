
import React, { useMemo, useState } from 'react';
import { formatDuration } from '../../../lib/util/sla';
import { PerformanceTrend } from '../../../Type/SupportDashboardTypes';
interface Dataset {
  agentName: string;
  data: number[];
  color: { stroke: string; bg: string, gradientFrom: string };
}

interface PerformanceChartProps {
  title: string;
  subtitle: string;
  labels: string[];
  datasets: Dataset[];
  metric: 'resolved' | 'avg_time' | 'breaches' | 'warnings';
  teamPerformance:PerformanceTrend
}

// Function to create a smooth cubic bezier path for the line chart
const createSplinePath = (points: {x: number, y: number}[]) => {
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

    let d = `M ${points[0].x} ${points[0].y}`;
    
    for (let i = 0; i < points.length - 1; i++) {
        const p0 = i > 0 ? points[i - 1] : points[0];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = i !== points.length - 2 ? points[i + 2] : p2;

        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;

        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;

        d += ` C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${p2.x} ${p2.y}`;
    }
    return d;
};

const PerformanceChart: React.FC<PerformanceChartProps> = ({ title, subtitle,  metric,teamPerformance }) => {
  const [tooltip, setTooltip] = useState<{ x: number; y: number; content: string; color: string } | null>(null);
 const chartData = useMemo(() => {
    const trendData = teamPerformance || [];
    
    // Generate date labels (last 7 days)
    const today = new Date();
    const labels: string[] = [];
    const values: number[] = [];
    
    trendData.forEach((item: { date: string; value: number }) => {
      const date = new Date(item.date);
      const dateStr = date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      });
      labels.push(dateStr);
      values.push(item.value);
    });

    // Create dataset for single line (team performance)
    const datasets: Dataset[] = [{
      agentName: 'Team Performance',
      data: values,
      color: { 
        stroke: 'stroke-indigo-500', 
        bg: 'border-indigo-500', 
        gradientFrom: 'from-indigo-500' 
      }
    }];

    return { labels, datasets };
  }, [teamPerformance]);
   const { labels, datasets } = chartData;
  const padding = { top: 20, right: 20, bottom: 40, left: 60 };
  const width = 550;
  const height = 300;
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  
  const maxValue = Math.max(1, ...datasets.flatMap(d => d.data));
  // Add headroom
  const yDomainMax = maxValue * 1.1;
  
  const yScale = (value: number) => chartHeight - (value / yDomainMax) * chartHeight;
  const xScale = (index: number) => (index / (labels.length - 1)) * chartWidth;

  const yAxisLabels = () => {
    const ticks = 5;
    return Array.from({ length: ticks + 1 }, (_, i) => {
        const value = (yDomainMax / ticks) * i;
        let label = '';
        if (metric === 'avg_time') {
            label = value > 0 ? formatDuration(value).replace(' ', '') : '0m';
        } else {
            label = String(Math.round(value));
        }
        return { y: yScale(value), label };
    });
  };

  const handleMouseOver = (e: React.MouseEvent, point: number, index: number, dataset: Dataset) => {
    // Use the event target's position relative to the SVG
    const x = xScale(index) + padding.left;
    const y = yScale(point) + padding.top;
    
    let valueLabel = '';
    if (metric === 'avg_time') {
        valueLabel = point > 0 ? formatDuration(point) : 'N/A';
    } else if (metric === 'resolved') {
        valueLabel = `${point} ticket${point !== 1 ? 's' : ''}`;
    } else if (metric === 'breaches') {
        valueLabel = `${point} breach${point !== 1 ? 'es' : ''}`;
    } else if (metric === 'warnings') {
        valueLabel = `${point} warning${point !== 1 ? 's' : ''}`;
    }
    
    setTooltip({
      x: x,
      y: y,
      content: `<div class="font-bold text-sm mb-1 text-slate-200">${dataset.agentName}</div><div class="text-xs text-slate-400">${labels[index]}</div><div class="text-lg font-bold mt-1 text-white">${valueLabel}</div>`,
      color: dataset.color.bg.replace('bg-', 'border-'),
    });
  };
const createSplinePath = (points: {x: number, y: number}[]) => {
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

    let d = `M ${points[0].x} ${points[0].y}`;
    
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = i > 0 ? points[i - 1] : points[0];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = i !== points.length - 2 ? points[i + 2] : p2;

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;

      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += ` C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${p2.x} ${p2.y}`;
    }
    return d;
  };
  return (
    <div className="relative bg-white p-6 rounded-2xl border border-slate-200 shadow-sm overflow-hidden group hover:shadow-md transition-shadow duration-300">
        <div className="relative z-10 mb-4">
            <h4 className="text-lg font-bold text-slate-800">{title}</h4>
            <h5 className="text-sm text-slate-500">{subtitle}</h5>
        </div>
        <div className="relative">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
                 <defs>
                    {datasets.map((d, i) => (
                        <linearGradient key={d.agentName} id={`gradient-${d.agentName.replace(/\s/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" className={`${d.color.gradientFrom} stop-opacity-20`} />
                            <stop offset="100%" className={`${d.color.gradientFrom} stop-opacity-0`} />
                        </linearGradient>
                    ))}
                    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>
                
                <g transform={`translate(${padding.left}, ${padding.top})`}>
                    {/* Grid Lines */}
                    {yAxisLabels().map(({ y, label }) => (
                        <g key={label} className="text-xs text-slate-400">
                            <line x1={0} x2={chartWidth} y1={y} y2={y} stroke="#f1f5f9" strokeDasharray="4 4" strokeWidth="1" />
                            <text x={-12} y={y + 4} textAnchor="end" className="font-medium">{label}</text>
                        </g>
                    ))}

                    {/* X-axis Labels */}
                    {labels.map((label, i) => (
                        <g key={label} transform={`translate(${xScale(i)}, ${chartHeight})`} className="text-xs text-slate-500">
                            <text y="24" textAnchor="middle" className="font-medium">{label}</text>
                        </g>
                    ))}

                    {/* Data Visualization */}
                    {datasets.map((dataset) => {
                        const points = dataset.data.map((p, i) => ({x: xScale(i), y: yScale(p)}));
                        const pathD = createSplinePath(points);
                        const areaPathD = `${pathD} L ${xScale(points.length - 1)},${chartHeight} L ${xScale(0)},${chartHeight} Z`;
                        
                        return (
                            <g key={dataset.agentName}>
                                {/* Area Fill */}
                                <path
                                    d={areaPathD}
                                    fill={`url(#gradient-${dataset.agentName.replace(/\s/g, '')})`}
                                    className="transition-opacity duration-300 opacity-60 hover:opacity-80"
                                />
                                {/* Line */}
                                <path
                                    fill="none"
                                    strokeWidth="3"
                                    d={pathD}
                                    className={`${dataset.color.stroke} transition-all duration-300`}
                                    style={{strokeLinecap: 'round', strokeLinejoin: 'round'}}
                                    filter="url(#glow)"
                                />
                                {/* Data Points */}
                                {dataset.data.map((point, i) => (
                                    <g key={i} className="group/point">
                                        {/* Visible Dot */}
                                        <circle
                                            cx={xScale(i)}
                                            cy={yScale(point)}
                                            r="4"
                                            fill="white"
                                            strokeWidth="2.5"
                                            className={`${dataset.color.stroke} transition-all duration-200 group-hover/point:r-6 group-hover/point:stroke-4`}
                                        />
                                        {/* Interaction Zone */}
                                        <circle
                                            cx={xScale(i)}
                                            cy={yScale(point)}
                                            r="15"
                                            fill="transparent"
                                            className="cursor-pointer"
                                            onMouseOver={(e) => handleMouseOver(e, point, i, dataset)}
                                            onMouseOut={() => setTooltip(null)}
                                        />
                                    </g>
                                ))}
                            </g>
                        );
                    })}
                </g>
            </svg>
            
             {tooltip && (
                <div 
                    className={`absolute p-3 text-center bg-slate-900/95 backdrop-blur-sm rounded-lg shadow-xl border-b-4 pointer-events-none z-50 transform -translate-x-1/2 -translate-y-[120%] transition-opacity duration-200 ${tooltip.color}`}
                    style={{ 
                        left: tooltip.x, 
                        top: tooltip.y, 
                    }}
                    dangerouslySetInnerHTML={{ __html: tooltip.content }}
                />
            )}
        </div>
    </div>
  );
};

export default PerformanceChart;
