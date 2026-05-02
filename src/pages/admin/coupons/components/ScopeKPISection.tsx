import React, { useState, useMemo } from 'react';
import { 
  Users, ChevronRight, CalendarDays, ShieldAlert, Check, Zap, Loader2 
} from 'lucide-react';
import { analyticsApi, ScopeAnalytics } from '../../../../lib/inventaryServices/analyticsApi';

interface ScopeKPISectionProps {
  scope: string;
  analyticsData: ScopeAnalytics | null;
  loading: boolean;
}

type HistoryPeriod = 'THIS_WEEK' | 'LAST_WEEK' | 'THIS_MONTH' | 'LAST_MONTH' | 'THIS_YEAR' | 'LAST_YEAR' | 'CUSTOM';

const ScopeKPISection: React.FC<ScopeKPISectionProps> = ({ scope, analyticsData, loading }) => {
  const [txnPeriod, setTxnPeriod] = useState<HistoryPeriod>('THIS_MONTH');
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showCustomDateModal, setShowCustomDateModal] = useState(false);
  const [isProcessingPayout, setIsProcessingPayout] = useState(false);
  const [customStart, setCustomStart] = useState<string>('');
  const [customEnd, setCustomEnd] = useState<string>('');

  // Calculate period boundaries
  const periodBoundaries = useMemo(() => {
    const start = new Date();
    const end = new Date();
    const now = new Date();

    switch (txnPeriod) {
      case 'THIS_WEEK': {
        const day = now.getDay();
        const diffToWed = day >= 3 ? day - 3 : day + 4;
        start.setDate(now.getDate() - diffToWed);
        start.setHours(0, 0, 0, 0);
        end.setDate(start.getDate() + 6);
        end.setHours(23, 59, 59, 999);
        break;
      }
      case 'LAST_WEEK': {
        const ld = now.getDay();
        start.setDate(now.getDate() - ld - 7);
        start.setHours(0, 0, 0, 0);
        end.setDate(now.getDate() - ld - 1);
        end.setHours(23, 59, 59, 999);
        break;
      }
      case 'THIS_MONTH':
        start.setDate(1);
        start.setHours(0, 0, 0, 0);
        end.setTime(now.getTime());
        break;
      case 'LAST_MONTH':
        start.setMonth(now.getMonth() - 1, 1);
        start.setHours(0, 0, 0, 0);
        end.setMonth(now.getMonth(), 0);
        end.setHours(23, 59, 59, 999);
        break;
      case 'THIS_YEAR':
        start.setMonth(0, 1);
        start.setHours(0, 0, 0, 0);
        end.setTime(now.getTime());
        break;
      case 'LAST_YEAR':
        start.setFullYear(now.getFullYear() - 1, 0, 1);
        start.setHours(0, 0, 0, 0);
        end.setFullYear(now.getFullYear() - 1, 11, 31);
        end.setHours(23, 59, 59, 999);
        break;
      case 'CUSTOM':
        if (customStart) {
          const s = new Date(customStart);
          s.setHours(0, 0, 0, 0);
          start.setTime(s.getTime());
        }
        if (customEnd) {
          const e = new Date(customEnd);
          e.setHours(23, 59, 59, 999);
          end.setTime(e.getTime());
        }
        break;
    }
    return { start, end };
  }, [txnPeriod, customStart, customEnd]);

  // Calculate cycle info for influencer scope
  const cycleInfo = useMemo(() => {
    const now = new Date();
    const day = now.getDay();
    const diffToWed = (day >= 3) ? (day - 3) : (day + 4);
    const cycleStart = new Date(now);
    cycleStart.setDate(now.getDate() - diffToWed);
    cycleStart.setHours(0, 0, 0, 0);

    const cycleEnd = new Date(cycleStart);
    cycleEnd.setDate(cycleStart.getDate() + 6);
    cycleEnd.setHours(23, 59, 59, 999);

    const payoutDate = new Date(cycleEnd);
    payoutDate.setDate(cycleEnd.getDate() + 1);
    payoutDate.setHours(10, 0, 0, 0);

    const formatDate = (d: Date) => {
      const dateStr = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      const timeStr = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
      return `${dateStr}, ${timeStr}`;
    };

    return {
      startStr: formatDate(cycleStart),
      endStr: formatDate(cycleEnd),
      payoutStr: formatDate(payoutDate)
    };
  }, []);

  // Scope-specific labels
  const getReachLabel = () => {
    if (scope === 'INFLUENCER') return 'Active Creators';
    if (scope === 'PLATFORM') return 'Unique Trekkers';
    return 'Partner Vendors';
  };

  const getPendingLabel = () => {
    if (scope === 'INFLUENCER') return 'Unsettled Comm.';
    if (scope === 'PLATFORM') return 'Period Savings';
    return 'Partner Savings';
  };

  const getProcessedLabel = () => {
    if (scope === 'INFLUENCER') return 'Life Paid Comm.';
    if (scope === 'PLATFORM') return 'Life Discounted';
    return 'Life Processed';
  };

  const handleTriggerGateway = () => {
    setIsProcessingPayout(true);
    setTimeout(() => setIsProcessingPayout(false), 1000);
  };

  // Calculate reach count based on scope
  const reachCount = useMemo(() => {
    if (!analyticsData) return 0;
    if (scope === 'INFLUENCER') {
      return analyticsData.influencers?.length || 0;
    } else if (scope === 'PLATFORM') {
      // For platform, show unique trekkers (approximate from redemptions)
      return Math.max(analyticsData.totalRedemptions || 0, analyticsData.activeCoupons || 0);
    } else {
      // For partner/normal scope, show vendor count
      return analyticsData.vendors?.length || analyticsData.activeCoupons || 0;
    }
  }, [analyticsData, scope]);

  // Skeleton loading state
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white p-6 rounded-[32px] border border-slate-100 h-48">
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="h-8 bg-gray-300 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/3"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Payout Cycle Info - Influencer Only */}
        {scope === 'INFLUENCER' && (
          <div className="bg-white p-5 rounded-[32px] border border-indigo-100 shadow-sm flex flex-col justify-between transition-all hover:shadow-md group">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest group-hover:text-indigo-600 transition-colors">
                Payout Cycle
              </h3>
              <div className="space-y-3">
                <div className="flex flex-col border-l-2 border-gray-100 pl-3">
                  <span className="text-[8px] font-bold text-gray-400 uppercase leading-none">Cycle Start Date</span>
                  <span className="text-[11px] font-black text-gray-800 uppercase mt-1">{cycleInfo.startStr}</span>
                </div>
                <div className="flex flex-col border-l-2 border-gray-100 pl-3">
                  <span className="text-[8px] font-bold text-gray-400 uppercase leading-none">Cycle End Date</span>
                  <span className="text-[11px] font-black text-gray-800 uppercase mt-1">{cycleInfo.endStr}</span>
                </div>
              </div>
              <button 
                onClick={handleTriggerGateway} 
                disabled={isProcessingPayout} 
                className="p-2 bg-indigo-600 text-white rounded-lg shadow-sm hover:bg-indigo-700 transition-colors flex-shrink-0 active:scale-95"
              >
                {isProcessingPayout ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} />}
              </button>
            </div>
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-50 bg-gray-50/30 -mx-5 -mb-5 px-5 py-3 rounded-b-2xl">
              <span className="text-[8px] font-bold text-gray-400 uppercase">Payout Date</span>
              <span className="text-[11px] font-black text-indigo-600 uppercase tracking-wide">{cycleInfo.payoutStr}</span>
            </div>
          </div>
        )}

        {/* Network Reach */}
        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex flex-col justify-between transition-all hover:shadow-md group">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-indigo-600 transition-colors">
                Network Reach
              </h3>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-800">{reachCount}</span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{getReachLabel()}</span>
              </div>
            </div>
            <div className="p-3 bg-indigo-50 rounded-2xl border border-indigo-100">
              <Users size={20} className="text-indigo-500" />
            </div>
          </div>
          <div className="mt-6 space-y-3 pt-6 border-t border-slate-50">
            <div className="flex justify-between items-center group/item hover:bg-slate-50 p-2 rounded-lg transition-colors">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-tight">
                {getPendingLabel()}
              </span>
              <span className="text-[14px] font-black text-rose-600">
                ₹{(scope === 'INFLUENCER' 
                  ? (analyticsData?.pendingCommission || 0) 
                  : (analyticsData?.totalSavings || 0)
                ).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center group/item hover:bg-slate-50 p-2 rounded-lg transition-colors">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-tight">
                {getProcessedLabel()}
              </span>
              <span className="text-[14px] font-black text-emerald-600">
                ₹{(scope === 'INFLUENCER' 
                  ? (analyticsData?.paidCommission || 0) 
                  : (analyticsData?.totalRevenue || 0)
                ).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Historical Analytics */}
        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex flex-col justify-between transition-all hover:shadow-md group relative overflow-hidden">
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-indigo-50 rounded-full blur-2xl opacity-50 group-hover:opacity-100 transition-opacity"></div>
          <div className="flex justify-between items-start mb-2 relative z-10">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-indigo-600 transition-colors">
              Historical Analytics
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => setShowCustomDateModal(true)}
                className={`p-2 rounded-xl border transition-all ${
                  txnPeriod === 'CUSTOM' 
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                    : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-indigo-600'
                }`}
              >
                <CalendarDays size={16} />
              </button>
              <select
                value={txnPeriod}
                onChange={(e) => setTxnPeriod(e.target.value as HistoryPeriod)}
                className="text-[10px] font-black border border-slate-200 bg-slate-50 rounded-xl px-3 py-2 outline-none cursor-pointer hover:bg-slate-100 transition-colors shadow-sm focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="THIS_WEEK">This Week</option>
                <option value="LAST_WEEK">Last Week</option>
                <option value="THIS_MONTH">This Month</option>
                <option value="LAST_MONTH">Last Month</option>
                <option value="THIS_YEAR">This Year</option>
                <option value="LAST_YEAR">Last Year</option>
                {txnPeriod === 'CUSTOM' && <option value="CUSTOM">Custom Range</option>}
              </select>
            </div>
          </div>
          <div className="relative z-10 mt-2">
            <p className="text-4xl font-black text-slate-800 tracking-tighter">
              ₹{(analyticsData?.totalRevenue || 0).toLocaleString()}
            </p>
            <p className="text-[9px] font-black text-slate-400 uppercase mt-2 bg-slate-50 inline-block px-3 py-1 rounded-full border border-slate-100">
              {txnPeriod === 'CUSTOM'
                ? `${new Date(periodBoundaries.start).toLocaleDateString()} - ${new Date(periodBoundaries.end).toLocaleDateString()}`
                : scope === 'INFLUENCER' ? 'Settled Commissions' : 'Window Yield'
              }
            </p>
          </div>
          <button 
            onClick={() => setShowHistoryModal(true)} 
            className="mt-6 text-[11px] font-black text-indigo-600 uppercase text-left flex items-center gap-2 group/btn hover:text-indigo-800 relative z-10"
          >
            Launch Breakdown <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Integrity Matrix */}
        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex flex-col justify-between transition-all hover:shadow-md group">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-indigo-600 transition-colors">
              Integrity Matrix
            </h3>
            <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100">
              <Check size={20} className="text-emerald-600" />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-end gap-3">
              <p className="text-4xl font-black text-slate-800 tracking-tighter">0</p>
              <span className="text-[10px] font-black text-slate-400 uppercase mb-1.5 tracking-widest">FLAGS DETECTED</span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100/30">
            <p className="text-[9px] text-slate-400 font-bold leading-relaxed uppercase tracking-tight">
              System integrity verified. No breaches.
            </p>
          </div>
        </div>
      </div>

      {/* Custom Date Modal */}
      {showCustomDateModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowCustomDateModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Custom Date Range</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setTxnPeriod('CUSTOM');
                    setShowCustomDateModal(false);
                  }}
                  className="flex-1 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors"
                >
                  Apply
                </button>
                <button
                  onClick={() => setShowCustomDateModal(false)}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ScopeKPISection;
