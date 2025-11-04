import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { 
  Calendar, 
  Percent, 
  DollarSign, 
  Users, 
  Zap, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  FileText,
  Tag
} from "lucide-react";

export function ViewCouponModal({ open, onOpenChange, coupon }) {
  if (!coupon) return null;

  const formatDate = (dateString) => {
    if (!dateString) return "No date";
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return "Invalid Date";
    }
    
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatDiscountValue = (type, value) => {
    // Convert value to number if it's a string
    const numericValue = typeof value === 'string' ? parseFloat(value) : value;
    
    // Check if the value is a valid number
    if (isNaN(numericValue) || numericValue === null || numericValue === undefined) {
      return type === "percentage" ? "0%" : "₹0.00";
    }
    
    if (type === "percentage") {
      return `${numericValue}%`;
    }
    return `₹${numericValue.toFixed(2)}`;
  };

  const getDiscountIcon = (type) => {
    switch (type) {
      case "percentage":
        return <Percent className="h-4 w-4" />;
      case "fixed":
        return <DollarSign className="h-4 w-4" />;
      case "group":
        return <Users className="h-4 w-4" />;
      case "conditional":
        return <Zap className="h-4 w-4" />;
      default:
        return <DollarSign className="h-4 w-4" />;
    }
  };

  const getStatusBadge = (coupon) => {
    // Check if coupon is expired (valid for entire day)
    const isExpired = (() => {
      if (!coupon.valid_until) return false;
      const validUntil = new Date(coupon.valid_until);
      const now = new Date();
      // Set valid_until to end of day (23:59:59.999) so coupon is valid for entire day
      validUntil.setHours(23, 59, 59, 999);
      return validUntil < now;
    })();
    
    if (isExpired) {
      return (
        <Badge variant="outline" className="bg-muted text-muted-foreground">
          <Clock className="h-3 w-3 mr-1" />
          Expired
        </Badge>
      );
    }

    if (coupon.status === "active") {
      return (
        <Badge className="bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800">
          <CheckCircle className="h-3 w-3 mr-1" />
          Active
        </Badge>
      );
    } else if (coupon.status === "inactive") {
      return (
        <Badge variant="outline" className="bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400 dark:border-gray-800">
          <XCircle className="h-3 w-3 mr-1" />
          Inactive
        </Badge>
      );
    }

    return <Badge variant="outline">{coupon.status || "Unknown"}</Badge>;
  };

  const getApprovalStatusBadge = (approvalStatus) => {
    switch (approvalStatus) {
      case "pending":
        return (
          <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case "approved":
        return (
          <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400 dark:border-gray-800">
            <AlertCircle className="h-3 w-3 mr-1" />
            Unknown
          </Badge>
        );
    }
  };

  const parseTermsAndConditions = (terms) => {
    if (!terms) return [];
    if (typeof terms === 'string') {
      try {
        return JSON.parse(terms);
      } catch (e) {
        return [terms];
      }
    }
    if (Array.isArray(terms)) {
      return terms;
    }
    return [];
  };

  const terms = parseTermsAndConditions(coupon.terms_and_conditions);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Tag className="h-5 w-5" />
            Coupon Details
          </DialogTitle>
          <DialogDescription>
            View detailed information about this coupon
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Tag className="h-4 w-4" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Coupon Code</label>
                  <div className="font-mono text-lg font-bold">{coupon.code}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Title</label>
                  <div className="font-medium">{coupon.title || "No title"}</div>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-muted-foreground">Description</label>
                <div className="text-sm mt-1">{coupon.description || "No description"}</div>
              </div>

              <div className="flex gap-2">
                {getStatusBadge(coupon)}
                {getApprovalStatusBadge(coupon.approval_status)}
                {coupon.coupon_category === "premium" && (
                  <Badge variant="secondary" className="bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800">
                    Premium
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Discount Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                {getDiscountIcon(coupon.discount_type)}
                Discount Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Discount Type</label>
                  <div className="font-medium capitalize">{coupon.discount_type}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Discount Value</label>
                  <div className="font-bold text-lg">
                    {formatDiscountValue(coupon.discount_type, coupon.discount_value)}
                  </div>
                </div>
              </div>

              {(coupon.min_amount || coupon.max_discount_amount) && (
                <div className="grid grid-cols-2 gap-4">
                  {coupon.min_amount && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Minimum Amount</label>
                      <div className="font-medium">₹{coupon.min_amount}</div>
                    </div>
                  )}
                  {coupon.max_discount_amount && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Maximum Discount</label>
                      <div className="font-medium">₹{coupon.max_discount_amount}</div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Validity Period */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Validity Period
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Valid From</label>
                  <div className="font-medium">{formatDate(coupon.valid_from)}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Valid Until</label>
                  <div className="font-medium">{formatDate(coupon.valid_until)}</div>
                </div>
              </div>
              
              {(() => {
                // Check if coupon is expired (valid for entire day)
                if (!coupon.valid_until) return null;
                const validUntil = new Date(coupon.valid_until);
                const now = new Date();
                // Set valid_until to end of day (23:59:59.999) so coupon is valid for entire day
                validUntil.setHours(23, 59, 59, 999);
                const isExpired = validUntil < now;
                
                return isExpired ? (
                  <div className="bg-red-50 border border-red-200 p-3 rounded-lg">
                    <div className="flex items-center gap-2 text-red-800">
                      <AlertCircle className="h-4 w-4" />
                      <span className="font-medium">This coupon has expired</span>
                    </div>
                  </div>
                ) : null;
              })()}
            </CardContent>
          </Card>

          {/* Usage Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-4 w-4" />
                Usage Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Current Uses</label>
                  <div className="font-medium">{coupon.current_uses || 0}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Maximum Uses</label>
                  <div className="font-medium">{coupon.max_uses || "Unlimited"}</div>
                </div>
              </div>

              {coupon.max_uses && (
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ 
                      width: `${Math.min((coupon.current_uses || 0) / coupon.max_uses * 100, 100)}%` 
                    }}
                  ></div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Assignment Information */}
          {coupon.assigned_trek_name && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  Assignment Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Assigned Trek</label>
                  <div className="font-medium">{coupon.assigned_trek_name}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Trek ID</label>
                  <div className="font-mono text-sm">{coupon.assigned_trek_id}</div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Terms and Conditions */}
          {terms.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Terms and Conditions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {terms.map((term, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-muted-foreground text-sm mt-1">•</span>
                      <span className="text-sm">{term}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Admin Notes */}
          {coupon.admin_notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  Admin Notes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
                  <p className="text-sm text-yellow-800">{coupon.admin_notes}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
