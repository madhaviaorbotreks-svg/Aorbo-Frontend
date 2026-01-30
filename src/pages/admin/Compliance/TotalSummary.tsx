import React from "react";
import { SummaryStats } from '../../../Type/ComplianceTypes';
import { formatCurrency } from "./utils";
import {
  CommissionGstIcon,
  TcsIcon,
  TdsIcon,
  GstIcon,
  PlatformFeeGstIcon,
} from "./Icons";

interface TotalSummaryProps {
  summary: SummaryStats | null;
  isLoading?: boolean;
}

const SummaryCard = ({
  title,
  value,
  icon,
  description,
  percentage,
  isLoading,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  description: string;
  percentage?: string;
  isLoading?: boolean;
}) => (
  <div
    className={`relative group flex flex-col justify-between bg-gray-800/40 p-6 rounded-[2rem] border border-gray-700/30 hover:border-cyan-500/50 transition-all duration-500 shadow-2xl backdrop-blur-xl min-h-[220px] ${
      isLoading ? "animate-pulse" : ""
    }`}
  >
    <div className="absolute -top-12 -right-12 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl group-hover:bg-cyan-500/10 transition-colors"></div>

    <div className="relative z-10">
      <div className="flex items-center justify-between mb-6">
        <div className="bg-gray-950/60 p-3.5 rounded-2xl text-cyan-400 shadow-inner group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>

        {percentage && (
          <span className="text-[10px] font-black bg-cyan-500/10 text-cyan-300 px-3 py-1.5 rounded-full border border-cyan-500/20 uppercase tracking-[0.15em]">
            {percentage}
          </span>
        )}
      </div>

      <h3 className="text-gray-500 text-[10px] font-black uppercase tracking-[0.25em] mb-2">
        {title}
      </h3>

      <p className="text-3xl 2xl:text-4xl font-black text-white tracking-tighter tabular-nums truncate leading-tight">
        {isLoading ? "---" : value}
      </p>
    </div>

    <div className="mt-6 pt-5 border-t border-gray-700/30 relative z-10">
      <div className="flex items-center text-[10px] font-black text-gray-400 uppercase tracking-widest">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 mr-2.5 shadow-[0_0_8px_rgba(6,182,212,0.8)]"></span>
        {description}
      </div>
    </div>
  </div>
);

const TotalSummary: React.FC<TotalSummaryProps> = ({
  summary,
  isLoading,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 xl:gap-8">
      <SummaryCard
        title="Base GST"
        value={formatCurrency(summary?.totalGst || 0)}
        icon={<GstIcon />}
        description="On Total Bookings"
        percentage="5%"
        isLoading={isLoading}
      />
      <SummaryCard
        title="Fee GST"
        value={formatCurrency(summary?.totalPlatformFeeGst || 0)}
        icon={<PlatformFeeGstIcon />}
        description="Platform Service"
        percentage="5%"
        isLoading={isLoading}
      />
      <SummaryCard
        title="Comm. GST"
        value={formatCurrency(summary?.totalCommissionGst || 0)}
        icon={<CommissionGstIcon />}
        description="On Partner Share"
        percentage="18%"
        isLoading={isLoading}
      />
      <SummaryCard
        title="Total TCS"
        value={formatCurrency(summary?.totalTcs || 0)}
        icon={<TcsIcon />}
        description="Source Collection"
        percentage="1%"
        isLoading={isLoading}
      />
      <SummaryCard
        title="Total TDS"
        value={formatCurrency(summary?.totalTds || 0)}
        icon={<TdsIcon />}
        description="Tax Deduction"
        percentage="1%"
        isLoading={isLoading}
      />
    </div>
  );
};

export default TotalSummary;
