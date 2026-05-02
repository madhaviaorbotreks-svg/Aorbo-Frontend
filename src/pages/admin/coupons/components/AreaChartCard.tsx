import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

interface AreaChartCardProps {
  title: string;
  subtitle?: string;
  data: Array<{
    date: string;
    [key: string]: any;
  }>;
  dataKeys: Array<{
    key: string;
    name: string;
    color: string;
    strokeWidth?: number;
  }>;
  height?: number;
  loading?: boolean;
  formatTooltip?: (value: any, name: string) => [string, string];
  formatXAxisLabel?: (value: string) => string;
  formatYAxisLabel?: (value: any) => string;
}

const AreaChartCard: React.FC<AreaChartCardProps> = ({
  title,
  subtitle,
  data,
  dataKeys,
  height = 300,
  loading = false,
  formatTooltip,
  formatXAxisLabel,
  formatYAxisLabel
}) => {
  const defaultFormatTooltip = (value: any, name: string) => {
    if (name.toLowerCase().includes('revenue') || name.toLowerCase().includes('savings')) {
      return [`₹${(value / 100000).toFixed(1)}L`, name];
    }
    return [value.toLocaleString(), name];
  };

  const defaultFormatXAxis = (value: string) => {
    const date = new Date(value);
    return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  };

  const defaultFormatYAxis = (value: any) => {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(0)}L`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(0)}K`;
    }
    return value.toString();
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <div className="animate-pulse">
          <div className="flex justify-between items-center mb-6">
            <div>
              <div className="w-32 h-6 bg-gray-200 rounded mb-2"></div>
              {subtitle && <div className="w-48 h-4 bg-gray-100 rounded"></div>}
            </div>
          </div>
          <div className={`w-full bg-gray-100 rounded`} style={{ height }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-800">{title}</h3>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
      </div>

      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <defs>
              {dataKeys.map((dataKey, index) => (
                <linearGradient key={dataKey.key} id={`gradient-${index}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={dataKey.color} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={dataKey.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
            
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              tickFormatter={formatXAxisLabel || defaultFormatXAxis}
            />
            
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              tickFormatter={formatYAxisLabel || defaultFormatYAxis}
            />
            
            <Tooltip
              contentStyle={{
                borderRadius: '8px',
                border: 'none',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                backgroundColor: 'white'
              }}
              formatter={formatTooltip || defaultFormatTooltip}
              labelFormatter={(label) => `Date: ${new Date(label).toLocaleDateString('en-IN')}`}
            />
            
            {dataKeys.length > 1 && (
              <Legend
                verticalAlign="top"
                height={36}
                iconType="circle"
                wrapperStyle={{ paddingBottom: '20px' }}
              />
            )}
            
            {dataKeys.map((dataKey, index) => (
              <Area
                key={dataKey.key}
                type="monotone"
                dataKey={dataKey.key}
                stroke={dataKey.color}
                strokeWidth={dataKey.strokeWidth || 2}
                fillOpacity={1}
                fill={`url(#gradient-${index})`}
                name={dataKey.name}
                animationDuration={500}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AreaChartCard;