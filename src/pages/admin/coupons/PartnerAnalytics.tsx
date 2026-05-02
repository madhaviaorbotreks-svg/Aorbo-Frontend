import React, { useState, useEffect } from 'react';
import { 
  Briefcase, TrendingUp, Users, DollarSign, Tag, ArrowLeft, RefreshCw, 
  Building, MapPin, Award
} from 'lucide-react';
import KPICard from './components/KPICard';
import AreaChartCard from './components/AreaChartCard';
import PieChartCard from './components/PieChartCard';
import FilterBar, { FilterState } from './components/FilterBar';
import { analyticsApi, ScopeAnalytics } from '../../../lib/inventaryServices/analyticsApi';

interface PartnerAnalyticsProps {
  onBack: () => void;
}

const PartnerAnalytics: React.FC<PartnerAnalyticsProps> = ({ onBack }) => {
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

      const data = await analyticsApi.getScopeAnalytics('NORMAL', params);
      setAnalyticsData(data);
    } catch (err: any) {
      console.error('Failed to fetch partner analytics:', err);
      setError(err.message || 'Failed to load partner analytics');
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

  // Vendor performance distribution
  const vendorData = analyticsData?.vendors?.slice(0, 5).map((vendor, index) => ({
    name: vendor.vendorName,
    value: vendor.redemptions,
    color: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'][index] || '#6b7280'
  })) || [];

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
          <div className="text-red-600 mb-2">Failed to load partner analytics</div>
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
              <div className="p-2 bg-green-100 rounded-lg">
                <Briefcase className="w-6 h-6 text-green-600" />
              </div>
              Partner Coupon Analytics
            </h2>
            <p className="text-gray-500 mt-1">Vendor partnership and TBR assignment performance</p>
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
          subtitle="Partner coupon revenue"
          icon={DollarSign}
          color="green"
          loading={loading}
        />
        <KPICard
          title="Active Partners"
          value={analyticsData?.vendors?.length || 0}
          subtitle="Vendors using coupons"
          icon={Building}
          color="blue"
          loading={loading}
        />
        <KPICard
          title="Total Redemptions"
          value={(analyticsData?.totalRedemptions || 0).toLocaleString()}
          subtitle="Partner coupon uses"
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
            title="Partner Performance Trends"
            subtitle="Daily partner coupon usage and revenue"
            data={chartData}
            dataKeys={[
              { key: 'redemptions', name: 'Redemptions', color: '#10b981' },
              { key: 'revenue', name: 'Revenue', color: '#3b82f6' }
            ]}
            height={300}
            loading={loading}
          />
        </div>

        {/* Top Vendors Distribution */}
        <div>
          <PieChartCard
            title="Top Vendor Performance"
            subtitle="Redemptions by top 5 vendors"
            data={vendorData}
            height={300}
            loading={loading}
            showLegend={false}
            emptyMessage="No vendor data available"
          />
        </div>
      </div>

      {/* Top Performing Coupons */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-800">Top Performing Partner Coupons</h3>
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
              <p>No partner coupons found</p>
              <p className="text-sm text-gray-400 mt-1">Create partner coupons to see performance data</p>
            </div>
          ) : (
            analyticsData.topCoupons.slice(0, 10).map((coupon, index) => (
              <div key={coupon.code} className="flex items-center justify-between p-4 border-b border-gray-50 hover:bg-gray-50 last:border-0 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-green-600 font-bold text-lg">#{index + 1}</span>
                  </div>
                  <div>
                    <p className="font-mono font-bold text-gray-900">{coupon.code}</p>
                    <p className="text-sm text-gray-500">Partner Coupon</p>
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

      {/* Vendor Performance Leaderboard */}
      {analyticsData?.vendors?.length && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-800">Vendor Performance Leaderboard</h3>
            <p className="text-sm text-gray-500 mt-1">Top performing vendors by coupon redemptions</p>
          </div>
          
          <div className="p-0">
            {analyticsData.vendors.slice(0, 10).map((vendor, index) => (
              <div key={vendor.vendorId} className="flex items-center justify-between p-4 border-b border-gray-50 hover:bg-gray-50 last:border-0 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-blue-500 rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold text-lg">#{index + 1}</span>
                    </div>
                    {index < 3 && (
                      <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                        <Award className="w-3 h-3 text-yellow-800" fill="currentColor" />
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-900">{vendor.vendorName}</p>
                      <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
                        Partner
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                      <MapPin size={12} />
                      <span>Vendor ID: {vendor.vendorId}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">{vendor.redemptions} redemptions</p>
                  <p className="text-sm text-green-600">{formatCurrency(vendor.revenue)} revenue</p>
                  <p className="text-xs text-orange-600">{formatCurrency(vendor.savings)} savings</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PartnerAnalytics;