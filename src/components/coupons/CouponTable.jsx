import React, { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Lock, Calendar, Percent, DollarSign, Users, Zap, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AssignCouponModal } from "./AssignCouponModal";
import { ConfirmationModal } from "./ConfirmationModal";

export function CouponTable({
  vendorId,
  vendorType,
  category,
  status,
  readonly = false,
  onDataChange,
}) {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [unassignLoading, setUnassignLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchCoupons();
  }, [vendorId, category, status]);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      
      // Make actual API call to fetch vendor coupons
      const token = localStorage.getItem("aorboToken");
      console.log("Token being sent:", token ? `${token.substring(0, 20)}...` : "No token found");
      
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || "http://localhost:3001"}/api/vendor/coupons`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Fetched coupons:", data);
      
      let couponsData = data.data || data; // Handle both response formats
      console.log("Coupons data:", couponsData);
      if (couponsData.length > 0) {
        console.log("First coupon sample:", couponsData[0]);
        console.log("First coupon valid_from:", couponsData[0].valid_from, "Type:", typeof couponsData[0].valid_from);
        console.log("First coupon valid_until:", couponsData[0].valid_until, "Type:", typeof couponsData[0].valid_until);
        console.log("First coupon discount_value:", couponsData[0].discount_value, "Type:", typeof couponsData[0].discount_value);
        console.log("First coupon discount_type:", couponsData[0].discount_type, "Type:", typeof couponsData[0].discount_type);
      }
      
      // Filter based on category and status
      let filteredCoupons = couponsData;
      if (category !== "all") {
        filteredCoupons = filteredCoupons.filter(coupon => {
          // Map database status to category
          if (category === "normal") {
            // Show all normal coupons regardless of approval status
            return true;
          } else if (category === "premium") {
            // Show all premium coupons regardless of approval status
            return true;
          } else if (category === "expired") {
            return new Date(coupon.valid_until) < new Date();
          }
          return true;
        });
      }
      
      if (status) {
        filteredCoupons = filteredCoupons.filter(coupon => {
          if (status === "available") {
            return coupon.status === "active" && coupon.approval_status === "approved";
          } else if (status === "assigned") {
            return coupon.status === "active" && coupon.approval_status === "approved";
          } else if (status === "pending") {
            return coupon.approval_status === "pending";
          } else if (status === "rejected") {
            return coupon.approval_status === "rejected";
          }
          return true;
        });
      }

      setCoupons(filteredCoupons);
    } catch (error) {
      console.error("Error fetching coupons:", error);
      toast({
        title: "Error",
        description: "Failed to fetch coupons",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUnassign = async (couponId) => {
    const coupon = coupons.find((c) => c.id === couponId);
    if (coupon) {
      setSelectedCoupon(coupon);
      setConfirmationOpen(true);
    }
  };

  const handleConfirmUnassign = async () => {
    if (!selectedCoupon) return;

    setUnassignLoading(true);
    try {
      // Mock API call - replace with actual implementation
      // const response = await fetch("/api/coupons/unassign", {
      //   method: "POST",
      //   headers: {
      //     "Content-Type": "application/json",
      //   },
      //   body: JSON.stringify({
      //     coupon_id: selectedCoupon.id,
      //     vendor_id: vendorId,
      //   }),
      // });

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast({
        title: "Success",
        description: "Coupon unassigned successfully",
      });
      setConfirmationOpen(false);
      setSelectedCoupon(null);
      fetchCoupons();
      onDataChange?.();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to unassign coupon",
        variant: "destructive",
      });
    } finally {
      setUnassignLoading(false);
    }
  };

  const handleAssign = (coupon) => {
    setSelectedCoupon(coupon);
    setAssignModalOpen(true);
  };

  const handleAssignSuccess = () => {
    setAssignModalOpen(false);
    setSelectedCoupon(null);
    fetchCoupons();
    onDataChange?.();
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
    // Check if coupon is expired
    if (isExpired(coupon.valid_until)) {
      return (
        <Badge variant="outline" className="bg-muted text-muted-foreground">
          Expired
        </Badge>
      );
    }

    // For vendor view, show the basic status
    if (coupon.status === "active") {
      return (
        <Badge
          variant="secondary"
          className="bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
        >
          Active
        </Badge>
      );
    } else if (coupon.status === "inactive") {
      return (
        <Badge variant="outline" className="bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400 dark:border-gray-800">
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
            Pending
          </Badge>
        );
      case "approved":
        return (
          <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800">
            Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800">
            Rejected
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400 dark:border-gray-800">
            Unknown
          </Badge>
        );
    }
  };

  const formatDate = (dateString) => {
    console.log("Formatting date:", dateString, "Type:", typeof dateString);
    if (!dateString) return "No date";
    
    const date = new Date(dateString);
    console.log("Parsed date:", date, "Is valid:", !isNaN(date.getTime()));
    
    if (isNaN(date.getTime())) {
      return "Invalid Date";
    }
    
    return date.toLocaleDateString("en-US", {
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
      return type === "percentage" ? "0%" : "₹0.00";
    }
    
    if (type === "percentage") {
      return `${numericValue}%`;
    }
    return `₹${numericValue.toFixed(2)}`;
  };

  const isExpired = (validTo) => {
    return new Date(validTo) < new Date();
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <div className="text-muted-foreground">Loading coupons...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (coupons.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <div className="text-muted-foreground mb-2">No coupons found</div>
            <div className="text-sm text-muted-foreground">
              {status === "expired"
                ? "No expired coupons in your history"
                : category === "premium" && vendorType !== "premium"
                  ? "Premium coupons are only available for premium vendors"
                  : "No coupons available in this category"}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="rounded-md border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="border-border">
              <TableHead className="text-card-foreground">Coupon Code</TableHead>
              <TableHead className="text-card-foreground">Discount</TableHead>
              <TableHead className="text-card-foreground">Validity Period</TableHead>
              <TableHead className="text-card-foreground">Status</TableHead>
              <TableHead className="text-card-foreground">Approval</TableHead>
              <TableHead className="text-card-foreground">Assignment</TableHead>
              {!readonly && <TableHead className="text-card-foreground">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {coupons.map((coupon) => (
              <TableRow key={coupon.id} className={`border-border ${isExpired(coupon.valid_to) ? "opacity-60" : ""}`}>
                <TableCell className="font-medium text-card-foreground">
                  <div className="flex items-center gap-2">
                    {getDiscountIcon(coupon.discount_type)}
                    <span className="font-mono text-sm">{coupon.code}</span>
                    {coupon.coupon_category === "premium" && (
                      <Badge
                        variant="outline"
                        className="text-xs bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800"
                      >
                        Premium
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-card-foreground">
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {formatDiscountValue(coupon.discount_type, coupon.discount_value)}
                    </span>
                    <span className="text-xs text-muted-foreground capitalize">{coupon.discount_type}</span>
                  </div>
                </TableCell>
                <TableCell className="text-card-foreground">
                  <div className="flex items-center gap-1 text-sm">
                    <Calendar className="h-3 w-3 text-muted-foreground" />
                    <span>{formatDate(coupon.valid_from)}</span>
                    <span className="text-muted-foreground">to</span>
                    <span className={isExpired(coupon.valid_to) ? "text-destructive" : ""}>
                      {formatDate(coupon.valid_to)}
                    </span>
                  </div>
                </TableCell>
                <TableCell>{getStatusBadge(coupon)}</TableCell>
                <TableCell className="text-card-foreground">
                  {getApprovalStatusBadge(coupon.approval_status)}
                </TableCell>
                <TableCell className="text-card-foreground">
                  {coupon.assigned_trek_name ? (
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{coupon.assigned_trek_name}</span>
                      <span className="text-xs text-muted-foreground">Trek ID: {coupon.assigned_trek_id}</span>
                    </div>
                  ) : (
                    <span className="text-muted-foreground text-sm">Not assigned</span>
                  )}
                </TableCell>
                {!readonly && (
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {coupon.status === "available" && (
                          <DropdownMenuItem onClick={() => handleAssign(coupon)}>Assign to Trek</DropdownMenuItem>
                        )}
                        {coupon.status === "assigned" && (
                          <>
                            <DropdownMenuItem onClick={() => handleAssign(coupon)}>Reassign to Trek</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleUnassign(coupon.id)}>
                              Unassign Coupon
                            </DropdownMenuItem>
                          </>
                        )}
                        {coupon.status === "expired" && (
                          <DropdownMenuItem disabled>No actions available</DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {selectedCoupon && assignModalOpen && (
        <AssignCouponModal
          open={assignModalOpen}
          onOpenChange={setAssignModalOpen}
          coupon={selectedCoupon}
          vendorId={vendorId}
          vendorType={vendorType}
          onSuccess={handleAssignSuccess}
        />
      )}

      {selectedCoupon && (
        <ConfirmationModal
          open={confirmationOpen}
          onOpenChange={setConfirmationOpen}
          action="unassign"
          coupon={selectedCoupon}
          onConfirm={handleConfirmUnassign}
          loading={unassignLoading}
        />
      )}
    </>
  );
}
