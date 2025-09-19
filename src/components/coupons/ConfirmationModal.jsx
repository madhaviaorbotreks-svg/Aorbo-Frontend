import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Lock, AlertTriangle, Calendar, MapPin, Trash2 } from "lucide-react";

export function ConfirmationModal({
  open,
  onOpenChange,
  action,
  coupon,
  trek,
  onConfirm,
  loading = false,
}) {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatDiscountValue = (type, value) => {
    // Convert value to number if it's a string
    const numericValue = typeof value === 'string' ? parseFloat(value) : value;
    
    // Check if the value is a valid number
    if (isNaN(numericValue) || numericValue === null || numericValue === undefined) {
      return type === "percentage" ? "0% off" : "$0.00 off";
    }
    
    if (type === "percentage") {
      return `${numericValue}% off`;
    }
    return `$${numericValue.toFixed(2)} off`;
  };

  const getActionDetails = () => {
    switch (action) {
      case "assign":
        return {
          title: "Confirm Coupon Assignment",
          description: "Are you sure you want to assign this coupon to the selected trek?",
          confirmText: "Assign Coupon",
          icon: <Lock className="h-5 w-5 text-primary" />,
          variant: "default",
        };
      case "reassign":
        return {
          title: "Confirm Coupon Reassignment",
          description: "This will move the coupon from its current trek to the selected trek.",
          confirmText: "Reassign Coupon",
          icon: <Lock className="h-5 w-5 text-amber-600" />,
          variant: "default",
        };
      case "unassign":
        return {
          title: "Confirm Coupon Unassignment",
          description: "This will remove the coupon from its current trek and make it available for reassignment.",
          confirmText: "Unassign Coupon",
          icon: <AlertTriangle className="h-5 w-5 text-destructive" />,
          variant: "destructive",
        };
      case "delete":
        return {
          title: "Confirm Coupon Deletion",
          description: "This will permanently delete the coupon. This action cannot be undone.",
          confirmText: "Delete Coupon",
          icon: <Trash2 className="h-5 w-5 text-destructive" />,
          variant: "destructive",
        };
      default:
        return {
          title: "Confirm Action",
          description: "Are you sure you want to proceed?",
          confirmText: "Confirm",
          icon: <AlertTriangle className="h-5 w-5 text-destructive" />,
          variant: "destructive",
        };
    }
  };

  const actionDetails = getActionDetails();

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-[500px]">
        <AlertDialogHeader>
          <div className="flex items-center gap-3">
            {actionDetails.icon}
            <AlertDialogTitle>{actionDetails.title}</AlertDialogTitle>
          </div>
          <AlertDialogDescription>{actionDetails.description}</AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4">
          {/* Coupon Details */}
          <div className="bg-muted/50 p-4 rounded-lg border">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-sm">Coupon Details</h4>
              {coupon.coupon_category === "premium" && (
                <Badge variant="secondary" className="text-xs">
                  Premium
                </Badge>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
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

          {/* Trek Details (for assign/reassign) */}
          {trek && (action === "assign" || action === "reassign") && (
            <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="h-4 w-4 text-primary" />
                <h4 className="font-medium text-sm">
                  {action === "reassign" ? "New Trek Assignment" : "Trek Assignment"}
                </h4>
              </div>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Trek Name:</span>
                  <div className="font-medium">{trek.name}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-muted-foreground">Departure Date:</span>
                    <div className="flex items-center gap-1 mt-1">
                      <Calendar className="h-3 w-3 text-muted-foreground" />
                      <span>{formatDate(trek.departure_date)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={trek.status === "active" ? "secondary" : "outline"}>{trek.status}</Badge>
                    {trek.bookings_started && (
                      <Badge variant="outline" className="text-xs">
                        Bookings Started
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Current Assignment (for reassign/unassign) */}
          {(action === "reassign" || action === "unassign") && coupon.assigned_trek_name && (
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <h4 className="font-medium text-sm text-amber-800">Current Assignment</h4>
              </div>
              <div className="text-sm text-amber-700">
                <div>
                  <span className="font-medium">Trek:</span> {coupon.assigned_trek_name}
                </div>
                <div className="mt-1">
                  <span className="font-medium">Trek ID:</span> {coupon.assigned_trek_id}
                </div>
              </div>
            </div>
          )}

          {/* Warning for unassign */}
          {action === "unassign" && (
            <div className="bg-destructive/10 border border-destructive/20 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                <h4 className="font-medium text-sm text-destructive">Important Notice</h4>
              </div>
              <p className="text-sm text-destructive/80">
                Once unassigned, this coupon will become available for assignment to any trek. This action cannot be
                undone automatically.
              </p>
            </div>
          )}

          {/* Warning for delete */}
          {action === "delete" && (
            <div className="bg-destructive/10 border border-destructive/20 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Trash2 className="h-4 w-4 text-destructive" />
                <h4 className="font-medium text-sm text-destructive">Permanent Deletion</h4>
              </div>
              <p className="text-sm text-destructive/80">
                This will permanently delete the coupon and all its data. This action cannot be undone. 
                Only pending coupons can be deleted.
              </p>
            </div>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={loading}
            className={
              actionDetails.variant === "destructive"
                ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                : ""
            }
          >
            {loading ? "Processing..." : actionDetails.confirmText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
