import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CouponTable } from "./CouponTable";
import { CustomCouponRequest } from "./CustomCouponRequest";
import { PremiumVendorDashboard } from "./PremiumVendorDashboard";
import { AuditLogViewer } from "./AuditLogViewer";
import { SecuritySafeguards } from "./SecuritySafeguards";
import { BarChart3, TrendingUp, Clock, CheckCircle, AlertCircle, Crown } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiVendor } from "@/lib/api";

export function CouponDashboard() {
  const { user, vendorProfile } = useAuth();
  const vendorType = vendorProfile?.vendor_type || 'normal';
  const vendorId = user?.vendorId || user?.id;

  const normalCouponTableRef = useRef();
  const premiumCouponTableRef = useRef();
  const expiredCouponTableRef = useRef();
  const [stats, setStats] = useState({
    available_coupons: 0,
    assigned_coupons: 0,
    expired_coupons: 0,
    pending_coupons: 0,
    total_active_treks: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      // Use /api/vendor/coupons/ (no vendorId needed — uses JWT auth)
      const effectiveVendorId = user?.vendorId || user?.id;
      console.log('[CouponDashboard] user:', user, 'effectiveVendorId:', effectiveVendorId);
      const statsEndpoint = effectiveVendorId && effectiveVendorId !== 'undefined'
        ? `/api/vendor/coupons/vendor/${effectiveVendorId}`
        : `/api/vendor/coupons/`;
      const data = await apiVendor.get(statsEndpoint);
      const coupons = data.data || data;
      
      // Calculate stats from actual coupon data
      const now = new Date();
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      
      // Helper function to check if coupon is expired (valid for entire day)
      const isExpired = (validUntil) => {
        if (!validUntil) return false;
        const validUntilDate = new Date(validUntil);
        validUntilDate.setHours(23, 59, 59, 999); // Set to end of valid_until day
        return validUntilDate < now;
      };
      
      const availableCoupons = coupons.filter(coupon => 
        coupon.approval_status === "approved" && 
        coupon.status === "active" && 
        !isExpired(coupon.valid_until)
      ).length;
      
      const assignedCoupons = coupons.filter(coupon => 
        coupon.approval_status === "approved" && 
        coupon.status === "active"
      ).length;
      
      const expiredCoupons = coupons.filter(coupon => 
        isExpired(coupon.valid_until)
      ).length;
      
      const pendingCoupons = coupons.filter(coupon => 
        coupon.approval_status === "pending"
      ).length;
      
      setStats({
        available_coupons: availableCoupons,
        assigned_coupons: assignedCoupons,
        expired_coupons: expiredCoupons,
        pending_coupons: pendingCoupons,
        total_active_treks: 5, // This would need a separate API call
      });
    } catch (error) {
      console.error("Failed to fetch stats:", error);
      // Fallback to mock data on error
      setStats({
        available_coupons: 0,
        assigned_coupons: 0,
        expired_coupons: 0,
        total_active_treks: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    fetchStats();
    // Trigger refresh for all coupon tables
    normalCouponTableRef.current?.refresh();
    premiumCouponTableRef.current?.refresh();
    expiredCouponTableRef.current?.refresh();
  };

  return (
    <div className="space-y-6">
        {/* Dashboard Counters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-card-foreground">Available Coupons</CardTitle>
              <CheckCircle className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-card-foreground">{loading ? "..." : stats.available_coupons}</div>
              <p className="text-xs text-muted-foreground">Ready to assign</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-card-foreground">Assigned Coupons</CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-card-foreground">{loading ? "..." : stats.assigned_coupons}</div>
              <p className="text-xs text-muted-foreground">Currently active</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-card-foreground">Expired Coupons</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-card-foreground">{loading ? "..." : stats.expired_coupons}</div>
              <p className="text-xs text-muted-foreground">History only</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-card-foreground">Pending Coupons</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-card-foreground">
                {loading ? "..." : stats.pending_coupons}
              </div>
              <p className="text-xs text-muted-foreground">Awaiting approval</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="coupons" className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-4">
            <TabsTrigger value="coupons">Coupon Management</TabsTrigger>
            <TabsTrigger value="premium" disabled={vendorType !== "premium"}>
              Premium Features
            </TabsTrigger>
            <TabsTrigger value="audit">Audit Log</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>

          <TabsContent value="coupons" className="space-y-6">
            {/* Coupon Management Tabs */}
            <Tabs defaultValue="normal" className="space-y-6">
              <div className="flex items-center justify-between">
                <TabsList className="grid w-full max-w-md grid-cols-3">
                  <TabsTrigger value="normal">Normal Coupons</TabsTrigger>
                  <TabsTrigger value="premium" disabled={vendorType !== "premium"}>
                    Premium Coupons
                  </TabsTrigger>
                  <TabsTrigger value="expired">Expired</TabsTrigger>
                </TabsList>
                <div className="flex gap-2">
                  <Button onClick={refreshData} variant="outline" size="sm">
                    Refresh Data
                  </Button>
                  {vendorType === "premium" && (
                    <CustomCouponRequest vendorId={vendorId} onSuccess={refreshData} />
                  )}
                </div>
              </div>

              <TabsContent value="normal" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Normal Coupons</CardTitle>
                    <CardDescription>
                      Standard coupons (3-5 per vendor, seasonal).{" "}
                      {vendorType === "normal" && "Maximum 1 coupon per trek."}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <CouponTable
                      ref={normalCouponTableRef}
                      vendorId={vendorId}
                      vendorType={vendorType}
                      category="normal"
                      onDataChange={refreshData}
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="premium" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Premium Coupons</CardTitle>
                    <CardDescription>
                      Exclusive coupons for premium vendors (10-15 coupons). Maximum 2-3 coupons per trek.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <CouponTable
                      ref={premiumCouponTableRef}
                      vendorId={vendorId}
                      vendorType={vendorType}
                      category="premium"
                      onDataChange={refreshData}
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="expired" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Expired Coupons</CardTitle>
                    <CardDescription>
                      Historical coupon data (read-only). These coupons are excluded from active totals.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <CouponTable
                      ref={expiredCouponTableRef}
                      vendorId={vendorId}
                      vendorType={vendorType}
                      category="all"
                      status="expired"
                      readonly={true}
                      onDataChange={refreshData}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </TabsContent>

          <TabsContent value="premium" className="space-y-6">
            <PremiumVendorDashboard vendorId={vendorId} onRefreshData={refreshData} />
          </TabsContent>

          <TabsContent value="audit" className="space-y-6">
            <AuditLogViewer vendorId={vendorId} />
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
            <SecuritySafeguards vendorId={vendorId} vendorType={vendorType} />
          </TabsContent>
        </Tabs>
    </div>
  );
}
