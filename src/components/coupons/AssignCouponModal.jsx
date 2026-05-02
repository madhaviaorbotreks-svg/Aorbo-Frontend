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
import { apiVendor } from "@/lib/api";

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
      const response = await apiVendor.get('/api/vendor/treks');
      const data = response.data || response;
      const treksData = data.data || data || [];
      
      // Fetch batches for each trek to show batch information
      const treksWithBatches = await Promise.all(
        treksData.map(async (trek) => {
          try {
            const batchResponse = await apiVendor.get(`/api/vendor/treks/${trek.id}/batches`);
            const batchData = batchResponse.data || batchResponse;
            const batches = batchData.data || batchData || [];
            return { ...trek, batches };
          } catch (error) {
            console.error(`Error fetching batches for trek ${trek.id}:`, error);
            return { ...trek, batches: [] };
          }
        })
      );
      
      setTreks(treksWithBatches);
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
      const response = await apiVendor.get(`/api/vendor/coupons/vendor/${vendorId}`);
      const data = response.data || response;
      const coupons = data.data || data || [];
      const assignedCount = coupons.filter(c => c.assigned_trek_id).length;
      setAssignedCouponsCount(assignedCount);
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
    // For normal vendors: max 1 coupon total (not per trek, but total assigned coupons)
    if (vendorType === "normal" && assignedCouponsCount >= 1 && !coupon.assigned_trek_id) {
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
      // Use the actual API endpoint
      const response = await apiVendor.post(`/api/vendor/coupons/${coupon.id}/assign`, {
        trek_id: Number.parseInt(selectedTrekId)
      });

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
    if (!dateString) return "No date";
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return "No date";
      }
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch (error) {
      return "No date";
    }
  };

  const formatDiscountValue = (type, value) => {
    if (type === "percentage") {
      return `${value}% off`;
    }
    return `$${value.toFixed(2)} off`;
  };

  const getAvailableTreks = () => {
    // For normal vendors: show treks that don't have any coupons assigned by this vendor
    // For premium vendors: show treks that have less than 3 coupons assigned by this vendor
    // Always show the trek if it's the one currently assigned to this coupon (for reassignment)
    
    return treks.filter((trek) => {
      // If this is a reassignment, always show the currently assigned trek
      if (coupon.assigned_trek_id && coupon.assigned_trek_id === trek.id) {
        return true;
      }
      
      // Count how many coupons this vendor has already assigned to this trek
      // This would need to be fetched from the backend, but for now we'll allow all treks
      // The backend will enforce the rules when the assignment is attempted
      return true;
    });
  };

  const selectedTrek = treks.find((trek) => trek.id.toString() === selectedTrekId);
  const availableTreks = getAvailableTreks();

  // Check if we can assign more coupons based on vendor type
  const canAssignMore = () => {
    if (coupon.assigned_trek_id) return true; // Reassignment is always allowed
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
              {coupon.assigned_trek_id ? "Reassign Coupon" : "Assign Coupon"}
            </DialogTitle>
            <DialogDescription>
              {coupon.assigned_trek_id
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
            {coupon.assigned_trek_id && coupon.assigned_trek_name && (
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
                    {availableTreks.map((trek) => {
                      const batchCount = trek.batches?.length || 0;
                      const nextBatch = trek.batches?.[0];
                      
                      return (
                        <SelectItem key={trek.id} value={trek.id.toString()}>
                          <div className="flex flex-col w-full">
                            <div className="flex items-center justify-between">
                              <span className="font-medium">{trek.title || trek.name || `Trek #${trek.id}`}</span>
                              {trek.status && (
                                <Badge variant="outline" className="text-xs ml-2">
                                  {trek.status}
                                </Badge>
                              )}
                            </div>
                            {batchCount > 0 && (
                              <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                <Calendar className="h-3 w-3" />
                                <span>{batchCount} batch{batchCount > 1 ? 'es' : ''} available</span>
                                {nextBatch?.start_date && (
                                  <span>• Next: {formatDate(nextBatch.start_date)}</span>
                                )}
                              </div>
                            )}
                          </div>
                        </SelectItem>
                      );
                    })}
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
                    <span className="font-medium">{selectedTrek.title || selectedTrek.name || `Trek #${selectedTrek.id}`}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Status:</span>
                    <div className="flex items-center gap-2">
                      <Badge variant={selectedTrek.status === "active" ? "secondary" : "outline"}>
                        {selectedTrek.status || "unknown"}
                      </Badge>
                    </div>
                  </div>
                  {selectedTrek.batches && selectedTrek.batches.length > 0 && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Available Batches:</span>
                        <span className="font-medium">{selectedTrek.batches.length}</span>
                      </div>
                      <div className="mt-2 pt-2 border-t">
                        <span className="text-xs text-muted-foreground">Upcoming Dates:</span>
                        <div className="mt-1 space-y-1">
                          {selectedTrek.batches.slice(0, 3).map((batch, index) => (
                            <div key={batch.id || index} className="flex items-center gap-2 text-xs">
                              <Calendar className="h-3 w-3 text-muted-foreground" />
                              <span>{formatDate(batch.start_date)}</span>
                              {batch.available_slots !== undefined && (
                                <span className="text-muted-foreground">
                                  ({batch.available_slots} slots)
                                </span>
                              )}
                            </div>
                          ))}
                          {selectedTrek.batches.length > 3 && (
                            <div className="text-xs text-muted-foreground">
                              +{selectedTrek.batches.length - 3} more batch{selectedTrek.batches.length - 3 > 1 ? 'es' : ''}
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
                <div className="mt-3 pt-3 border-t">
                  <div className="flex items-start gap-2 text-xs text-blue-600">
                    <AlertTriangle className="h-3 w-3 mt-0.5" />
                    <span>This coupon will apply to ALL batches of this trek</span>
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
              {coupon.assigned_trek_id ? "Reassign Coupon" : "Assign Coupon"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {selectedTrek && (
        <ConfirmationModal
          open={confirmationOpen}
          onOpenChange={setConfirmationOpen}
          action={coupon.assigned_trek_id ? "reassign" : "assign"}
          coupon={coupon}
          trek={selectedTrek}
          onConfirm={handleConfirmAssign}
          loading={loading}
        />
      )}
    </>
  );
}
