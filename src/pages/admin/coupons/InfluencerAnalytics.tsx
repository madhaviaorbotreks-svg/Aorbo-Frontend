import React, { useState, useEffect } from 'react';
import { 
  Star, TrendingUp, Users, DollarSign, Tag, ArrowLeft, RefreshCw, 
  Instagram, Youtube, Twitter, ExternalLink, CreditCard
} from 'lucide-react';
import KPICard from './components/KPICard';
import AreaChartCard from './components/AreaChartCard';
import PieChartCard from './components/PieChartCard';
import FilterBar, { FilterState } from './components/FilterBar';
import { analyticsApi, ScopeAnalytics } from '../../../lib/inventaryServices/analyticsApi';

interface InfluencerAnalyticsProps {
  onBack: () => void;
}

const InfluencerAnalytics: React.FC<InfluencerAnalyticsProps> = ({ onBack }) => {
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

      const data = await analyticsApi.getScopeAnalytics('INFLUENCER', params);
      setAnalyticsData(data);
    } catch (err: any) {
      console.error('Failed to fetch influencer analytics:', err);
      setError(err.message || 'Failed to load influencer analytics');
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

  // Social platform distribution
  const socialPlatformData = analyticsData?.influencers?.reduce((acc, influencer) => {
    influencer.socialPlatforms?.forEach(platform => {
      acc[platform] = (acc[platform] || 0) + influencer.redemptions;
    });
    return acc;
  }, {} as Record<string, number>) || {};

  const platformData = Object.entries(socialPlatformData).map(([platform, count]) => ({
    name: platform,
    value: count,
    color: platform === 'Instagram' ? '#E4405F' : 
           platform === 'YouTube' ? '#FF0000' : 
           platform === 'Twitter' ? '#1DA1F2' : '#8b5cf6'
  }));

  const getSocialIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return <Instagram size={14} />;
      case 'youtube': return <Youtube size={14} />;
      case 'twitter': return <Twitter size={14} />;
      default: return <ExternalLink size={14} />;
    }
  };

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
          <div className="text-red-600 mb-2">Failed to load influencer analytics</div>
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
              <div className="p-2 bg-pink-100 rounded-lg">
                <Star className="w-6 h-6 text-pink-600" />
              </div>
              Influencer Analytics
            </h2>
            <p className="text-gray-500 mt-1">Influencer partnership performance and commissions</p>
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <KPICard
          title="Total Revenue"
          value={formatCurrency(analyticsData?.totalRevenue || 0)}
          subtitle="Influencer-driven revenue"
          icon={DollarSign}
          color="green"
          loading={loading}
        />
        <KPICard
          title="Active Influencers"
          value={analyticsData?.influencers?.length || 0}
          subtitle="Currently active"
          icon={Star}
          color="pink"
          loading={loading}
        />
        <KPICard
          title="Total Redemptions"
          value={(analyticsData?.totalRedemptions || 0).toLocaleString()}
          subtitle="Influencer coupon uses"
          icon={Users}
          color="purple"
          loading={loading}
        />
        <KPICard
          title="Total Commission"
          value={formatCurrency(analyticsData?.totalCommission || 0)}
          subtitle="Earned by influencers"
          icon={CreditCard}
          color="orange"
          loading={loading}
        />
        <KPICard
          title="Pending Payouts"
          value={formatCurrency(analyticsData?.pendingCommission || 0)}
          subtitle="Awaiting payment"
          icon={TrendingUp}
          color="blue"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Redemption Trends */}
        <div className="lg:col-span-2">
          <AreaChartCard
            title="Influencer Performance Trends"
            subtitle="Daily influencer coupon usage and revenue"
            data={chartData}
            dataKeys={[
              { key: 'redemptions', name: 'Redemptions', color: '#ec4899' },
              { key: 'revenue', name: 'Revenue', color: '#10b981' }
            ]}
            height={300}
            loading={loading}
          />
        </div>

        {/* Social Platform Distribution */}
        <div>
          <PieChartCard
            title="Social Platform Reach"
            subtitle="Redemptions by platform"
            data={platformData}
            height={300}
            loading={loading}
            showLegend={false}
            emptyMessage="No social platform data available"
          />
        </div>
      </div>

      {/* Influencer Leaderboard */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-800">Influencer Leaderboard</h3>
          <p className="text-sm text-gray-500 mt-1">Top performing influencers by redemptions and revenue</p>
        </div>
        
        <div className="p-0">
          {loading ? (
            // Loading skeleton
            Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center justify-between p-4 border-b border-gray-50 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                  <div>
                    <div className="w-32 h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="w-24 h-3 bg-gray-100 rounded"></div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="w-20 h-4 bg-gray-200 rounded mb-1"></div>
                  <div className="w-16 h-3 bg-gray-100 rounded"></div>
                </div>
              </div>
            ))
          ) : !analyticsData?.influencers?.length ? (
            <div className="p-8 text-center text-gray-500">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Star className="w-8 h-8 text-gray-400" />
              </div>
              <p>No influencers found</p>
              <p className="text-sm text-gray-400 mt-1">Create influencer coupons to see performance data</p>
            </div>
          ) : (
            analyticsData.influencers.slice(0, 10).map((influencer, index) => (
              <div key={influencer.name} className="flex items-center justify-between p-4 border-b border-gray-50 hover:bg-gray-50 last:border-0 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-lg">#{index + 1}</span>
                    </div>
                    {index < 3 && (
                      <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                        <Star className="w-3 h-3 text-yellow-800" fill="currentColor" />
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-900">{influencer.name}</p>
                      <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">
                        {influencer.couponCode}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      {influencer.socialPlatforms?.map((platform, idx) => (
                        <div key={idx} className="flex items-center gap-1 text-xs text-gray-500">
                          {getSocialIcon(platform)}
                          <span>{platform}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">{influencer.redemptions} uses</p>
                  <p className="text-sm text-green-600">{formatCurrency(influencer.revenue)} revenue</p>
                  <p className="text-xs text-orange-600">
                    {formatCurrency(influencer.commission)} commission
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Commission Summary */}
      {analyticsData?.influencers?.length && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <CreditCard className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-800">Paid Commissions</h3>
            </div>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(analyticsData.paidCommission || 0)}
            </p>
            <p className="text-sm text-gray-500 mt-1">Successfully paid out</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-orange-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-orange-600" />
              </div>
              <h3 className="font-semibold text-gray-800">Pending Commissions</h3>
            </div>
            <p className="text-2xl font-bold text-orange-600">
              {formatCurrency(analyticsData.pendingCommission || 0)}
            </p>
            <p className="text-sm text-gray-500 mt-1">Awaiting payment</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-800">Total Commissions</h3>
            </div>
            <p className="text-2xl font-bold text-blue-600">
              {formatCurrency(analyticsData.totalCommission || 0)}
            </p>
            <p className="text-sm text-gray-500 mt-1">All time earnings</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default InfluencerAnalytics;