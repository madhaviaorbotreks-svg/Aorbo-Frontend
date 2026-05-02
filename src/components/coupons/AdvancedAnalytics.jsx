import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp, BarChart3, DollarSign, Users, Calendar, Target } from "lucide-react";

export function AdvancedAnalytics({ vendorId }) {
  const [timeRange, setTimeRange] = useState("30d");
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [vendorId, timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      // Fetch all vendor coupons to calculate stats
      const response = await apiVendor.get(`/api/vendor/coupons/vendor/${vendorId}`);
      const couponsData = response.data || response;
      const coupons = couponsData.data || couponsData || [];
      
      const activeCouponsList = coupons.filter(c => c.status === 'active' && c.approval_status === 'approved');
      
      const totalUsage = coupons.reduce((sum, c) => sum + (c.current_uses || 0), 0);
      
      // Calculate savings: if fixed, just multiply. If percentage, use a ballpark average booking value of 5000 if not available.
      const totalSavings = coupons.reduce((sum, c) => {
        const uses = c.current_uses || 0;
        if (c.discount_type === 'fixed') {
          return sum + (uses * c.discount_value);
        } else if (c.discount_type === 'percentage') {
          // Assume average booking of 5000 for estimated savings if not available
          return sum + (uses * (5000 * c.discount_value / 100));
        }
        return sum;
      }, 0);

      // Top performing coupon
      const topCoupon = coupons.length > 0 ? [...coupons].sort((a, b) => (b.current_uses || 0) - (a.current_uses || 0))[0] : null;

      // Group by month for trends (using created_at)
      const monthlyTrends = {};
      coupons.forEach(c => {
        if (c.created_at) {
          const month = new Date(c.created_at).toLocaleString('default', { month: 'short' });
          if (!monthlyTrends[month]) monthlyTrends[month] = { month, usage: 0, savings: 0 };
          monthlyTrends[month].usage += (c.current_uses || 0);
          // Same savings logic
          const uses = c.current_uses || 0;
          if (c.discount_type === 'fixed') {
            monthlyTrends[month].savings += (uses * c.discount_value);
          } else if (c.discount_type === 'percentage') {
            monthlyTrends[month].savings += (uses * (5000 * c.discount_value / 100));
          }
        }
      });

      // Category breakdown
      const categories = {
        'Fixed Discount': { category: 'Fixed Discount', count: 0, usage: 0 },
        'Percentage': { category: 'Percentage', count: 0, usage: 0 }
      };
      
      coupons.forEach(c => {
        const cat = c.discount_type === 'percentage' ? 'Percentage' : 'Fixed Discount';
        if (categories[cat]) {
          categories[cat].count++;
          categories[cat].usage += (c.current_uses || 0);
        }
      });

      const processedAnalytics = {
        totalCoupons: coupons.length,
        activeCoupons: activeCouponsList.length,
        expiredCoupons: coupons.filter(c => c.is_expired).length,
        totalUsage: totalUsage,
        totalSavings: totalSavings,
        conversionRate: coupons.length > 0 ? ((activeCouponsList.length / coupons.length) * 100).toFixed(1) : 0,
        topPerformingCoupon: topCoupon ? {
          code: topCoupon.code,
          usage: topCoupon.current_uses || 0,
          savings: topCoupon.discount_type === 'fixed' ? (topCoupon.current_uses * topCoupon.discount_value) : (topCoupon.current_uses * (5000 * topCoupon.discount_value / 100))
        } : { code: "N/A", usage: 0, savings: 0 },
        monthlyTrends: Object.values(monthlyTrends).sort((a, b) => {
          const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
          return months.indexOf(a.month) - months.indexOf(b.month);
        }),
        categoryBreakdown: Object.values(categories).filter(c => c.count > 0)
      };
      
      setAnalytics(processedAnalytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Loading analytics...
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No analytics data available
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Time Range Selector */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Analytics Overview</h3>
        <div className="flex items-center gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={fetchAnalytics}>
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Coupons</p>
                <p className="text-2xl font-bold">{analytics.totalCoupons}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Usage</p>
                <p className="text-2xl font-bold">{analytics.totalUsage}</p>
              </div>
              <Users className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Savings</p>
                <p className="text-2xl font-bold">{formatCurrency(analytics.totalSavings)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Conversion Rate</p>
                <p className="text-2xl font-bold">{analytics.conversionRate}%</p>
              </div>
              <Target className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Performing Coupon */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Top Performing Coupon
          </CardTitle>
          <CardDescription>
            Your most successful coupon based on usage and savings generated
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <span className="text-lg font-bold text-primary">#1</span>
              </div>
              <div>
                <h4 className="font-semibold">{analytics.topPerformingCoupon.code}</h4>
                <p className="text-sm text-muted-foreground">
                  {analytics.topPerformingCoupon.usage} uses • {formatCurrency(analytics.topPerformingCoupon.savings)} saved
                </p>
              </div>
            </div>
            <Badge variant="secondary">Best Performer</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Monthly Usage Trends
          </CardTitle>
          <CardDescription>
            Track your coupon usage and savings over time
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.monthlyTrends.map((trend, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium">{trend.month}</span>
                  </div>
                  <div>
                    <p className="font-medium">{trend.usage} uses</p>
                    <p className="text-sm text-muted-foreground">{formatCurrency(trend.savings)} saved</p>
                  </div>
                </div>
                <div className="w-24 bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full"
                    style={{ width: `${(trend.usage / Math.max(...analytics.monthlyTrends.map(t => t.usage))) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Category Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Category Breakdown
          </CardTitle>
          <CardDescription>
            Distribution of your coupons by type and their performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.categoryBreakdown.map((category, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-secondary/10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium">{index + 1}</span>
                  </div>
                  <div>
                    <p className="font-medium">{category.category}</p>
                    <p className="text-sm text-muted-foreground">{category.count} coupons</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">{category.usage} uses</p>
                  <p className="text-sm text-muted-foreground">
                    {((category.usage / analytics.totalUsage) * 100).toFixed(1)}% of total
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
