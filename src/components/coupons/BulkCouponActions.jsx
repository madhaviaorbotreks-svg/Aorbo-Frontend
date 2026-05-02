import React, { useState, useEffect } from "react";
import apiVendor from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Zap, CheckSquare, Square, AlertTriangle } from "lucide-react";

export function BulkCouponActions({ vendorId, onUpdate }) {
  const [selectedCoupons, setSelectedCoupons] = useState([]);
  const [selectedAction, setSelectedAction] = useState("");
  const [selectedTrek, setSelectedTrek] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const [coupons, setCoupons] = useState([]);
  const [treks, setTreks] = useState([]);

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch all vendor coupons
        const couponsRes = await apiVendor.get(`/api/vendor/coupons/vendor/${vendorId}`);
        const couponsData = couponsRes.data || couponsRes;
        setCoupons(couponsData.data || couponsData || []);

        // Fetch all vendor treks for assignment
        const treksRes = await apiVendor.get('/api/vendor/treks');
        const treksData = treksRes.data || treksRes;
        setTreks(treksData.data || treksData || []);
      } catch (error) {
        console.error("Error fetching bulk action data:", error);
        toast({
          title: "Error",
          description: "Failed to fetch vendor data",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [vendorId]);

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedCoupons(coupons.map(coupon => coupon.id));
    } else {
      setSelectedCoupons([]);
    }
  };

  const handleSelectCoupon = (couponId, checked) => {
    if (checked) {
      setSelectedCoupons([...selectedCoupons, couponId]);
    } else {
      setSelectedCoupons(selectedCoupons.filter(id => id !== couponId));
    }
  };

  const handleBulkAction = async () => {
    if (selectedCoupons.length === 0) {
      toast({
        title: "No Selection",
        description: "Please select at least one coupon",
        variant: "destructive",
      });
      return;
    }

    if (!selectedAction) {
      toast({
        title: "No Action",
        description: "Please select an action to perform",
        variant: "destructive",
      });
      return;
    }

    if (selectedAction === "assign" && !selectedTrek) {
      toast({
        title: "No Trek Selected",
        description: "Please select a trek for assignment",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Execute actions sequentially for each selected coupon
      const promises = selectedCoupons.map(id => {
        if (selectedAction === "assign") {
          return apiVendor.post(`/api/vendor/coupons/${id}/assign`, { trekId: selectedTrek });
        } else if (selectedAction === "unassign") {
          return apiVendor.post(`/api/vendor/coupons/${id}/unassign`);
        } else if (selectedAction === "activate") {
          // Status toggle logic based on updateCoupon in backend
          return apiVendor.put(`/api/vendor/coupons/${id}`, { status: 'active' });
        } else if (selectedAction === "deactivate") {
          return apiVendor.put(`/api/vendor/coupons/${id}`, { status: 'inactive' });
        }
        return Promise.resolve();
      });

      await Promise.all(promises);

      toast({
        title: "Bulk Action Completed",
        description: `Successfully performed ${selectedAction} on ${selectedCoupons.length} coupons`,
      });

      setSelectedCoupons([]);
      setSelectedAction("");
      setSelectedTrek("");
      onUpdate?.();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to perform bulk action",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "available":
        return <Badge variant="secondary">Available</Badge>;
      case "assigned":
        return <Badge variant="default">Assigned</Badge>;
      case "expired":
        return <Badge variant="outline">Expired</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDiscountValue = (type, value) => {
    if (type === "percentage") {
      return `${value}%`;
    }
    return `$${value.toFixed(2)}`;
  };

  return (
    <div className="space-y-6">
      {/* Selection Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="select-all"
              checked={selectedCoupons.length === coupons.length && coupons.length > 0}
              onCheckedChange={handleSelectAll}
            />
            <label htmlFor="select-all" className="text-sm font-medium">
              Select All ({coupons.length})
            </label>
          </div>
          <Badge variant="outline">
            {selectedCoupons.length} selected
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedAction} onValueChange={setSelectedAction}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Select action" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="assign">Assign to Trek</SelectItem>
              <SelectItem value="unassign">Unassign All</SelectItem>
              <SelectItem value="activate">Activate</SelectItem>
              <SelectItem value="deactivate">Deactivate</SelectItem>
            </SelectContent>
          </Select>
          {selectedAction === "assign" && (
            <Select value={selectedTrek} onValueChange={setSelectedTrek}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select trek" />
              </SelectTrigger>
              <SelectContent>
                {treks.map((trek) => (
                  <SelectItem key={trek.id} value={trek.id.toString()}>
                    {trek.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button
            onClick={handleBulkAction}
            disabled={selectedCoupons.length === 0 || !selectedAction || loading}
            className="gap-2"
          >
            <Zap className="h-4 w-4" />
            {loading ? "Processing..." : "Execute Action"}
          </Button>
        </div>
      </div>

      {/* Warning for bulk actions */}
      {selectedCoupons.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <h4 className="font-medium text-amber-800">Bulk Action Warning</h4>
          </div>
          <p className="text-sm text-amber-700">
            You are about to perform a bulk action on {selectedCoupons.length} coupons. This action cannot be undone.
            Please review your selection carefully.
          </p>
        </div>
      )}

      {/* Coupons List */}
      <div className="space-y-2">
        {coupons.map((coupon) => (
          <Card key={coupon.id} className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Checkbox
                  id={`coupon-${coupon.id}`}
                  checked={selectedCoupons.includes(coupon.id)}
                  onCheckedChange={(checked) => handleSelectCoupon(coupon.id, checked)}
                />
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-medium">{coupon.coupon_code}</span>
                    {getStatusBadge(coupon.status)}
                    <span className="text-sm text-muted-foreground">
                      {formatDiscountValue(coupon.discount_type, coupon.discount_value)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {selectedCoupons.includes(coupon.id) ? (
                  <CheckSquare className="h-4 w-4 text-primary" />
                ) : (
                  <Square className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Action Summary */}
      {selectedCoupons.length > 0 && selectedAction && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-4 w-4 text-primary" />
              <h4 className="font-medium">Action Summary</h4>
            </div>
            <div className="text-sm text-muted-foreground">
              <p>
                <span className="font-medium">Action:</span> {selectedAction}
              </p>
              <p>
                <span className="font-medium">Selected Coupons:</span> {selectedCoupons.length}
              </p>
              {selectedAction === "assign" && selectedTrek && (
                <p>
                  <span className="font-medium">Target Trek:</span> {treks.find(t => t.id.toString() === selectedTrek)?.name}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
