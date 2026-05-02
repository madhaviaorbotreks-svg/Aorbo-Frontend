import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { apiAdmin } from "@/lib/api";
import { 
    RefreshCw, 
    Eye, 
    CheckCircle, 
    XCircle, 
    Clock, 
    User, 
    Calendar, 
    DollarSign, 
    Home, 
    AlertCircle,
    Search,
    Filter
} from "lucide-react";

interface TbrChangeRequest {
    id: number;
    tbr_id: string;
    batch_id: number;
    vendor_id: number;
    request_type: string;
    current_values: any;
    requested_values: any;
    reason: string;
    status: string;
    created_at: string;
    batch?: {
        id: number;
        tbr_id: string;
        trek?: {
            id: number;
            title: string;
            mtr_id: string;
        };
    };
    vendor?: {
        id: number;
        business_name: string;
        vin_id: string;
    };
}

const TbrChangeRequests: React.FC = () => {
    const [requests, setRequests] = useState<TbrChangeRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRequest, setSelectedRequest] = useState<TbrChangeRequest | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [adminResponse, setAdminResponse] = useState("");
    const [processing, setProcessing] = useState(false);
    
    // Filters
    const [statusFilter, setStatusFilter] = useState("pending");
    const [requestTypeFilter, setRequestTypeFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    
    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const limit = 10;

    useEffect(() => {
        fetchRequests();
    }, [currentPage, statusFilter, requestTypeFilter, searchQuery]);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const params: any = {
                page: currentPage,
                limit,
                request_type: requestTypeFilter
            };

            if (statusFilter === 'pending') {
                const response = await apiAdmin.getPendingTbrChangeRequests(params);
                if (response.success) {
                    setRequests(response.data);
                    setTotalPages(response.pagination?.totalPages || 1);
                    setTotalItems(response.pagination?.totalItems || 0);
                }
            } else {
                params.status = statusFilter;
                const response = await apiAdmin.getAllTbrChangeRequests(params);
                if (response.success) {
                    setRequests(response.data);
                    setTotalPages(response.pagination?.totalPages || 1);
                    setTotalItems(response.pagination?.totalItems || 0);
                }
            }
        } catch (error) {
            console.error("Error fetching TBR change requests:", error);
            toast.error("Failed to fetch change requests");
        } finally {
            setLoading(false);
        }
    };

    const handleProcessRequest = async (action: 'approve' | 'reject') => {
        if (!selectedRequest) return;

        try {
            setProcessing(true);
            const response = await apiAdmin.processTbrChangeRequest(selectedRequest.id, {
                action,
                admin_response: adminResponse.trim() || undefined
            });

            if (response.success) {
                toast.success(`Request ${action}d successfully`);
                setShowModal(false);
                setSelectedRequest(null);
                setAdminResponse("");
                fetchRequests();
            } else {
                throw new Error(response.message || `Failed to ${action} request`);
            }
        } catch (error) {
            console.error(`Error ${action}ing request:`, error);
            toast.error(`Failed to ${action} request`);
        } finally {
            setProcessing(false);
        }
    };

    const getRequestTypeBadge = (type: string) => {
        const configs = {
            captain: { 
                className: "bg-blue-100 text-blue-800 border-blue-200", 
                icon: <User className="h-3 w-3" />,
                label: "Captain"
            },
            dates: { 
                className: "bg-green-100 text-green-800 border-green-200", 
                icon: <Calendar className="h-3 w-3" />,
                label: "Dates"
            },
            accommodations: { 
                className: "bg-purple-100 text-purple-800 border-purple-200", 
                icon: <Home className="h-3 w-3" />,
                label: "Accommodations"
            },
            pricing: { 
                className: "bg-orange-100 text-orange-800 border-orange-200", 
                icon: <DollarSign className="h-3 w-3" />,
                label: "Pricing"
            },
            other: { 
                className: "bg-gray-100 text-gray-800 border-gray-200", 
                icon: <AlertCircle className="h-3 w-3" />,
                label: "Other"
            }
        };
        
        const config = configs[type as keyof typeof configs] || configs.other;
        return (
            <Badge className={config.className}>
                {config.icon}
                <span className="ml-1">{config.label}</span>
            </Badge>
        );
    };

    const getStatusBadge = (status: string) => {
        const configs = {
            pending: { 
                className: "bg-yellow-100 text-yellow-800 border-yellow-200", 
                icon: <Clock className="h-3 w-3" />,
                label: "Pending"
            },
            approved: { 
                className: "bg-green-100 text-green-800 border-green-200", 
                icon: <CheckCircle className="h-3 w-3" />,
                label: "Approved"
            },
            rejected: { 
                className: "bg-red-100 text-red-800 border-red-200", 
                icon: <XCircle className="h-3 w-3" />,
                label: "Rejected"
            }
        };
        
        const config = configs[status as keyof typeof configs] || configs.pending;
        return (
            <Badge className={config.className}>
                {config.icon}
                <span className="ml-1">{config.label}</span>
            </Badge>
        );
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatValues = (values: any) => {
        if (!values) return "N/A";
        if (typeof values === 'string') return values;
        return JSON.stringify(values, null, 2);
    };

    // Filter requests based on search query
    const filteredRequests = requests.filter(request => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            request.tbr_id.toLowerCase().includes(query) ||
            request.batch?.trek?.title?.toLowerCase().includes(query) ||
            request.vendor?.business_name?.toLowerCase().includes(query) ||
            request.vendor?.vin_id?.toLowerCase().includes(query)
        );
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">TBR Change Requests</h1>
                    <p className="text-gray-500 mt-1">
                        Review and approve vendor TBR modification requests
                    </p>
                </div>
                <Button onClick={fetchRequests} variant="outline" disabled={loading}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                    Refresh
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Filter className="h-5 w-5" />
                        Filters
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <Label className="text-sm font-medium">Status</Label>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="mt-1">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="approved">Approved</SelectItem>
                                    <SelectItem value="rejected">Rejected</SelectItem>
                                    <SelectItem value="all">All Status</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div>
                            <Label className="text-sm font-medium">Request Type</Label>
                            <Select value={requestTypeFilter} onValueChange={setRequestTypeFilter}>
                                <SelectTrigger className="mt-1">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Types</SelectItem>
                                    <SelectItem value="captain">Captain</SelectItem>
                                    <SelectItem value="dates">Dates</SelectItem>
                                    <SelectItem value="accommodations">Accommodations</SelectItem>
                                    <SelectItem value="pricing">Pricing</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="md:col-span-2">
                            <Label className="text-sm font-medium">Search</Label>
                            <div className="relative mt-1">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                    placeholder="Search by TBR ID, Trek, or Vendor..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Requests Table */}
            <Card>
                <CardHeader>
                    <CardTitle>
                        Change Requests ({filteredRequests.length})
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex justify-center items-center py-8">
                            <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
                        </div>
                    ) : filteredRequests.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            No change requests found
                        </div>
                    ) : (
                        <>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>TBR ID</TableHead>
                                        <TableHead>Trek Name</TableHead>
                                        <TableHead>Vendor</TableHead>
                                        <TableHead>Change Type</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Requested</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredRequests.map((request) => (
                                        <TableRow key={request.id}>
                                            <TableCell className="font-medium">
                                                {request.tbr_id}
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <p className="font-medium">
                                                        {request.batch?.trek?.title || "N/A"}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        MTR: {request.batch?.trek?.mtr_id || "N/A"}
                                                    </p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <p className="font-medium">
                                                        {request.vendor?.business_name || "N/A"}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        {request.vendor?.vin_id || "N/A"}
                                                    </p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {getRequestTypeBadge(request.request_type)}
                                            </TableCell>
                                            <TableCell>
                                                {getStatusBadge(request.status)}
                                            </TableCell>
                                            <TableCell>
                                                {formatDate(request.created_at)}
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => {
                                                        setSelectedRequest(request);
                                                        setShowModal(true);
                                                    }}
                                                >
                                                    <Eye className="h-4 w-4 mr-1" />
                                                    Review
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="flex items-center justify-between mt-4">
                                    <p className="text-sm text-gray-500">
                                        Showing {filteredRequests.length} of {totalItems} requests
                                    </p>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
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
                                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                            disabled={currentPage === totalPages}
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Review Modal */}
            <Dialog open={showModal} onOpenChange={setShowModal}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Eye className="h-5 w-5" />
                            Review TBR Change Request
                        </DialogTitle>
                    </DialogHeader>
                    
                    {selectedRequest && (
                        <div className="space-y-6">
                            {/* Request Info */}
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="font-semibold mb-2">Request Details</h3>
                                        <div className="bg-gray-50 p-3 rounded space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-500">TBR ID:</span>
                                                <span className="font-medium">{selectedRequest.tbr_id}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-500">Type:</span>
                                                {getRequestTypeBadge(selectedRequest.request_type)}
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-500">Status:</span>
                                                {getStatusBadge(selectedRequest.status)}
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-500">Requested:</span>
                                                <span className="text-sm">{formatDate(selectedRequest.created_at)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="font-semibold mb-2">Trek & Vendor</h3>
                                        <div className="bg-gray-50 p-3 rounded space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-500">Trek:</span>
                                                <span className="font-medium">{selectedRequest.batch?.trek?.title}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-500">Vendor:</span>
                                                <span className="font-medium">{selectedRequest.vendor?.business_name}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <h3 className="font-semibold mb-2">Current Values</h3>
                                        <div className="bg-red-50 border border-red-200 p-3 rounded">
                                            <pre className="text-sm whitespace-pre-wrap">
                                                {formatValues(selectedRequest.current_values)}
                                            </pre>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="font-semibold mb-2">Requested Values</h3>
                                        <div className="bg-green-50 border border-green-200 p-3 rounded">
                                            <pre className="text-sm whitespace-pre-wrap">
                                                {formatValues(selectedRequest.requested_values)}
                                            </pre>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div>
                                <h3 className="font-semibold mb-2">Reason for Change</h3>
                                <div className="bg-blue-50 border border-blue-200 p-3 rounded">
                                    <p className="text-sm">{selectedRequest.reason}</p>
                                </div>
                            </div>

                            {selectedRequest.status === 'pending' && (
                                <>
                                    <div>
                                        <Label htmlFor="adminResponse" className="text-sm font-medium">
                                            Admin Response (Optional)
                                        </Label>
                                        <Textarea
                                            id="adminResponse"
                                            value={adminResponse}
                                            onChange={(e) => setAdminResponse(e.target.value)}
                                            placeholder="Add your response or notes..."
                                            rows={3}
                                            className="mt-1"
                                        />
                                    </div>

                                    <div className="flex gap-3 pt-4">
                                        <Button
                                            variant="outline"
                                            onClick={() => handleProcessRequest('reject')}
                                            disabled={processing}
                                            className="flex-1"
                                        >
                                            <XCircle className="h-4 w-4 mr-2" />
                                            {processing ? "Processing..." : "Reject"}
                                        </Button>
                                        <Button
                                            onClick={() => handleProcessRequest('approve')}
                                            disabled={processing}
                                            className="flex-1"
                                        >
                                            <CheckCircle className="h-4 w-4 mr-2" />
                                            {processing ? "Processing..." : "Approve & Apply"}
                                        </Button>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default TbrChangeRequests;