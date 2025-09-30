import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ConfirmationModal } from "./ConfirmationModal";
import { Calendar, MapPin, AlertTriangle, Users, Lock } from "lucide-react";

export function AssignCouponModal({
  open,
  onOpenChange,
  coupon,
  vendorId,
  vendorType,
  onSuccess,
}) {
  const [treks, setTreks] = useState([]);
  const [selectedTrekId, setSelectedTrekId] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingTreks, setFetchingTreks] = useState(false);
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [assignedCouponsCount, setAssignedCouponsCount] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      fetchTreks();
      fetchAssignedCouponsCount();
      setSelectedTrekId("");
    }
  }, [open, vendorId]);

  const fetchTreks = async () => {
    try {
      setFetchingTreks(true);
      // Mock data for now - replace with actual API call
      const mockTreks = [
        {
          id: 1,
          vendor_id: vendorId,
          name: "Himalayan Base Camp Trek",
          departure_date: "2025-06-15",
          status: "active",
          bookings_started: true,
          created_at: "2025-01-01T00:00:00Z",
          updated_at: "2025-01-01T00:00:00Z",
        },
        {
          id: 2,
          vendor_id: vendorId,
          name: "Annapurna Circuit Trek",
          departure_date: "2025-07-20",
          status: "active",
          bookings_started: false,
          created_at: "2025-01-01T00:00:00Z",
          updated_at: "2025-01-01T00:00:00Z",
        },
        {
          id: 3,
          vendor_id: vendorId,
          name: "Everest Base Camp Trek",
          departure_date: "2025-08-10",
          status: "active",
          bookings_started: true,
          created_at: "2025-01-01T00:00:00Z",
          updated_at: "2025-01-01T00:00:00Z",
        },
      ];
      setTreks(mockTreks);
    } catch (error) {
      console.error("Error fetching treks:", error);
      toast({
        title: "Error",
        description: "Failed to fetch treks",
        variant: "destructive",
      });
    } finally {
      setFetchingTreks(false);
    }
  };

  const fetchAssignedCouponsCount = async () => {
    try {
      // Mock data - replace with actual API call
      setAssignedCouponsCount(1);
    } catch (error) {
      console.error("Error fetching assigned coupons count:", error);
    }
  };

  const handleAssignClick = () => {
    if (!selectedTrekId) {
      toast({
        title: "Error",
        description: "Please select a trek",
        variant: "destructive",
      });
      return;
    }

    // Check vendor restrictions before showing confirmation
    if (vendorType === "normal" && assignedCouponsCount >= 1 && coupon.status === "available") {
      toast({
        title: "Assignment Limit Reached",
        description: "Normal vendors can only assign 1 coupon at a time. Please unassign an existing coupon first.",
        variant: "destructive",
      });
      return;
    }

    setConfirmationOpen(true);
  };

  const handleConfirmAssign = async () => {
    setLoading(true);

    try {
      // Mock API call - replace with actual implementation
      // const response = await fetch("/api/coupons/assign", {
      //   method: "POST",
      //   headers: {
      //     "Content-Type": "application/json",
      //   },
      //   body: JSON.stringify({
      //     coupon_id: coupon.id,
      //     trek_id: Number.parseInt(selectedTrekId),
      //     vendor_id: vendorId,
      //   }),
      // });

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast({
        title: "Success",
        description: `Coupon ${coupon.title || coupon.coupon_code} ${coupon.status === "assigned" ? "reassigned" : "assigned"} successfully`,
      });
      setConfirmationOpen(false);
      onSuccess();
    } catch (error) {
      toast({
        title: "Assignment Failed",
        description: "Failed to assign coupon",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatDiscountValue = (type, value) => {
    if (type === "percentage") {
      return `${value}% off`;
    }
    return `$${value.toFixed(2)} off`;
  };

  const getAvailableTreks = () => {
    return treks.filter((trek) => {
      // Don't show treks that already have coupons assigned (unless it's the current coupon being reassigned)
      if (trek.assigned_coupon_id && trek.assigned_coupon_id !== coupon.id) {
        return false;
      }
      return true;
    });
  };

  const selectedTrek = treks.find((trek) => trek.id.toString() === selectedTrekId);
  const availableTreks = getAvailableTreks();

  // Check if we can assign more coupons based on vendor type
  const canAssignMore = () => {
    if (coupon.status === "assigned") return true; // Reassignment is always allowed
    if (vendorType === "premium") return assignedCouponsCount < 15; // Premium can have up to 15
    return assignedCouponsCount < 1; // Normal can have only 1
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              {coupon.status === "assigned" ? "Reassign Coupon" : "Assign Coupon"}
            </DialogTitle>
            <DialogDescription>
              {coupon.status === "assigned"
                ? "Move this coupon to a different trek. The current assignment will be removed."
                : "Select a trek to assign this coupon to. Once assigned, the coupon will be locked to that trek."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Coupon Details */}
            <div className="bg-muted/50 p-4 rounded-lg border">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">Coupon Details</h4>
                <div className="flex items-center gap-2">
                  {coupon.coupon_category === "premium" && (
                    <Badge variant="secondary" className="text-xs">
                      Premium
                    </Badge>
                  )}
                  {coupon.status === "assigned" && (
                    <Badge variant="default" className="text-xs">
                      Currently Assigned
                    </Badge>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Title:</span>
                  <div className="font-medium">{coupon.title || coupon.coupon_code}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Code:</span>
                  <div className="font-mono font-medium">{coupon.coupon_code}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Discount:</span>
                  <div className="font-medium">{formatDiscountValue(coupon.discount_type, coupon.discount_value)}</div>
                </div>
                <div className="col-span-2">
                  <span className="text-muted-foreground">Valid Period:</span>
                  <div className="flex items-center gap-1 mt-1">
                    <Calendar className="h-3 w-3 text-muted-foreground" />
                    <span className="text-sm">
                      {formatDate(coupon.valid_from)} - {formatDate(coupon.valid_until)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Current Assignment (if reassigning) */}
            {coupon.status === "assigned" && coupon.assigned_trek_name && (
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <h4 className="font-medium text-amber-800">Current Assignment</h4>
                </div>
                <div className="text-sm text-amber-700">
                  <div className="font-medium">{coupon.assigned_trek_name}</div>
                  <div className="text-xs">Trek ID: {coupon.assigned_trek_id}</div>
                </div>
              </div>
            )}

            {/* Vendor Restrictions Info */}
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-4 w-4 text-blue-600" />
                <h4 className="font-medium text-blue-800">Vendor Restrictions</h4>
              </div>
              <div className="text-sm text-blue-700 space-y-1">
                <div>
                  <span className="font-medium">Vendor Type:</span> {vendorType === "premium" ? "Premium" : "Normal"}
                </div>
                <div>
                  <span className="font-medium">Assignment Limit:</span>{" "}
                  {vendorType === "premium" ? "2-3 coupons per trek, up to 15 total" : "1 coupon per trek, 1 total"}
                </div>
                <div>
                  <span className="font-medium">Currently Assigned:</span> {assignedCouponsCount} coupons
                </div>
              </div>
            </div>

            {/* Assignment Limit Warning */}
            {!canAssignMore() && (
              <div className="bg-destructive/10 border border-destructive/20 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  <h4 className="font-medium text-destructive">Assignment Limit Reached</h4>
                </div>
                <p className="text-sm text-destructive/80">
                  You have reached your assignment limit. Please unassign an existing coupon before assigning a new one.
                </p>
              </div>
            )}

            {/* Trek Selection */}
            <div className="space-y-3">
              <Label htmlFor="trek-select">Select Trek</Label>
              {fetchingTreks ? (
                <div className="text-center py-4 text-muted-foreground">Loading treks...</div>
              ) : availableTreks.length === 0 ? (
                <div className="text-center py-4 text-muted-foreground">
                  No available treks found. All active treks already have coupons assigned.
                </div>
              ) : (
                <Select value={selectedTrekId} onValueChange={setSelectedTrekId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a trek to assign coupon to" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableTreks.map((trek) => (
                      <SelectItem key={trek.id} value={trek.id.toString()}>
                        <div className="flex items-center justify-between w-full">
                          <span className="font-medium">{trek.name}</span>
                          <div className="flex items-center gap-2 ml-4">
                            <Calendar className="h-3 w-3" />
                            <span className="text-xs">{formatDate(trek.departure_date)}</span>
                            {trek.bookings_started && (
                              <Badge variant="outline" className="text-xs">
                                Bookings Started
                              </Badge>
                            )}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Selected Trek Details */}
            {selectedTrek && (
              <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <h4 className="font-medium">Selected Trek</h4>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Name:</span>
                    <span className="font-medium">{selectedTrek.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Departure:</span>
                    <span>{formatDate(selectedTrek.departure_date)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Status:</span>
                    <div className="flex items-center gap-2">
                      <Badge variant={selectedTrek.status === "active" ? "secondary" : "outline"}>
                        {selectedTrek.status}
                      </Badge>
                      {selectedTrek.bookings_started && (
                        <Badge variant="outline" className="text-xs">
                          Bookings Started
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleAssignClick}
              disabled={!selectedTrekId || !canAssignMore() || availableTreks.length === 0}
            >
              {coupon.status === "assigned" ? "Reassign Coupon" : "Assign Coupon"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {selectedTrek && (
        <ConfirmationModal
          open={confirmationOpen}
          onOpenChange={setConfirmationOpen}
          action={coupon.status === "assigned" ? "reassign" : "assign"}
          coupon={coupon}
          trek={selectedTrek}
          onConfirm={handleConfirmAssign}
          loading={loading}
        />
      )}
    </>
  );
}
