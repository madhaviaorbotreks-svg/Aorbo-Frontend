import React, { useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, AlertCircle } from "lucide-react";
import { apiVendor } from "@/lib/api";

export function RequestChangesModal({ open, onOpenChange, coupon, onSuccess }) {
  const [requestedChanges, setRequestedChanges] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!requestedChanges.trim()) {
      toast({
        title: "Error",
        description: "Please describe what changes you need",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await apiVendor.post(`/api/vendor/coupons/${coupon.id}/request-changes`, {
        requested_changes: requestedChanges,
        reason: reason || "No reason provided",
      });

      toast({
        title: "Success",
        description: "Change request submitted successfully. Admin will review your request.",
      });

      setRequestedChanges("");
      setReason("");
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (error) {
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to submit change request",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDiscountValue = (type, value) => {
    const numericValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numericValue) || numericValue === null || numericValue === undefined) {
      return type === "percentage" ? "0%" : "₹0.00";
    }
    if (type === "percentage") {
      return `${numericValue}%`;
    }
    return `₹${numericValue.toFixed(2)}`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Request Coupon Changes
          </DialogTitle>
          <DialogDescription>
            Describe the changes you need for this coupon. Admin will review and apply the changes if approved.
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
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Title:</span>
                <div className="font-medium">{coupon.title || coupon.code}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Code:</span>
                <div className="font-mono font-medium">{coupon.code}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Discount:</span>
                <div className="font-medium">
                  {formatDiscountValue(coupon.discount_type, coupon.discount_value)}
                </div>
              </div>
              <div>
                <span className="text-muted-foreground">Type:</span>
                <div className="font-medium capitalize">{coupon.discount_type}</div>
              </div>
            </div>
          </div>

          {/* Info Alert */}
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-700">
                <p className="font-medium mb-1">Note:</p>
                <p>
                  Vendors cannot directly edit coupon details. Your change request will be reviewed by the admin,
                  who can approve and apply the changes.
                </p>
              </div>
            </div>
          </div>

          {/* Request Form */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="requested-changes">
                What changes do you need? <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="requested-changes"
                placeholder="Example: Please change the discount from 20% to 25% and extend the validity until December 31st"
                value={requestedChanges}
                onChange={(e) => setRequestedChanges(e.target.value)}
                rows={4}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                Be specific about what you want to change (discount value, dates, terms, etc.)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Reason for change (optional)</Label>
              <Textarea
                id="reason"
                placeholder="Example: Customer feedback suggests higher discount needed to compete with market rates"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                Explain why this change is needed (helps admin make a decision)
              </p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading || !requestedChanges.trim()}>
            {loading ? "Submitting..." : "Submit Request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
