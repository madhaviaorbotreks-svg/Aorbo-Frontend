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
import { apiAdmin as api } from "@/lib/api";
import { toast } from "sonner";

const CustomerRefund = () => {
    const [refunds, setRefunds] = useState([]);
    const [loading, setLoading] = useState(false);
    const [authError, setAuthError] = useState(false);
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

    // Check authentication on component mount
    useEffect(() => {
        const token = localStorage.getItem('aorboToken');
        if (!token || token === 'null' || token === 'undefined') {
            setAuthError(true);
            toast.error("Please log in to access Customer Refund data");
            setTimeout(() => {
                window.location.href = '/admin/login';
            }, 2000);
            return;
        }
        setAuthError(false);
    }, []);

    useEffect(() => {
        if (!authError) {
            fetchRefunds();
        }
    }, [currentPage, statusFilter, searchQuery, customerNameFilter, trekNameFilter, canIdFilter, authError]);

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

            console.log('🔍 Fetching refunds with params:', params);
            const response = await api.getCustomerRefunds(params);
            console.log('📊 API Response:', response.data);
            console.log('📊 Response structure:', {
                success: response.data?.success,
                data: response.data?.data,
                dataType: typeof response.data,
                isArray: Array.isArray(response.data)
            });
            
            // Handle both possible response formats
            let responseData;
            if (response.data?.success !== undefined) {
                // Standard format: { success: true, data: [...] }
                responseData = response.data;
            } else if (Array.isArray(response.data)) {
                // Direct array format: [...]
                responseData = {
                    success: true,
                    data: response.data,
                    pagination: { totalCount: response.data.length, totalPages: 1, currentPage: 1 }
                };
            } else {
                // Unknown format
                console.error('❌ Unexpected API response format:', response.data);
                responseData = { success: false, data: [] };
            }
            
            if (responseData.success) {
                console.log('✅ Setting refunds data:', responseData.data?.length, 'records');
                setRefunds(responseData.data || []);
                setTotalPages(responseData.pagination?.totalPages || 1);
                setTotalCount(responseData.pagination?.totalCount || 0);
            } else {
                console.log('❌ API returned success: false');
                setRefunds([]);
            }
        } catch (error) {
            console.error("Error fetching refunds:", error);
            
            // Handle different types of authentication errors
            if (error.message?.includes('Authentication required') || 
                error.message?.includes('DOCTYPE') || 
                error.message?.includes('Unexpected token') ||
                error.response?.isHtml) {
                setAuthError(true);
                toast.error("Authentication required. Please log in to access Customer Refund data.");
                // Redirect to login if not authenticated
                if (typeof window !== 'undefined') {
                    setTimeout(() => {
                        window.location.href = '/admin/login';
                    }, 2000);
                }
            } else if (error.response?.status === 401) {
                setAuthError(true);
                toast.error("Session expired. Please log in again.");
                if (typeof window !== 'undefined') {
                    setTimeout(() => {
                        window.location.href = '/admin/login';
                    }, 2000);
                }
            } else {
                toast.error("Failed to fetch refund data. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = async (refund) => {
        try {
            console.log('🔍 Fetching details for refund:', refund.id);
            
            const response = await api.getCustomerRefundById(refund.id);
            console.log('📊 Full API Response:', response);
            console.log('📊 Response data:', response.data);
            console.log('📊 Response data success:', response.data?.success);
            console.log('📊 Response data.data:', response.data?.data);
            
            // Handle different response structures
            let refundData = null;
            
            if (response.data && response.data.success && response.data.data) {
                // Standard format: { data: { success: true, data: {...} } }
                refundData = response.data.data;
            } else if (response.data && response.data.id) {
                // Direct data format: { data: {...} }
                refundData = response.data;
            } else if (response.success && response.data) {
                // Alternative format: { success: true, data: {...} }
                refundData = response.data;
            }
            
            if (refundData) {
                console.log('✅ Setting selected refund and opening modal');
                console.log('✅ Refund data:', refundData);
                setSelectedRefund(refundData);
                setShowDetailsModal(true);
            } else {
                console.error('❌ Could not extract refund data from response');
                console.error('❌ Full response structure:', JSON.stringify(response, null, 2));
                toast.error("Failed to fetch refund details - Invalid response format");
            }
        } catch (error) {
            console.error("❌ Error fetching refund details:", error);
            console.error("❌ Error response:", error.response);
            toast.error(`Failed to fetch refund details: ${error.message}`);
        }
    };

    const handleUpdateStatus = async (refundId, newStatus) => {
        try {
            console.log('🔄 Updating refund status:', { refundId, newStatus });
            
            // Remove CAN- prefix if present for API call
            const cleanId = refundId.replace('CAN-', '');
            
            const response = await api.updateCustomerRefundStatus(cleanId, newStatus, null, null);
            console.log('✅ Status update response:', response);
            
            // Handle different response structures
            const success = response?.success || response?.data?.success;
            
            if (success) {
                toast.success("Refund status updated successfully");
                fetchRefunds(); // Refresh the list
                
                // Update the selected refund in modal
                if (selectedRefund && selectedRefund.id === refundId) {
                    setSelectedRefund({ ...selectedRefund, status: newStatus });
                }
            } else {
                console.error('❌ Status update failed - success is false');
                toast.error("Failed to update refund status - Server returned error");
            }
        } catch (error) {
            console.error("❌ Error updating refund status:", error);
            console.error("❌ Error response:", error.response);
            toast.error(`Failed to update refund status: ${error.message}`);
        }
    };

    const getStatusBadge = (status) => {
        // Handle both old format (pending/completed/failed) and new format (Payment Settled/Processing/Failed)
        const normalizedStatus = status?.toLowerCase() || "";
        
        const statusConfig = {
            "payment processing": { variant: "secondary", label: "Payment Processing" },
            "payment settled": { variant: "success", label: "Payment Settled" },
            "payment failed": { variant: "destructive", label: "Payment Failed" },
            pending: { variant: "secondary", label: "Payment Processing" },
            confirmed: { variant: "default", label: "Payment Processing" },
            processed: { variant: "default", label: "Payment Processing" },
            completed: { variant: "success", label: "Payment Settled" },
            failed: { variant: "destructive", label: "Payment Failed" },
        };

        const config = statusConfig[normalizedStatus] || { variant: "secondary", label: status };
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
            {authError ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <div className="text-center space-y-4">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                                <User className="w-8 h-8 text-red-600" />
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">Authentication Required</h2>
                                <p className="text-gray-500 mt-2">
                                    Please log in to access Customer Refund Management
                                </p>
                            </div>
                            <Button 
                                onClick={() => window.location.href = '/admin/login'}
                                className="mt-4"
                            >
                                Go to Login
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <>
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
                                                            {refund.customer_details?.name || "N/A"}
                                                        </p>
                                                        <p className="text-sm text-gray-500">
                                                            {refund.trek_details?.company_name || "N/A"}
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
                                                        TBR: {refund.batch_details?.tbr_id || "N/A"}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        Slots: {refund.batch_details?.booked_slots || 0}
                                                    </p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="h-4 w-4 text-gray-400" />
                                                    <span className="text-sm">
                                                        {formatDate(refund.time_slab)}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell>{getStatusBadge(refund.status)}</TableCell>
                                            <TableCell>
                                                <div>
                                                    {/* Razorpay Payment ID - Most Important */}
                                                    {refund.payment_details?.razorpay_payment_id ? (
                                                        <div className="mb-2">
                                                            <div className="bg-blue-50 border border-blue-200 rounded-md p-2">
                                                                <p className="text-xs font-semibold text-blue-700 mb-1">Razorpay Payment ID</p>
                                                                <p className="font-mono text-sm font-bold text-blue-900 break-all">
                                                                    {refund.payment_details.razorpay_payment_id}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="mb-2">
                                                            <div className="bg-gray-50 border border-gray-200 rounded-md p-2">
                                                                <p className="text-xs font-semibold text-gray-500 mb-1">Razorpay Payment ID</p>
                                                                <p className="text-sm text-gray-400">Not Available</p>
                                                            </div>
                                                        </div>
                                                    )}
                                                    
                                                    {/* Refund Amount */}
                                                    <p className="font-medium text-lg text-green-600">
                                                        Refund: {formatCurrency(refund.payment_details?.refund_amount || 0)}
                                                    </p>
                                                    
                                                    {/* Additional Payment Details */}
                                                    {refund.payment_details?.transaction_id && (
                                                        <p className="text-xs text-gray-500 mt-1">
                                                            Refund TXN: {refund.payment_details.transaction_id}
                                                        </p>
                                                    )}
                                                    {refund.payment_details?.razorpay_order_id && (
                                                        <p className="text-xs text-gray-500">
                                                            Order ID: {refund.payment_details.razorpay_order_id}
                                                        </p>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            console.log('🔘 View button clicked!', refund.id);
                                                            handleViewDetails(refund);
                                                        }}
                                                        disabled={loading}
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
                                <div className="space-y-4 bg-gray-50 p-4 rounded-lg">
                                    {/* Razorpay Payment ID - Most Prominent */}
                                    {selectedRefund.razorpay_payment_id ? (
                                        <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-4">
                                            <p className="text-sm font-bold text-blue-700 mb-2">🔵 RAZORPAY PAYMENT ID</p>
                                            <p className="font-mono text-lg font-bold text-blue-900 break-all bg-white p-3 rounded border">
                                                {selectedRefund.razorpay_payment_id}
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
                                            <p className="text-sm font-bold text-red-700 mb-2">⚠️ RAZORPAY PAYMENT ID</p>
                                            <p className="text-red-600 font-medium">Not Available</p>
                                        </div>
                                    )}
                                    
                                    {/* Refund Amount */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-sm text-gray-500">Refund Amount</p>
                                            <p className="font-medium text-xl text-green-600">
                                                {formatCurrency(selectedRefund.refund_amount)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Status</p>
                                            <div className="mt-1">{getStatusBadge(selectedRefund.status)}</div>
                                        </div>
                                    </div>
                                    
                                    {/* Additional Payment Details */}
                                    {selectedRefund.razorpay_order_id && (
                                        <div>
                                            <p className="text-sm text-gray-500">Razorpay Order ID</p>
                                            <p className="font-medium font-mono text-sm bg-white p-2 rounded border">
                                                {selectedRefund.razorpay_order_id}
                                            </p>
                                        </div>
                                    )}
                                    
                                    {selectedRefund.booking_number && (
                                        <div>
                                            <p className="text-sm text-gray-500">Booking Number</p>
                                            <p className="font-medium">
                                                {selectedRefund.booking_number}
                                            </p>
                                        </div>
                                    )}
                                    
                                    {selectedRefund.refund_transaction_id && (
                                        <div>
                                            <p className="text-sm text-gray-500">Refund Transaction ID</p>
                                            <p className="font-medium font-mono text-sm bg-white p-2 rounded border">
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
                                            onClick={() => {
                                                console.log('🔘 Mark as Settled clicked!', selectedRefund.id);
                                                handleUpdateStatus(selectedRefund.id, "completed");
                                            }}
                                            variant="default"
                                        >
                                            Mark as Settled
                                        </Button>
                                    )}
                                    {selectedRefund.status !== "failed" && (
                                        <Button
                                            onClick={() => {
                                                console.log('🔘 Mark as Failed clicked!', selectedRefund.id);
                                                handleUpdateStatus(selectedRefund.id, "failed");
                                            }}
                                            variant="destructive"
                                        >
                                            Mark as Failed
                                        </Button>
                                    )}
                                    {selectedRefund.status !== "processed" && (
                                        <Button
                                            onClick={() => {
                                                console.log('🔘 Mark as Processing clicked!', selectedRefund.id);
                                                handleUpdateStatus(selectedRefund.id, "processed");
                                            }}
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
                </>
            )}
        </div>
    );
};

export default CustomerRefund;
