import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CustomCouponRequestList } from "./CustomCouponRequestList";
import { BulkCouponActions } from "./BulkCouponActions";
import { AdvancedAnalytics } from "./AdvancedAnalytics";
import { Crown, TrendingUp, Zap, FileText, BarChart3, Clock } from "lucide-react";

export function PremiumVendorDashboard({ vendorId, onRefreshData }) {
  const [customRequests, setCustomRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomRequests();
  }, [vendorId]);

  const fetchCustomRequests = async () => {
    try {
      setLoading(true);
      // Fetch all vendor coupons and filter for pending/rejected ones (requests)
      const response = await apiVendor.get(`/api/vendor/coupons/vendor/${vendorId}`);
      const coupons = response.data || response;
      const allCoupons = coupons.data || coupons || [];
      
      // Map coupons to the format expected by CustomCouponRequestList
      // Custom requests are essentially coupons in pending or rejected state
      const requests = allCoupons
        .filter(c => c.approval_status === 'pending' || c.approval_status === 'rejected')
        .map(c => ({
          id: c.id,
          vendor_id: c.vendor_id,
          discount_type: c.discount_type,
          discount_value: c.discount_value,
          valid_from: c.valid_from,
          valid_until: c.valid_until,
          reason: c.description || "Custom request",
          status: c.approval_status === 'pending' ? 'submitted' : (c.approval_status === 'approved' ? 'processed' : 'rejected'),
          created_at: c.created_at,
        }));
        
      setCustomRequests(requests);
    } catch (error) {
      console.error("Error fetching custom requests:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestUpdate = () => {
    fetchCustomRequests();
    onRefreshData();
  };

  const pendingRequests = customRequests.filter((req) => req.status === "submitted").length;
  const processedRequests = customRequests.filter((req) => req.status === "processed").length;

  return (
    <div className="space-y-6">
      {/* Premium Features Header */}
      <Card className="bg-gradient-to-r from-secondary/10 to-accent/10 border-secondary/20">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Crown className="h-6 w-6 text-secondary" />
            <div>
              <CardTitle className="text-lg">Premium Vendor Features</CardTitle>
              <CardDescription>Exclusive tools and capabilities for premium vendors</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3 bg-background/50 rounded-lg">
              <Zap className="h-5 w-5 text-accent" />
              <div>
                <div className="font-medium">Multiple Assignments</div>
                <div className="text-sm text-muted-foreground">2-3 coupons per trek</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-background/50 rounded-lg">
              <FileText className="h-5 w-5 text-primary" />
              <div>
                <div className="font-medium">Custom Coupons</div>
                <div className="text-sm text-muted-foreground">Request special discounts</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-background/50 rounded-lg">
              <BarChart3 className="h-5 w-5 text-secondary" />
              <div>
                <div className="font-medium">Advanced Analytics</div>
                <div className="text-sm text-muted-foreground">Detailed performance insights</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Premium Features Tabs */}
      <Tabs defaultValue="requests" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="requests" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Custom Requests
            {pendingRequests > 0 && (
              <Badge variant="secondary" className="ml-1 text-xs">
                {pendingRequests}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="bulk" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Bulk Actions
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="requests" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Custom Coupon Requests
              </CardTitle>
              <CardDescription>
                Request custom coupons with specific discount values and validity periods. Our team will review and
                process your requests.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <Card className="bg-muted/50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-2xl font-bold">{pendingRequests}</div>
                        <div className="text-sm text-muted-foreground">Pending Requests</div>
                      </div>
                      <Clock className="h-8 w-8 text-amber-500" />
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-muted/50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-2xl font-bold">{processedRequests}</div>
                        <div className="text-sm text-muted-foreground">Processed Requests</div>
                      </div>
                      <TrendingUp className="h-8 w-8 text-accent" />
                    </div>
                  </CardContent>
                </Card>
              </div>
              <CustomCouponRequestList
                vendorId={vendorId}
                requests={customRequests}
                loading={loading}
                onUpdate={handleRequestUpdate}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bulk" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Bulk Coupon Actions
              </CardTitle>
              <CardDescription>
                Perform actions on multiple coupons at once. Assign multiple coupons to treks or manage assignments in
                bulk.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BulkCouponActions vendorId={vendorId} onUpdate={onRefreshData} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Advanced Analytics
              </CardTitle>
              <CardDescription>
                Detailed insights into your coupon performance, usage patterns, and revenue impact.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AdvancedAnalytics vendorId={vendorId} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
