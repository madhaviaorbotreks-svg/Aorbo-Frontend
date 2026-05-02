import React, { useState, useEffect } from 'react';
import { 
  Smartphone, Globe, TrendingUp, Users, DollarSign, Tag, ArrowLeft, RefreshCw 
} from 'lucide-react';
import KPICard from './components/KPICard';
import AreaChartCard from './components/AreaChartCard';
import PieChartCard from './components/PieChartCard';
import FilterBar, { FilterState } from './components/FilterBar';
import { analyticsApi, ScopeAnalytics } from '../../../lib/inventaryServices/analyticsApi';

interface PlatformAnalyticsProps {
  onBack: () => void;
}

const PlatformAnalytics: React.FC<PlatformAnalyticsProps> = ({ onBack }) => {
  const [analyticsData, setAnalyticsData] = useState<ScopeAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    period: 'month'
  });

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params: any = {};
      if (filters.startDate && filters.endDate) {
        params.startDate = filters.startDate;
        params.endDate = filters.endDate;
      }

      const data = await analyticsApi.getScopeAnalytics('PLATFORM', params);
      setAnalyticsData(data);
    } catch (err: any) {
      console.error('Failed to fetch platform analytics:', err);
      setError(err.message || 'Failed to load platform analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [filters]);

  const formatCurrency = (value: number) => {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1)}L`;
    }
    if (value >= 1000) {
      return `₹${(value / 1000).toFixed(1)}K`;
    }
    return `₹${value}`;
  };

  // Prepare chart data
  const chartData = analyticsData?.trends?.daily?.map(item => ({
    date: item.date,
    redemptions: item.count,
    revenue: item.revenue,
    name: new Date(item.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
  })) || [];

  // Platform distribution (mock data - could be enhanced with real platform tracking)
  const platformData = [
    { name: 'Mobile App', value: Math.floor((analyticsData?.totalRedemptions || 0) * 0.75), color: '#3b82f6' },
    { name: 'Web App', value: Math.floor((analyticsData?.totalRedemptions || 0) * 0.25), color: '#10b981' }
  ].filter(d => d.value > 0);

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            <ArrowLeft size={20} />
            Back to Overview
          </button>
        </div>
        
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <div className="text-red-600 mb-2">Failed to load platform analytics</div>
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            <ArrowLeft size={20} />
            Back
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Smartphone className="w-6 h-6 text-blue-600" />
              </div>
              Platform Coupon Analytics
            </h2>
            <p className="text-gray-500 mt-1">Direct-to-consumer coupon performance</p>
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
          value={formatCurrency(analyticsData?.totalRevenue || 0)}
          subtitle="Platform coupon revenue"
          icon={DollarSign}
          color="green"
          loading={loading}
        />
        <KPICard
          title="Active Coupons"
          value={analyticsData?.activeCoupons || 0}
          subtitle="Currently live platform coupons"
          icon={Tag}
          color="blue"
          loading={loading}
        />
        <KPICard
          title="Total Redemptions"
          value={(analyticsData?.totalRedemptions || 0).toLocaleString()}
          subtitle="Platform coupon uses"
          icon={Users}
          color="purple"
          loading={loading}
        />
        <KPICard
          title="Average Discount"
          value={formatCurrency(analyticsData?.averageDiscount || 0)}
          subtitle="Per redemption"
          icon={TrendingUp}
          color="orange"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Redemption Trends */}
        <div className="lg:col-span-2">
          <AreaChartCard
            title="Platform Redemption Trends"
            subtitle="Daily platform coupon usage and revenue"
            data={chartData}
            dataKeys={[
              { key: 'redemptions', name: 'Redemptions', color: '#3b82f6' },
              { key: 'revenue', name: 'Revenue', color: '#10b981' }
            ]}
            height={300}
            loading={loading}
          />
        </div>

        {/* Platform Distribution */}
        <div>
          <PieChartCard
            title="Platform Distribution"
            subtitle="Mobile vs Web usage"
            data={platformData}
            height={300}
            loading={loading}
            showLegend={false}
            emptyMessage="No platform data available"
          />
        </div>
      </div>

      {/* Top Performing Coupons */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-800">Top Performing Platform Coupons</h3>
          <p className="text-sm text-gray-500 mt-1">Best performing coupons by redemption count</p>
        </div>
        
        <div className="p-0">
          {loading ? (
            // Loading skeleton
            Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center justify-between p-4 border-b border-gray-50 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                  <div>
                    <div className="w-24 h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="w-16 h-3 bg-gray-100 rounded"></div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="w-16 h-4 bg-gray-200 rounded mb-1"></div>
                  <div className="w-20 h-3 bg-gray-100 rounded"></div>
                </div>
              </div>
            ))
          ) : !analyticsData?.topCoupons?.length ? (
            <div className="p-8 text-center text-gray-500">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Tag className="w-8 h-8 text-gray-400" />
              </div>
              <p>No platform coupons found</p>
              <p className="text-sm text-gray-400 mt-1">Create platform coupons to see performance data</p>
            </div>
          ) : (
            analyticsData.topCoupons.slice(0, 10).map((coupon, index) => (
              <div key={coupon.code} className="flex items-center justify-between p-4 border-b border-gray-50 hover:bg-gray-50 last:border-0 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 font-bold text-lg">#{index + 1}</span>
                  </div>
                  <div>
                    <p className="font-mono font-bold text-gray-900">{coupon.code}</p>
                    <p className="text-sm text-gray-500">Platform Coupon</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">{coupon.redemptions} uses</p>
                  <p className="text-sm text-green-600">{formatCurrency(coupon.revenue)} revenue</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default PlatformAnalytics;