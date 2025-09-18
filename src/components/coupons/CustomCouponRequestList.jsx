import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, Clock, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

export function CustomCouponRequestList({ vendorId, requests, loading, onUpdate }) {
  const getStatusIcon = (status) => {
    switch (status) {
      case "submitted":
        return <Clock className="h-4 w-4 text-amber-500" />;
      case "processed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      submitted: "secondary",
      processed: "default",
      rejected: "destructive",
    };

    return (
      <Badge variant={variants[status] || "outline"} className="capitalize">
        {status}
      </Badge>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDiscountValue = (type, value) => {
    if (type === "percentage") {
      return `${value}%`;
    }
    return `$${value.toFixed(2)}`;
  };

  if (loading) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Loading custom requests...
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>No custom coupon requests found</p>
        <p className="text-sm">Submit your first request to get started</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="border-border">
            <TableHead className="text-card-foreground">Request Details</TableHead>
            <TableHead className="text-card-foreground">Discount</TableHead>
            <TableHead className="text-card-foreground">Validity Period</TableHead>
            <TableHead className="text-card-foreground">Status</TableHead>
            <TableHead className="text-card-foreground">Submitted</TableHead>
            <TableHead className="text-card-foreground">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.map((request) => (
            <TableRow key={request.id} className="border-border">
              <TableCell className="text-card-foreground">
                <div className="space-y-1">
                  <div className="font-medium">Request #{request.id}</div>
                  <div className="text-sm text-muted-foreground max-w-xs truncate">
                    {request.reason}
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-card-foreground">
                <div className="flex flex-col">
                  <span className="font-medium">
                    {formatDiscountValue(request.discount_type, request.discount_value)}
                  </span>
                  <span className="text-xs text-muted-foreground capitalize">{request.discount_type}</span>
                </div>
              </TableCell>
              <TableCell className="text-card-foreground">
                <div className="flex items-center gap-1 text-sm">
                  <Calendar className="h-3 w-3 text-muted-foreground" />
                  <span>{formatDate(request.valid_from)}</span>
                  <span className="text-muted-foreground">to</span>
                  <span>{formatDate(request.valid_until)}</span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  {getStatusIcon(request.status)}
                  {getStatusBadge(request.status)}
                </div>
              </TableCell>
              <TableCell className="text-card-foreground">
                <div className="flex items-center gap-1 text-sm">
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  <span>{formatDate(request.created_at)}</span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  {request.status === "submitted" && (
                    <Button variant="outline" size="sm" disabled>
                      Cancel Request
                    </Button>
                  )}
                  {request.status === "processed" && (
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  )}
                  {request.status === "rejected" && (
                    <Button variant="outline" size="sm">
                      Resubmit
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
