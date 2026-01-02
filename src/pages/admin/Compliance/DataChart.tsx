import React, { useState, useRef, useEffect, useMemo } from 'react';
import { formatCurrency } from './utils';

// Generic interface - The chart doesn't care if it's a Booking, a User, or a Product.
export interface ChartDataPoint {
  date: Date;
  label: string;
  value: number;
  details: { label: string; value: number }[];
}

interface DataChartProps {
  title: string;
  chartData: ChartDataPoint[];
  colorTheme?: string; // Allow theming via props
}

const DataChart: React.FC<DataChartProps> = ({ title, chartData, colorTheme = 'cyan' }) => {
  const data = useMemo((): ChartDataPoint[] => {
    return chartData
      .map((booking:any) => ({
        date: new Date(booking.date),
        label: new Date(booking.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value: booking?.liability,
        details: [
          { label: 'GST', value: booking?.gst },
          { label: 'Platform Fee Gst', value: booking?.platformFeeGst },
          { label: 'TCS', value: booking?.tcs},
          { label: 'TDS', value: booking?.tds },
          { label: 'Commission Gst', value: booking?.commissionGst },
        ]
      }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [chartData]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
            setWidth(entry.contentRect.width);
        }
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  const maxValue = Math.max(...data.map(d => d.value), 10);
  const height = 300;
  const marginTop = 30;
  const marginBottom = 30;
  const marginLeft = 60;
  const chartHeight = height - marginTop - marginBottom;
  const chartWidth = width - marginLeft - 20;
  
  // Color mapping based on theme prop
  const getBarColor = (isHovered: boolean) => {
    const base = colorTheme === 'red' ? 'fill-red-600' : 'fill-cyan-600';
    const hover = colorTheme === 'red' ? 'fill-red-400' : 'fill-cyan-400';
    return isHovered ? `${hover} opacity-100` : `${base} opacity-80`;
  };

  const getTextValueColor = () => {
     return colorTheme === 'red' ? 'text-red-400' : 'text-cyan-400';
  }

  if (width === 0) return <div ref={containerRef} className="h-[300px] w-full bg-gray-800 rounded-lg shadow-xl mb-8 border border-gray-700 animate-pulse" />;

  const barWidth = Math.min(40, Math.max(4, (chartWidth / data.length) * 0.7));
  const step = chartWidth / Math.max(1, data.length);

  return (
    <div ref={containerRef} className="bg-gray-800 rounded-[2.5rem] p-6 shadow-xl mb-8 no-print border border-gray-700 transition-all duration-300">
        <div className="flex justify-between items-center mb-6">
             <h3 className="text-lg font-semibold text-gray-200">
                {title}
            </h3>
            <div className="text-xs text-gray-500 bg-gray-900 px-3 py-1 rounded-full border border-gray-700">
                Daily Trend
            </div>
        </div>
       
        <div className="relative h-[300px] w-full select-none">
            <svg width={width} height={height} className="overflow-visible">
                {/* Grid Lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
                    const y = marginTop + chartHeight - (tick * chartHeight);
                    return (
                        <g key={tick}>
                            <line x1={marginLeft} y1={y} x2={width - 20} y2={y} stroke="#374151" strokeDasharray="4 4" strokeWidth="1" />
                            <text x={marginLeft - 10} y={y + 4} textAnchor="end" className="text-[10px] fill-gray-400 font-mono">
                                {formatCurrency(maxValue * tick).replace('₹', '')}
                            </text>
                        </g>
                    )
                })}

                {/* Bars */}
                {data.map((d, i) => {
                    const barHeight = (d.value / maxValue) * chartHeight;
                    const x = marginLeft + (i * step) + (step - barWidth) / 2;
                    const y = marginTop + chartHeight - barHeight;
                    
                    return (
                        <g key={i} onMouseEnter={() => setHoveredIndex(i)} onMouseLeave={() => setHoveredIndex(null)}>
                            <rect
                                x={x}
                                y={y}
                                width={barWidth}
                                height={Math.max(0, barHeight)}
                                className={`transition-all duration-300 ease-out cursor-pointer ${getBarColor(hoveredIndex === i)}`}
                                rx={2}
                            />
                            {/* Intelligent Label Rendering */}
                            {(data.length <= 12 || i % Math.ceil(data.length / 8) === 0) && (
                                <text x={x + barWidth / 2} y={height - 5} textAnchor="middle" className="text-[10px] fill-gray-500">
                                    {d.label}
                                </text>
                            )}
                        </g>
                    );
                })}
            </svg>

            {/* Tooltip */}
            {hoveredIndex !== null && data[hoveredIndex] && (
                <div 
                    className="absolute bg-gray-900 border border-gray-600 p-3 rounded-lg shadow-2xl z-20 pointer-events-none transform -translate-x-1/2 -translate-y-full"
                    style={{ 
                        left: marginLeft + (hoveredIndex * step) + step/2, 
                        top: Math.min(marginTop + chartHeight - (data[hoveredIndex].value / maxValue) * chartHeight - 10, chartHeight),
                    }}
                >
                    <div className="text-gray-100 font-semibold mb-2 text-xs border-b border-gray-700 pb-1 whitespace-nowrap">
                        {data[hoveredIndex].label}
                    </div>
                    <div className={`${getTextValueColor()} font-bold text-sm mb-2`}>
                        {formatCurrency(data[hoveredIndex].value)}
                    </div>
                    <div className="space-y-1">
                        {data[hoveredIndex].details.map((detail, idx) => (
                            <div key={idx} className="flex justify-between items-center text-[10px] text-gray-400 gap-6">
                                <span>{detail.label}</span>
                                <span className="font-mono text-gray-300">{formatCurrency(detail.value)}</span>
                            </div>
                        ))}
                    </div>
                    <div className="absolute left-1/2 bottom-[-5px] w-2 h-2 bg-gray-900 border-b border-r border-gray-600 transform rotate-45 -translate-x-1/2"></div>
                </div>
            )}
        </div>
    </div>
  );
};

export default DataChart;