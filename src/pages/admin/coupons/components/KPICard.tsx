import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: number; // percentage change
  trendLabel?: string;
  color?: 'blue' | 'green' | 'orange' | 'purple' | 'pink' | 'gray';
  loading?: boolean;
}

const colorClasses = {
  blue: {
    bg: 'bg-blue-50',
    text: 'text-blue-600',
    trend: 'text-blue-600'
  },
  green: {
    bg: 'bg-green-50',
    text: 'text-green-600',
    trend: 'text-green-600'
  },
  orange: {
    bg: 'bg-orange-50',
    text: 'text-orange-600',
    trend: 'text-orange-600'
  },
  purple: {
    bg: 'bg-purple-50',
    text: 'text-purple-600',
    trend: 'text-purple-600'
  },
  pink: {
    bg: 'bg-pink-50',
    text: 'text-pink-600',
    trend: 'text-pink-600'
  },
  gray: {
    bg: 'bg-gray-50',
    text: 'text-gray-600',
    trend: 'text-gray-600'
  }
};

const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendLabel,
  color = 'blue',
  loading = false
}) => {
  const colors = colorClasses[color];

  const formatTrend = (trendValue: number) => {
    const isPositive = trendValue >= 0;
    const TrendIcon = isPositive ? TrendingUp : TrendingDown;
    const trendColor = isPositive ? 'text-green-600' : 'text-red-600';
    const trendBg = isPositive ? 'bg-green-100' : 'bg-red-100';

    return (
      <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${trendBg}`}>
        <TrendIcon size={12} className={trendColor} />
        <span className={`text-xs font-semibold ${trendColor}`}>
          {Math.abs(trendValue).toFixed(1)}%
        </span>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm animate-pulse">
        <div className="flex justify-between items-start mb-4">
          <div className={`p-3 ${colors.bg} rounded-lg`}>
            <div className="w-6 h-6 bg-gray-300 rounded"></div>
          </div>
          <div className="w-16 h-6 bg-gray-200 rounded-full"></div>
        </div>
        <div className="w-20 h-4 bg-gray-200 rounded mb-2"></div>
        <div className="w-24 h-8 bg-gray-300 rounded mb-1"></div>
        <div className="w-16 h-3 bg-gray-200 rounded"></div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 group">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 ${colors.bg} rounded-lg ${colors.text} group-hover:scale-110 transition-transform duration-300`}>
          <Icon size={24} />
        </div>
        {trend !== undefined && formatTrend(trend)}
      </div>
      
      <div className="space-y-1">
        <h3 className="text-gray-500 text-sm font-medium">{title}</h3>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {subtitle && (
          <p className="text-xs text-gray-400">{subtitle}</p>
        )}
        {trendLabel && (
          <p className="text-xs text-gray-500 mt-2">{trendLabel}</p>
        )}
      </div>
    </div>
  );
};

export default KPICard;