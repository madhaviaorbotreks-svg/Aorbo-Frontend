import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    AlertTriangle,
    Search,
    Filter,
    Download,
    Eye,
    Edit,
    CheckCircle,
    XCircle,
    Phone,
    Mail,
    Calendar,
    DollarSign,
    Loader2,
    Clock,
    Building2,
} from "lucide-react";
import { formatINR } from "@/lib/currency";
import { formatDateSafe } from "@/lib/date-utils";
import { disputesAPI } from "@/lib/api/disputes";
import { useLocation } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function AdminDisputes() {
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [selectedDispute, setSelectedDispute] = useState(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isEscalateDialogOpen, setIsEscalateDialogOpen] = useState(false);
    const [disputedAmount, setDisputedAmount] = useState("");
    const [page, setPage] = useState(1);
    const [limit] = useState(10);

    const queryClient = useQueryClient();

    // Fetch disputes data with vendor filtering
    const { data: disputesData, isLoading, error } = useQuery({
        queryKey: ['admin-disputes', { page, limit, status: statusFilter, priority: priorityFilter, search: searchTerm }],
        queryFn: () => disputesAPI.getAllDisputes({
            page,
            limit,
            status: statusFilter !== 'all' ? statusFilter : undefined,
            priority: priorityFilter !== 'all' ? priorityFilter : undefined,
            search: searchTerm || undefined
        }),
        refetchInterval: 30000, // Refetch every 30 seconds
    });

    // Fetch dispute stats
    const { data: statsData } = useQuery({
        queryKey: ['admin-dispute-stats'],
        queryFn: disputesAPI.getDisputeStats,
        refetchInterval: 60000, // Refetch every minute
    });

    // Update dispute mutation
    const updateDisputeMutation = useMutation({
        mutationFn: ({ id, data }) => disputesAPI.updateDispute(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-disputes'] });
            queryClient.invalidateQueries({ queryKey: ['admin-dispute-stats'] });
            toast.success("Dispute updated successfully");
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || "Failed to update dispute");
        }
    });

    const disputes = disputesData?.data?.disputes || [];
    const stats = statsData?.data || {}; // Extract data from the response

    const getStatusBadge = (status) => {
        switch (status) {
            case "open":
                return (
                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                        Open
                    </Badge>
                );
            case "pending":
                return (
                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                        Pending
                    </Badge>
                );
            case "in_progress":
                return (
                    <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                        In Progress
                    </Badge>
                );
            case "resolved":
                return (
                    <Badge className="bg-green-100 text-green-800 border-green-200">
                        Resolved
                    </Badge>
                );
            case "closed":
                return (
                    <Badge className="bg-gray-100 text-gray-800 border-gray-200">
                        Closed
                    </Badge>
                );
            default:
                return (
                    <Badge className="bg-gray-100 text-gray-800 border-gray-200">
                        {status}
                    </Badge>
                );
        }
    };

    const getPriorityBadge = (priority) => {
        switch (priority) {
            case "urgent":
                return (
                    <Badge className="bg-red-100 text-red-800 border-red-200">
                        Urgent
                    </Badge>
                );
            case "high":
                return (
                    <Badge className="bg-orange-100 text-orange-800 border-orange-200">
                        High
                    </Badge>
                );
            case "medium":
                return (
                    <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                        Medium
                    </Badge>
                );
            case "low":
                return (
                    <Badge className="bg-green-100 text-green-800 border-green-200">
                        Low
                    </Badge>
                );
            default:
                return (
                    <Badge className="bg-gray-100 text-gray-800 border-gray-200">
                        {priority}
                    </Badge>
                );
        }
    };

    const handleUpdateDispute = (id, data) => {
        updateDisputeMutation.mutate({ id, data });
    };

    const handleMarkResolved = (disputeId) => {
        handleUpdateDispute(disputeId, { status: 'resolved' });
    };

    const handleMarkInProgress = (disputeId) => {
        handleUpdateDispute(disputeId, { status: 'in_progress' });
    };

    const handleEscalate = (disputeId) => {
        setIsEscalateDialogOpen(true);
    };

    const handleEscalateConfirm = () => {
        if (!disputedAmount || isNaN(parseFloat(disputedAmount))) {
            toast.error("Please enter a valid disputed amount");
            return;
        }
        
        handleUpdateDispute(selectedDispute.id, { 
            priority: 'urgent',
            disputed_amount: parseFloat(disputedAmount)
        });
        
        setIsEscalateDialogOpen(false);
        setDisputedAmount("");
    };

    const handleEscalateCancel = () => {
        setIsEscalateDialogOpen(false);
        setDisputedAmount("");
    };

    const handleViewDispute = (dispute) => {
        setSelectedDispute(dispute);
        setIsDialogOpen(true);
    };

    const handleClearFilters = () => {
        setSearchTerm("");
        setStatusFilter("all");
        setPriorityFilter("all");
    };

    const exportToCSV = () => {
        const headers = [
            "Dispute ID",
            "Name",
            "Email",
            "Phone",
            "Issue Type",
            "Issue Category",
            "Description",
            "Status",
            "Priority",
            "Disputed Amount",
            "Vendor Name",
            "Created Date",
            "Assigned To",
            "Resolution Notes",
        ];

        const csvData = disputes.map((dispute) => [
            dispute.dispute_id,
            dispute.name,
            dispute.email,
            dispute.phone_number,
            dispute.issue_type,
            dispute.issue_category || 'N/A',
            dispute.description || 'N/A',
            dispute.status,
            dispute.priority,
            dispute.disputed_amount ? formatINR(dispute.disputed_amount) : 'N/A',
            dispute.booking_info?.vendor_name || 'N/A',
            formatDateSafe(dispute.created_at, "en-IN"),
            dispute.assigned_to?.name || 'Unassigned',
            dispute.resolution_notes || 'N/A',
        ]);

        const csvContent = [headers, ...csvData]
            .map(row => row.map(field => `"${field}"`).join(','))
            .join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `admin-disputes-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    };

    // Use live stats data - now properly extracting from the nested data object
    const totalDisputes = stats.total || 0;
    const openDisputes = stats.open || 0;
    const inProgressDisputes = stats.inProgress || 0;
    const escalatedDisputes = stats.escalated || 0;
    const totalDisputedAmount = stats.disputedAmount || 0;

    return (
        <div className="min-h-screen bg-background">
            <main className="container mx-auto px-4 py-8">
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-foreground mb-2">
                        Disputes Management
                    </h2>
                    <p className="text-muted-foreground">
                        Manage customer disputes and payment issues across all vendors
                    </p>
                </div>

                {/* Live System Status */}
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        <span className="text-green-800 font-medium">
                            Live System: Dispute management system is now live and fully functional with real-time data.
                        </span>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Total Disputes
                                    </p>
                                    <p className="text-2xl font-bold">{totalDisputes}</p>
                                </div>
                                <AlertTriangle className="h-8 w-8 text-muted-foreground" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Open
                                    </p>
                                    <p className="text-2xl font-bold">{openDisputes}</p>
                                </div>
                                <div className="h-3 w-3 bg-yellow-500 rounded-full"></div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        In Progress
                                    </p>
                                    <p className="text-2xl font-bold">{inProgressDisputes}</p>
                                </div>
                                <div className="h-3 w-3 bg-blue-500 rounded-full"></div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Escalated
                                    </p>
                                    <p className="text-2xl font-bold">{escalatedDisputes}</p>
                                </div>
                                <div className="h-3 w-3 bg-red-500 rounded-full"></div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Disputed Amount
                                    </p>
                                    <p className="text-2xl font-bold">{formatINR(totalDisputedAmount)}</p>
                                </div>
                                <DollarSign className="h-8 w-8 text-muted-foreground" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Search and Filters */}
                <Card className="mb-6">
                    <CardContent className="p-6">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                                    <Input
                                        placeholder="Search disputes, customers, treks..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            </div>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="w-full sm:w-40">
                                    <SelectValue placeholder="All Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="open">Open</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="in_progress">In Progress</SelectItem>
                                    <SelectItem value="resolved">Resolved</SelectItem>
                                    <SelectItem value="closed">Closed</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                                <SelectTrigger className="w-full sm:w-40">
                                    <SelectValue placeholder="All Priority" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Priority</SelectItem>
                                    <SelectItem value="low">Low</SelectItem>
                                    <SelectItem value="medium">Medium</SelectItem>
                                    <SelectItem value="high">High</SelectItem>
                                    <SelectItem value="urgent">Urgent</SelectItem>
                                </SelectContent>
                            </Select>
                            <Button variant="outline" onClick={handleClearFilters}>
                                <Filter className="h-4 w-4 mr-2" />
                                Clear Filters
                            </Button>
                            <Button variant="outline" onClick={exportToCSV}>
                                <Download className="h-4 w-4 mr-2" />
                                Export CSV
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Disputes Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>All Disputes ({disputes.length})</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <div className="flex items-center justify-center py-8">
                                <Loader2 className="h-8 w-8 animate-spin" />
                                <span className="ml-2">Loading disputes...</span>
                            </div>
                        ) : error ? (
                            <div className="text-center py-8">
                                <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                                <p className="text-red-600">Failed to load disputes</p>
                                <p className="text-sm text-muted-foreground mt-2">
                                    {error.message}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-left p-4 font-medium">
                                                Dispute Details
                                            </th>
                                            <th className="text-left p-4 font-medium">
                                                Customer
                                            </th>
                                            <th className="text-left p-4 font-medium">
                                                Trek Info
                                            </th>
                                            <th className="text-left p-4 font-medium">
                                                Vendor
                                            </th>
                                            <th className="text-center p-4 font-medium">
                                                Priority
                                            </th>
                                            <th className="text-center p-4 font-medium">
                                                Status
                                            </th>
                                            <th className="text-right p-4 font-medium">
                                                Amount
                                            </th>
                                            <th className="text-center p-4 font-medium">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {disputes.map((dispute) => (
                                        <tr
                                            key={dispute.id}
                                            className="border-b hover:bg-muted/30 transition-colors"
                                        >
                                            <td className="p-4">
                                                <div>
                                                    <p className="font-medium">
                                                        {dispute.dispute_id}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {dispute.issue_type?.replace('_', ' ').toUpperCase()}
                                                        {dispute.issue_category && ` - ${dispute.issue_category}`}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Created: {formatDateSafe(dispute.created_at, "en-IN")}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div>
                                                    <p className="font-medium">
                                                        {dispute.name}
                                                    </p>
                                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                        <Phone className="h-3 w-3" />
                                                        <span>
                                                            {dispute.phone_number}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">
                                                        {dispute.email}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div>
                                                    <p className="font-medium text-sm">
                                                        {dispute.booking_info?.trek_name || 'N/A'}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {dispute.booking_info?.trek_id || 'N/A'} •{" "}
                                                        {formatDateSafe(dispute.booking_info?.booking_date, "en-IN")}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <Building2 className="h-4 w-4 text-muted-foreground" />
                                                    <span className="text-sm font-medium">
                                                        {dispute.booking_info?.vendor_name || 'N/A'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="p-4 text-center">
                                                {getPriorityBadge(
                                                    dispute.priority
                                                )}
                                            </td>
                                            <td className="p-4 text-center">
                                                {getStatusBadge(dispute.status)}
                                            </td>
                                            <td className="p-4 text-right">
                                                <div>
                                                    {(() => {
                                                        // If status is resolved, show favour_amount, otherwise show disputed_amount
                                                        const amountToShow = dispute.status === 'resolved' 
                                                            ? dispute.favour_amount 
                                                            : dispute.disputed_amount;
                                                        
                                                        if (amountToShow != null && !isNaN(parseFloat(amountToShow))) {
                                                            return (
                                                                <p className="font-medium text-red-600">
                                                                    {formatINR(parseFloat(amountToShow))}
                                                                </p>
                                                            );
                                                        } else {
                                                            return (
                                                                <p className="font-medium text-muted-foreground">—</p>
                                                            );
                                                        }
                                                    })()}
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex gap-1 justify-center">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            handleViewDispute(
                                                                dispute
                                                            )
                                                        }
                                                    >
                                                        <Eye className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            
                            {disputes.length === 0 && (
                                <div className="text-center py-8">
                                    <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground">
                                        No disputes found matching your filters.
                                    </p>
                                </div>
                            )}
                        </div>
                        )}
                    </CardContent>
                </Card>

                {/* Dispute Detail Dialog */}
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <AlertTriangle className="h-5 w-5 text-orange-500" />
                                Dispute Details - {selectedDispute?.dispute_id}
                            </DialogTitle>
                        </DialogHeader>
                        {selectedDispute && (
                            <div className="space-y-6">
                                {/* Customer Information */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-sm">
                                            Customer Information
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Name:
                                            </span>
                                            <span className="font-medium">
                                                {selectedDispute.name}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Email:
                                            </span>
                                            <span className="font-medium">
                                                {selectedDispute.email}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Phone:
                                            </span>
                                            <span className="font-medium">
                                                {selectedDispute.phone_number}
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Booking Information */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-sm">
                                            Booking Information
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Trek:
                                            </span>
                                            <span className="font-medium">
                                                {selectedDispute.booking_info?.trek_name || 'N/A'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Trek ID:
                                            </span>
                                            <span className="font-medium">
                                                {selectedDispute.booking_info?.trek_id || 'N/A'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Vendor:
                                            </span>
                                            <span className="font-medium">
                                                {selectedDispute.booking_info?.vendor_name || 'N/A'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Booking Date:
                                            </span>
                                            <span className="font-medium">
                                                {formatDateSafe(selectedDispute.booking_info?.booking_date, "en-IN")}
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Issue Details */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-sm">
                                            Issue Details
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Issue Type:
                                            </span>
                                            <span className="font-medium">
                                                {selectedDispute.issue_type?.replace('_', ' ').toUpperCase()}
                                            </span>
                                        </div>
                                        {selectedDispute.issue_category && (
                                            <div className="flex justify-between">
                                                <span className="text-sm text-muted-foreground">
                                                    Category:
                                                </span>
                                                <span className="font-medium">
                                                    {selectedDispute.issue_category}
                                                </span>
                                            </div>
                                        )}
                                        {selectedDispute.disputed_amount != null && !isNaN(parseFloat(selectedDispute.disputed_amount)) && (
                                            <div className="flex justify-between">
                                                <span className="text-sm text-muted-foreground">
                                                    Disputed Amount:
                                                </span>
                                                <span className="font-medium text-red-600">
                                                    {formatINR(parseFloat(selectedDispute.disputed_amount))}
                                                </span>
                                            </div>
                                        )}
                                        {selectedDispute.description && (
                                            <div className="mt-3">
                                                <span className="text-sm text-muted-foreground">
                                                    Description:
                                                </span>
                                                <p className="mt-1 text-sm bg-muted p-3 rounded">
                                                    {selectedDispute.description}
                                                </p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Financial Details */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-sm">
                                            Financial Details
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                {selectedDispute.disputed_amount ? 'Disputed Amount:' : 'Booking Amount:'}
                                            </span>
                                            <span className="font-medium">
                                                {formatINR(
                                                    selectedDispute.disputed_amount || selectedDispute.booking_info?.final_amount || 0
                                                )}
                                            </span>
                                        </div>
                                        {selectedDispute.disputed_amount && (
                                            <div className="flex justify-between">
                                                <span className="text-sm text-muted-foreground">
                                                    Original Booking Amount:
                                                </span>
                                                <span className="font-medium">
                                                    {formatINR(selectedDispute.booking_info?.final_amount || 0)}
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Booking Date:
                                            </span>
                                            <span className="font-medium">
                                                {formatDateSafe(selectedDispute.booking_info?.booking_date, "en-IN")}
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Status Information */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-sm">
                                            Status Information
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Current Status:
                                            </span>
                                            <div>
                                                {getStatusBadge(selectedDispute.status)}
                                            </div>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Priority:
                                            </span>
                                            <div>
                                                {getPriorityBadge(selectedDispute.priority)}
                                            </div>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Created:
                                            </span>
                                            <span className="font-medium">
                                                {formatDateSafe(selectedDispute.created_at, "en-IN")}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Last Updated:
                                            </span>
                                            <span className="font-medium">
                                                {formatDateSafe(selectedDispute.updated_at, "en-IN")}
                                            </span>
                                        </div>
                                        {selectedDispute.resolved_at && (
                                            <div className="flex justify-between">
                                                <span className="text-sm text-muted-foreground">
                                                    Resolved:
                                                </span>
                                                <span className="font-medium">
                                                    {formatDateSafe(selectedDispute.resolved_at, "en-IN")}
                                                </span>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Action Buttons */}
                                <div className="flex gap-2 pt-4">
                                    <Button 
                                        size="sm" 
                                        variant="outline"
                                        className="flex-1"
                                        onClick={() => handleMarkInProgress(selectedDispute.id)}
                                        disabled={updateDisputeMutation.isPending || selectedDispute.status === 'in_progress'}
                                    >
                                        <Clock className="h-4 w-4 mr-2" />
                                        Mark as In Progress
                                    </Button>
                                    <Button 
                                        size="sm" 
                                        className="flex-1"
                                        onClick={() => handleMarkResolved(selectedDispute.id)}
                                        disabled={updateDisputeMutation.isPending || selectedDispute.status === 'resolved'}
                                    >
                                        <CheckCircle className="h-4 w-4 mr-2" />
                                        Mark Resolved
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="flex-1 bg-transparent"
                                        onClick={() => handleEscalate(selectedDispute.id)}
                                        disabled={updateDisputeMutation.isPending || selectedDispute.priority === 'urgent'}
                                    >
                                        <XCircle className="h-4 w-4 mr-2" />
                                        Escalate
                                    </Button>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Escalate Dialog */}
                <Dialog open={isEscalateDialogOpen} onOpenChange={setIsEscalateDialogOpen}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <XCircle className="h-5 w-5 text-red-500" />
                                Escalate Dispute
                            </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-muted-foreground mb-2">
                                    Please enter the disputed amount for this escalation:
                                </p>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Disputed Amount (₹)</label>
                                    <Input
                                        type="number"
                                        placeholder="Enter disputed amount"
                                        value={disputedAmount}
                                        onChange={(e) => setDisputedAmount(e.target.value)}
                                        min="0"
                                        step="0.01"
                                    />
                                </div>
                            </div>
                            
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                <div className="flex items-center gap-2">
                                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                                    <span className="text-sm font-medium text-yellow-800">
                                        Escalation Notice
                                    </span>
                                </div>
                                <p className="text-sm text-yellow-700 mt-1">
                                    Escalating this dispute will change its priority to "urgent" and may require immediate attention.
                                </p>
                            </div>

                            <div className="flex gap-2 pt-4">
                                <Button
                                    variant="outline"
                                    className="flex-1"
                                    onClick={handleEscalateCancel}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    className="flex-1 bg-red-600 hover:bg-red-700"
                                    onClick={handleEscalateConfirm}
                                    disabled={updateDisputeMutation.isPending}
                                >
                                    {updateDisputeMutation.isPending ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Escalating...
                                        </>
                                    ) : (
                                        <>
                                            <XCircle className="h-4 w-4 mr-2" />
                                            Escalate
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </main>
        </div>
    );
}
