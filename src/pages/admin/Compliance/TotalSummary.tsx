import React from 'react';
import { formatCurrency } from './utils';
import { CommissionGstIcon, TcsIcon, TdsIcon, GstIcon, PlatformFeeGstIcon } from './Icons';

interface SummaryValues {
  totalbase_price: number;
  totalPlatformFeeGst: number;
  totalCommissionGst: number;
  totalTcs: number;
  totalTds: number;
}

interface TotalSummaryProps {
  summary: SummaryValues;
}

interface SummaryCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  description: string;
  percentage?: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ title, value, icon, description, percentage }) => (
  <div className="relative group flex flex-col justify-between bg-gray-800/60 p-6 rounded-3xl border border-gray-700/50 hover:border-cyan-500/40 transition-all duration-300 shadow-xl backdrop-blur-sm min-h-[220px]">
    {/* Decorative Background Element */}
    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">{icon}</div>

    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <div className="bg-gray-900/80 p-3 rounded-2xl text-cyan-400 shadow-inner">{icon}</div>
        {percentage && (
          <span className="text-[10px] font-bold bg-cyan-500/10 text-cyan-300 px-3 py-1.5 rounded-full border border-cyan-500/20 uppercase tracking-widest">{percentage}</span>
        )}
      </div>

      <h3 className="text-gray-500 text-[11px] font-black uppercase tracking-[0.2em] mb-1">{title}</h3>
      <p className="text-2xl 2xl:text-4xl font-black text-white tracking-tighter tabular-nums truncate leading-none" title={value}>{value}</p>
    </div>

    <div className="mt-4 pt-4 border-t border-gray-700/40 relative z-10">
      <div className="flex items-center text-[10px] font-bold text-gray-500 uppercase tracking-wider">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 mr-2" />
        {description}
      </div>
    </div>
  </div>
);

const TotalSummary: React.FC<TotalSummaryProps> = ({ summary }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 xl:gap-8">
      <SummaryCard
        title="Total GST"
        value={formatCurrency(summary.totalbase_price)}
        icon={<GstIcon />}
        description="On basefare"
        percentage="5%"
      />
      <SummaryCard
        title="Platform GST"
        value={formatCurrency(summary.totalPlatformFeeGst)}
        icon={<PlatformFeeGstIcon />}
        description="On fixed fee"
        percentage="5%"
      />
      <SummaryCard
        title="Commission GST"
        value={formatCurrency(summary.totalCommissionGst)}
        icon={<CommissionGstIcon />}
        description="On basefare"
        percentage="18%"
      />
      <SummaryCard
        title="Total TCS"
        value={formatCurrency(summary.totalTcs)}
        icon={<TcsIcon />}
        description="On basefare"
        percentage="1%"
      />
      <SummaryCard
        title="Total TDS"
        value={formatCurrency(summary.totalTds)}
        icon={<TdsIcon />}
        description="On basefare"
        percentage="1%"
      />
    </div>
  );
};

export default TotalSummary;
