
import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, Users, Tag, DollarSign, ChevronRight, Briefcase, Zap, Star, RefreshCw 
} from 'lucide-react';
import { DashboardStats, Redemption, TrendDataPoint } from '../../../Type/CouponTypes';
import KPICard from './components/KPICard';
import AreaChartCard from './components/AreaChartCard';
import PieChartCard from './components/PieChartCard';
import FilterBar, { FilterState } from './components/FilterBar';
import { analyticsApi, AnalyticsOverview } from '../../../lib/inventaryServices/analyticsApi';

interface DashboardProps {
    stats: DashboardStats;
    redemptions: Redemption[];
    trendData: TrendDataPoint[];
    onViewAllRedemptions: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ stats, redemptions, trendData, onViewAllRedemptions }) => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    period: 'month'
  });

  // Fetch analytics data
  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params: any = {};
      if (filters.startDate && filters.endDate) {
        params.startDate = filters.startDate;
        params.endDate = filters.endDate;
      } else if (filters.period !== 'all') {
        params.period = filters.period;
      }

      const data = await analyticsApi.getOverview(params);
      setAnalyticsData(data);
    } catch (err: any) {
      console.error('Failed to fetch analytics:', err);
      setError(err.message || 'Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [filters]);

  // Use analytics data if available, fallback to props
  const displayStats = analyticsData || stats;
  const displayRedemptions = analyticsData ? [] : redemptions; // Use real redemption data when available
  
  // Calculate distribution by scope dynamically from analytics or fallback
  const scopeDistribution = analyticsData?.scopeDistribution || redemptions.reduce((acc, r) => {
      const key = r.scope || 'PLATFORM';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
  }, {} as Record<string, number>);

  const sourceData = [
    { name: 'Platform', value: scopeDistribution['PLATFORM'] || 0, color: '#3b82f6' },
    { name: 'Partner', value: scopeDistribution['NORMAL'] || 0, color: '#10b981' },
    { name: 'Special', value: scopeDistribution['SPECIAL'] || 0, color: '#f59e0b' },
    { name: 'Premium', value: scopeDistribution['PREMIUM'] || 0, color: '#8b5cf6' },
    { name: 'Influencer', value: scopeDistribution['INFLUENCER'] || 0, color: '#ec4899' },
  ].filter(d => d.value > 0);

  // Prepare chart data
  const chartData = analyticsData?.timeSeriesData?.map(item => ({
    date: item.date,
    redemptions: item.redemptions,
    revenue: item.revenue,
    savings: item.savings,
    name: new Date(item.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
  })) || trendData;

  const formatCurrency = (value: number) => {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1)}L`;
    }
    if (value >= 1000) {
      return `₹${(value / 1000).toFixed(1)}K`;
    }
    return `₹${value}`;
  };

  const formatTrend = (trend?: number) => {
    if (trend === undefined) return undefined;
    return trend;
  };

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">Analytics Dashboard</h2>
          <button
            onClick={fetchAnalytics}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
        
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <div className="text-red-600 mb-2">Failed to load analytics data</div>
          <div className="text-red-500 text-sm">{error}</div>
          <button
            onClick={fetchAnalytics}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
        {/* Header with Filters */}
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Analytics Dashboard</h2>
                <div className="text-sm text-gray-500 flex items-center gap-2 mt-1">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    Live Analytics Active
                </div>
            </div>
            
            <button
                onClick={fetchAnalytics}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-black transition-colors disabled:opacity-50"
            >
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                Refresh Data
            </button>
        </div>

        {/* Filters */}
        <FilterBar
            filters={filters}
            onFiltersChange={setFilters}
            showScopeFilter={false}
            showStatusFilter={false}
            loading={loading}
        />

        {/* KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <KPICard 
                title="Total Revenue" 
                value={formatCurrency(displayStats.totalRevenue)} 
                subtitle="Gross Booking Value" 
                icon={DollarSign} 
                trend={formatTrend(analyticsData?.trends?.revenue)}
                trendLabel={analyticsData?.trends?.revenue ? "vs last period" : undefined}
                color="green"
                loading={loading}
            />
            <KPICard 
                title="Active Coupons" 
                value={displayStats.activeCoupons} 
                subtitle="Across all channels" 
                icon={Tag} 
                color="blue"
                loading={loading}
            />
            <KPICard 
                title="Redemptions" 
                value={displayStats.totalRedemptions.toLocaleString()} 
                subtitle="Total campaign uses" 
                icon={Users} 
                trend={formatTrend(analyticsData?.trends?.redemptions)}
                trendLabel={analyticsData?.trends?.redemptions ? "vs last period" : undefined}
                color="purple"
                loading={loading}
            />
            <KPICard 
                title="Total Savings" 
                value={formatCurrency(displayStats.totalSavings)} 
                subtitle="Discount given" 
                icon={TrendingUp} 
                trend={formatTrend(analyticsData?.trends?.savings)}
                trendLabel={analyticsData?.trends?.savings ? "vs last period" : undefined}
                color="orange"
                loading={loading}
            />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Chart: Redemption Trend */}
            <div className="lg:col-span-2">
                <AreaChartCard
                    title="Redemption Volume"
                    subtitle="Daily redemptions and revenue trends"
                    data={chartData}
                    dataKeys={[
                        { key: 'redemptions', name: 'Redemptions', color: '#f59e0b' },
                        { key: 'revenue', name: 'Revenue', color: '#10b981' }
                    ]}
                    height={300}
                    loading={loading}
                />
            </div>

            {/* Source Chart: Coupon Scope */}
            <div>
                <PieChartCard
                    title="Traffic Source"
                    subtitle="Distribution by coupon scope"
                    data={sourceData}
                    height={300}
                    loading={loading}
                    showLegend={false}
                />
            </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-gray-800">Recent Redemptions</h3>
            <button 
                onClick={onViewAllRedemptions}
                className="text-blue-600 text-sm font-medium hover:underline flex items-center gap-1"
            >
                View All History <ChevronRight size={14}/>
            </button>
            </div>
            <div className="p-0">
            {loading ? (
                // Loading skeleton
                Array.from({ length: 6 }).map((_, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border-b border-gray-50 animate-pulse">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                            <div>
                                <div className="w-32 h-4 bg-gray-200 rounded mb-2"></div>
                                <div className="w-24 h-3 bg-gray-100 rounded"></div>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="w-16 h-4 bg-gray-200 rounded mb-1"></div>
                            <div className="w-12 h-3 bg-gray-100 rounded"></div>
                        </div>
                    </div>
                ))
            ) : displayRedemptions.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Tag className="w-8 h-8 text-gray-400" />
                    </div>
                    <p>No recent redemptions found</p>
                    <p className="text-sm text-gray-400 mt-1">Redemptions will appear here once coupons are used</p>
                </div>
            ) : (
                displayRedemptions.slice(0, 6).map((rec) => (
                <div key={rec.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border-b border-gray-50 hover:bg-gray-50 last:border-0 transition-colors animate-fade-in gap-4 sm:gap-0">
                <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shadow-sm ${
                        rec.scope === 'PLATFORM' ? 'bg-blue-100 text-blue-600' :
                        rec.scope === 'INFLUENCER' ? 'bg-pink-100 text-pink-600' :
                        'bg-orange-100 text-orange-600'
                    }`}>
                        {rec.userName.charAt(0)}
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-900">
                            {rec.userName} <span className="text-gray-400 px-1">•</span> <span className="font-bold font-mono text-gray-700 bg-gray-100 px-1 rounded">{rec.couponCode}</span>
                        </p>
                        
                        {/* Dynamic Context Detail based on Coupon Scope */}
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                                {rec.trekName}
                            </span>
                            
                            {/* Platform Context: Show Platform (App/Web) */}
                            {rec.scope === 'PLATFORM' && (
                                <>
                                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                    <span>Via {rec.platform}</span>
                                </>
                            )}

                            {/* Vendor Context: Partner/Special/Premium */}
                            {['NORMAL', 'SPECIAL', 'PREMIUM'].includes(rec.scope) && rec.vendorName && (
                                <>
                                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                    <span className="flex items-center gap-1 text-blue-600 font-medium">
                                        <Briefcase size={10} /> {rec.vendorName}
                                    </span>
                                </>
                            )}

                             {/* Influencer Context */}
                            {rec.scope === 'INFLUENCER' && rec.influencerName && (
                                <>
                                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                    <span className="flex items-center gap-1 text-pink-600 font-medium">
                                        <Star size={10} /> {rec.influencerName}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
                <div className="text-right pl-14 sm:pl-0">
                    <p className="text-sm font-bold text-green-600">-₹{rec.discountAmount}</p>
                    <p className="text-[10px] text-gray-400 font-mono">{new Date(rec.date).toLocaleTimeString()}</p>
                </div>
                </div>
            )))}
            </div>
        </div>
    </div>
  );
};

export default Dashboard;
