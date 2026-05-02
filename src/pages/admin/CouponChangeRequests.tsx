import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, CheckCircle, XCircle, Clock, Eye, Calendar } from "lucide-react";
import { apiAdmin } from "@/lib/api";

interface ChangeRequest {
  id: number;
  coupon_id: number;
  coupon_code: string;
  coupon_title: string;
  vendor_id: number;
  vendor_name: string;
  requested_changes: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  admin_notes?: string;
}

export default function CouponChangeRequests() {
  const [requests, setRequests] = useState<ChangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<ChangeRequest | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [adminNotes, setAdminNotes] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchChangeRequests();
  }, []);

  const fetchChangeRequests = async () => {
    try {
      setLoading(true);
      // Fetch from audit logs where action_type = 'update' and metadata contains 'change_request'
      const response = await apiAdmin.get("/api/admin/coupon-audit-logs");
      const data = response.data || response;
      const logs = data.data || data || [];

      // Filter for change requests
      const changeRequests = logs
        .filter((log: any) => {
          try {
            const metadata = typeof log.metadata === "string" ? JSON.parse(log.metadata) : log.metadata;
            return metadata?.change_request;
          } catch {
            return false;
          }
        })
        .map((log: any) => {
          const metadata = typeof log.metadata === "string" ? JSON.parse(log.metadata) : log.metadata;
          return {
            id: log.id,
            coupon_id: log.coupon_id,
            coupon_code: log.coupon?.code || "Unknown",
            coupon_title: log.coupon?.title || "Unknown",
            vendor_id: log.vendor_id,
            vendor_name: log.vendor?.company_info || log.vendor?.user?.name || "Unknown",
            requested_changes: metadata.change_request,
            reason: metadata.reason || "No reason provided",
            status: metadata.status || "pending",
            created_at: log.created_at,
            admin_notes: metadata.admin_notes,
          };
        });

      setRequests(changeRequests);
    } catch (error) {
      console.error("Error fetching change requests:", error);
      toast({
        title: "Error",
        description: "Failed to fetch change requests",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReview = (request: ChangeRequest) => {
    setSelectedRequest(request);
    setAdminNotes(request.admin_notes || "");
    setReviewModalOpen(true);
  };

  const handleApprove = async () => {
    if (!selectedRequest) return;

    setActionLoading(true);
    try {
      // Update the coupon based on the requested changes
      // For now, just mark as approved in audit log
      await apiAdmin.post(`/api/admin/coupons/${selectedRequest.coupon_id}/change-request/approve`, {
        request_id: selectedRequest.id,
        admin_notes: adminNotes,
      });

      toast({
        title: "Success",
        description: "Change request approved. Please manually update the coupon details.",
      });

      setReviewModalOpen(false);
      fetchChangeRequests();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to approve change request",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedRequest) return;

    setActionLoading(true);
    try {
      await apiAdmin.post(`/api/admin/coupons/${selectedRequest.coupon_id}/change-request/reject`, {
        request_id: selectedRequest.id,
        admin_notes: adminNotes,
      });

      toast({
        title: "Success",
        description: "Change request rejected",
      });

      setReviewModalOpen(false);
      fetchChangeRequests();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reject change request",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case "approved":
        return (
          <Badge variant="outline" className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="outline" className="bg-red-100 text-red-800">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const pendingRequests = requests.filter((r) => r.status === "pending");
  const approvedRequests = requests.filter((r) => r.status === "approved");
  const rejectedRequests = requests.filter((r) => r.status === "rejected");

  const RequestTable = ({ requests }: { requests: ChangeRequest[] }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Coupon</TableHead>
          <TableHead>Vendor</TableHead>
          <TableHead>Requested Changes</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {requests.length === 0 ? (
          <TableRow>
            <TableCell colSpan={6} className="text-center text-muted-foreground">
              No change requests found
            </TableCell>
          </TableRow>
        ) : (
          requests.map((request) => (
            <TableRow key={request.id}>
              <TableCell>
                <div className="flex flex-col">
                  <span className="font-mono font-medium">{request.coupon_code}</span>
                  <span className="text-xs text-muted-foreground">{request.coupon_title}</span>
                </div>
              </TableCell>
              <TableCell>
                <span className="text-sm">{request.vendor_name}</span>
              </TableCell>
              <TableCell>
                <div className="max-w-md">
                  <p className="text-sm line-clamp-2">{request.requested_changes}</p>
                  {request.reason && request.reason !== "No reason provided" && (
                    <p className="text-xs text-muted-foreground mt-1">Reason: {request.reason}</p>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1 text-sm">
                  <Calendar className="h-3 w-3" />
                  <span>{formatDate(request.created_at)}</span>
                </div>
              </TableCell>
              <TableCell>{getStatusBadge(request.status)}</TableCell>
              <TableCell>
                <Button variant="ghost" size="sm" onClick={() => handleReview(request)}>
                  <Eye className="h-4 w-4 mr-1" />
                  Review
                </Button>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Coupon Change Requests</h1>
        <p className="text-muted-foreground">Review and manage vendor coupon change requests</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingRequests.length}</div>
            <p className="text-xs text-muted-foreground">Awaiting review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{approvedRequests.length}</div>
            <p className="text-xs text-muted-foreground">Changes approved</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{rejectedRequests.length}</div>
            <p className="text-xs text-muted-foreground">Changes rejected</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending">
            Pending ({pendingRequests.length})
          </TabsTrigger>
          <TabsTrigger value="approved">
            Approved ({approvedRequests.length})
          </TabsTrigger>
          <TabsTrigger value="rejected">
            Rejected ({rejectedRequests.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <Card>
            <CardHeader>
              <CardTitle>Pending Change Requests</CardTitle>
              <CardDescription>Review and approve/reject vendor requests</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">Loading...</div>
              ) : (
                <RequestTable requests={pendingRequests} />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approved">
          <Card>
            <CardHeader>
              <CardTitle>Approved Change Requests</CardTitle>
              <CardDescription>Previously approved requests</CardDescription>
            </CardHeader>
            <CardContent>
              <RequestTable requests={approvedRequests} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rejected">
          <Card>
            <CardHeader>
              <CardTitle>Rejected Change Requests</CardTitle>
              <CardDescription>Previously rejected requests</CardDescription>
            </CardHeader>
            <CardContent>
              <RequestTable requests={rejectedRequests} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Review Modal */}
      {selectedRequest && (
        <Dialog open={reviewModalOpen} onOpenChange={setReviewModalOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Review Change Request
              </DialogTitle>
              <DialogDescription>
                Review the vendor's requested changes and approve or reject
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {/* Coupon Info */}
              <div className="bg-muted/50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Coupon Details</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Code:</span>
                    <div className="font-mono font-medium">{selectedRequest.coupon_code}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Title:</span>
                    <div className="font-medium">{selectedRequest.coupon_title}</div>
                  </div>
                </div>
              </div>

              {/* Vendor Info */}
              <div>
                <Label>Vendor</Label>
                <div className="text-sm mt-1">{selectedRequest.vendor_name}</div>
              </div>

              {/* Requested Changes */}
              <div>
                <Label>Requested Changes</Label>
                <div className="mt-1 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm">{selectedRequest.requested_changes}</p>
                </div>
              </div>

              {/* Reason */}
              {selectedRequest.reason && selectedRequest.reason !== "No reason provided" && (
                <div>
                  <Label>Reason</Label>
                  <div className="mt-1 p-3 bg-muted rounded-lg">
                    <p className="text-sm">{selectedRequest.reason}</p>
                  </div>
                </div>
              )}

              {/* Admin Notes */}
              <div>
                <Label htmlFor="admin-notes">Admin Notes (Optional)</Label>
                <Textarea
                  id="admin-notes"
                  placeholder="Add notes about your decision..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={3}
                  className="mt-1"
                />
              </div>

              {/* Status */}
              <div className="flex items-center gap-2">
                <Label>Current Status:</Label>
                {getStatusBadge(selectedRequest.status)}
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setReviewModalOpen(false)}>
                Cancel
              </Button>
              {selectedRequest.status === "pending" && (
                <>
                  <Button
                    variant="destructive"
                    onClick={handleReject}
                    disabled={actionLoading}
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    Reject
                  </Button>
                  <Button onClick={handleApprove} disabled={actionLoading}>
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Approve
                  </Button>
                </>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
