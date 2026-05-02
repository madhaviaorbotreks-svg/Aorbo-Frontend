import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Search, RefreshCw, Eye, DollarSign, Calendar, User, CreditCard } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";

const AdminSupportRefunds = () => {
    const [refunds, setRefunds] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedRefund, setSelectedRefund] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    
    // Filters
    const [statusFilter, setStatusFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [customerNameFilter, setCustomerNameFilter] = useState("");
    const [trekNameFilter, setTrekNameFilter] = useState("");
    const [canIdFilter, setCanIdFilter] = useState("");
    
    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const limit = 10;

    useEffect(() => {
        fetchRefunds();
    }, [currentPage, statusFilter, searchQuery, customerNameFilter, trekNameFilter, canIdFilter]);

    const fetchRefunds = async () => {
        setLoading(true);
        try {
            const params = {
                page: currentPage,
                limit,
                status: statusFilter,
                search: searchQuery || undefined,
                customerName: customerNameFilter || undefined,
                trekName: trekNameFilter || undefined,
                canId: canIdFilter || undefined,
            };

            const response = await api.get("/admin/cancellation-bookings", { params });
            
            if (response.data.success) {
                setRefunds(response.data.data || []);
                setTotalPages(response.data.pagination?.totalPages || 1);
                setTotalCount(response.data.pagination?.totalCount || 0);
            }
        } catch (error) {
            console.error("Error fetching refunds:", error);
            toast.error("Failed to fetch refund data");
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = async (refund) => {
        try {
            const response = await api.get(`/admin/cancellation-bookings/${refund.id}`);
            if (response.data.success) {
                setSelectedRefund(response.data.data);
                setShowDetailsModal(true);
            }
        } catch (error) {
            console.error("Error fetching refund details:", error);
            toast.error("Failed to fetch refund details");
        }
    };

    const handleUpdateStatus = async (refundId, newStatus) => {
        try {
            const response = await api.put(`/admin/cancellation-bookings/${refundId}/status`, {
                status: newStatus,
            });
            
            if (response.data.success) {
                toast.success("Refund status updated successfully");
                fetchRefunds();
                if (selectedRefund && selectedRefund.id === refundId) {
                    setSelectedRefund({ ...selectedRefund, status: newStatus });
                }
            }
        } catch (error) {
            console.error("Error updating refund status:", error);
            toast.error("Failed to update refund status");
        }
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            pending: { variant: "secondary", label: "Payment Processing" },
            confirmed: { variant: "default", label: "Payment Processing" },
            processed: { variant: "default", label: "Payment Processing" },
            completed: { variant: "success", label: "Payment Settled" },
            failed: { variant: "destructive", label: "Payment Failed" },
        };

        const config = statusConfig[status] || { variant: "secondary", label: status };
        return <Badge variant={config.variant}>{config.label}</Badge>;
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
        }).format(amount || 0);
    };

    const handleReset = () => {
        setStatusFilter("all");
        setSearchQuery("");
        setCustomerNameFilter("");
        setTrekNameFilter("");
        setCanIdFilter("");
        setCurrentPage(1);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Customer Refund Management</h1>
                    <p className="text-gray-500 mt-1">
                        Manage cancellations, refunds, and payment tracking
                    </p>
                </div>
                <Button onClick={fetchRefunds} disabled={loading}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                    Refresh
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle>Filters</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <label className="text-sm font-medium mb-2 block">Status</label>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="pending">Payment Processing</SelectItem>
                                    <SelectItem value="completed">Payment Settled</SelectItem>
                                    <SelectItem value="failed">Payment Failed</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div>
                            <label className="text-sm font-medium mb-2 block">Cancellation ID</label>
                            <Input
                                placeholder="Search by CAN ID..."
                                value={canIdFilter}
                                onChange={(e) => setCanIdFilter(e.target.value)}
                                icon={<Search className="h-4 w-4" />}
                            />
                        </div>

                        <div>
                            <label className="text-sm font-medium mb-2 block">Customer Name</label>
                            <Input
                                placeholder="Search by customer..."
                                value={customerNameFilter}
                                onChange={(e) => setCustomerNameFilter(e.target.value)}
                                icon={<Search className="h-4 w-4" />}
                            />
                        </div>

                        <div>
                            <label className="text-sm font-medium mb-2 block">Trek Name</label>
                            <Input
                                placeholder="Search by trek..."
                                value={trekNameFilter}
                                onChange={(e) => setTrekNameFilter(e.target.value)}
                                icon={<Search className="h-4 w-4" />}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end mt-4">
                        <Button variant="outline" onClick={handleReset}>
                            Reset Filters
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Total Refunds</p>
                                <p className="text-2xl font-bold">{totalCount}</p>
                            </div>
                            <DollarSign className="h-8 w-8 text-blue-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Processing</p>
                                <p className="text-2xl font-bold">
                                    {refunds.filter((r) => ["pending", "confirmed", "processed"].includes(r.status)).length}
                                </p>
                            </div>
                            <RefreshCw className="h-8 w-8 text-yellow-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Settled</p>
                                <p className="text-2xl font-bold">
                                    {refunds.filter((r) => r.status === "completed").length}
                                </p>
                            </div>
                            <CreditCard className="h-8 w-8 text-green-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Failed</p>
                                <p className="text-2xl font-bold">
                                    {refunds.filter((r) => r.status === "failed").length}
                                </p>
                            </div>
                            <Calendar className="h-8 w-8 text-red-500" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Refunds Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Refund Requests</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex justify-center items-center py-8">
                            <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
                        </div>
                    ) : refunds.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            No refund requests found
                        </div>
                    ) : (
                        <>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Cancellation ID</TableHead>
                                        <TableHead>Customer Details</TableHead>
                                        <TableHead>Trek Details</TableHead>
                                        <TableHead>Time Slab</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Payment Details</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {refunds.map((refund) => (
                                        <TableRow key={refund.id}>
                                            <TableCell className="font-medium">{refund.id}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <User className="h-4 w-4 text-gray-400" />
                                                    <div>
                                                        <p className="font-medium">
                                                            {refund.trek_details?.trek_name || "N/A"}
                                                        </p>
                                                        <p className="text-sm text-gray-500">
                                                            {refund.company_info?.company_name || "N/A"}
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <p className="font-medium">
                                                        {refund.trek_details?.trek_name || "N/A"}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        TBR: {refund.tbr_id || "N/A"}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        Slots: {refund.booked_slots || 0}
                                                    </p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="h-4 w-4 text-gray-400" />
                                                    <span className="text-sm">
                                                        {formatDate(refund.cancellation_date)}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell>{getStatusBadge(refund.status)}</TableCell>
                                            <TableCell>
                                                <div>
                                                    <p className="font-medium">
                                                        Refund: {formatCurrency(refund.total_refundable_amount || 0)}
                                                    </p>
                                                    {refund.refund_transaction_id && (
                                                        <p className="text-xs text-gray-500">
                                                            TXN: {refund.refund_transaction_id}
                                                        </p>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => handleViewDetails(refund)}
                                                    >
                                                        <Eye className="h-4 w-4 mr-1" />
                                                        View
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            {/* Pagination */}
                            <div className="flex items-center justify-between mt-4">
                                <p className="text-sm text-gray-500">
                                    Showing {refunds.length} of {totalCount} refunds
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                        disabled={currentPage === 1}
                                    >
                                        Previous
                                    </Button>
                                    <span className="flex items-center px-4 text-sm">
                                        Page {currentPage} of {totalPages}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                        disabled={currentPage === totalPages}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Details Modal */}
            <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
                <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Refund Details - {selectedRefund?.id}</DialogTitle>
                        <DialogDescription>
                            Complete information about the cancellation and refund
                        </DialogDescription>
                    </DialogHeader>

                    {selectedRefund && (
                        <div className="space-y-6">
                            {/* Customer Information */}
                            <div>
                                <h3 className="font-semibold mb-3">Customer Information</h3>
                                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                                    <div>
                                        <p className="text-sm text-gray-500">Name</p>
                                        <p className="font-medium">{selectedRefund.customer?.name || "N/A"}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Email</p>
                                        <p className="font-medium">{selectedRefund.customer?.email || "N/A"}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Phone</p>
                                        <p className="font-medium">{selectedRefund.customer?.phone || "N/A"}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Booking ID</p>
                                        <p className="font-medium">{selectedRefund.booking_id || "N/A"}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Trek Information */}
                            <div>
                                <h3 className="font-semibold mb-3">Trek Information</h3>
                                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                                    <div>
                                        <p className="text-sm text-gray-500">Trek Name</p>
                                        <p className="font-medium">{selectedRefund.trek?.title || "N/A"}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">MTR ID</p>
                                        <p className="font-medium">{selectedRefund.trek?.mtr_id || "N/A"}</p>
                                    </div>
                                    {selectedRefund.batch && (
                                        <>
                                            <div>
                                                <p className="text-sm text-gray-500">TBR ID</p>
                                                <p className="font-medium">{selectedRefund.batch.tbr_id || "N/A"}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Trek Dates</p>
                                                <p className="font-medium">
                                                    {formatDate(selectedRefund.batch.start_date)} -{" "}
                                                    {formatDate(selectedRefund.batch.end_date)}
                                                </p>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Payment Information */}
                            <div>
                                <h3 className="font-semibold mb-3">Payment Information</h3>
                                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                                    <div>
                                        <p className="text-sm text-gray-500">Refund Amount</p>
                                        <p className="font-medium text-lg text-green-600">
                                            {formatCurrency(selectedRefund.refund_amount)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Status</p>
                                        <div className="mt-1">{getStatusBadge(selectedRefund.status)}</div>
                                    </div>
                                    {selectedRefund.refund_transaction_id && (
                                        <div className="col-span-2">
                                            <p className="text-sm text-gray-500">Transaction ID</p>
                                            <p className="font-medium font-mono text-sm">
                                                {selectedRefund.refund_transaction_id}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Timeline */}
                            <div>
                                <h3 className="font-semibold mb-3">Timeline</h3>
                                <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-500">Cancellation Date</span>
                                        <span className="font-medium">{formatDate(selectedRefund.cancellation_date)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-500">Created Date</span>
                                        <span className="font-medium">{formatDate(selectedRefund.created_date)}</span>
                                    </div>
                                    {selectedRefund.processed_date && (
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-500">Processed Date</span>
                                            <span className="font-medium">{formatDate(selectedRefund.processed_date)}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Cancellation Reason */}
                            {selectedRefund.reason && (
                                <div>
                                    <h3 className="font-semibold mb-3">Cancellation Reason</h3>
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <p className="text-sm">{selectedRefund.reason}</p>
                                    </div>
                                </div>
                            )}

                            {/* Notes */}
                            {selectedRefund.notes && (
                                <div>
                                    <h3 className="font-semibold mb-3">Internal Notes</h3>
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <p className="text-sm">{selectedRefund.notes}</p>
                                    </div>
                                </div>
                            )}

                            {/* Status Update Actions */}
                            <div>
                                <h3 className="font-semibold mb-3">Update Status</h3>
                                <div className="flex gap-2">
                                    {selectedRefund.status !== "completed" && (
                                        <Button
                                            onClick={() => handleUpdateStatus(selectedRefund.id, "completed")}
                                            variant="default"
                                        >
                                            Mark as Settled
                                        </Button>
                                    )}
                                    {selectedRefund.status !== "failed" && (
                                        <Button
                                            onClick={() => handleUpdateStatus(selectedRefund.id, "failed")}
                                            variant="destructive"
                                        >
                                            Mark as Failed
                                        </Button>
                                    )}
                                    {selectedRefund.status !== "processed" && (
                                        <Button
                                            onClick={() => handleUpdateStatus(selectedRefund.id, "processed")}
                                            variant="outline"
                                        >
                                            Mark as Processing
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminSupportRefunds;
