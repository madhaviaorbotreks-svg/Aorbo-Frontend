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
    Phone,
    Mail,
    Calendar,
    DollarSign,
    Loader2,
} from "lucide-react";
import { formatINR } from "@/lib/currency";
import { formatDateSafe } from "@/lib/date-utils";
import { vendorDisputesAPI } from "@/lib/api/vendorDisputes";
import { useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
// Removed toast import - vendors cannot perform actions that require notifications

export default function Disputes() {
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [selectedDispute, setSelectedDispute] = useState(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    // Removed escalate dialog state - vendors cannot escalate disputes
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const paramTrekId = searchParams.get("trekId");
    const paramCustomerId = searchParams.get("customerId");
    
    const queryClient = useQueryClient();

    // Fetch disputes data
    const { data: disputesData, isLoading, error } = useQuery({
        queryKey: ['disputes', { page, limit, status: statusFilter, priority: priorityFilter, search: searchTerm }],
        queryFn: () => vendorDisputesAPI.getAllDisputes({
            page,
            limit,
            status: statusFilter !== 'all' ? statusFilter : undefined,
            priority: priorityFilter !== 'all' ? priorityFilter : undefined,
            search: searchTerm || undefined
        }),
        refetchInterval: 30000, // Refetch every 30 seconds
    });

    // Note: Vendors can only view disputes, not update them
    // All status changes and escalations are handled by admins only

    const disputes = disputesData?.data?.disputes || [];
    const stats = disputesData?.data?.summary || {}; // Extract stats from disputes response
    const pagination = disputesData?.data?.pagination || {}; // Extract pagination info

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
                return <Badge variant="secondary">Closed</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    const getPriorityBadge = (priority) => {
        switch (priority) {
            case "high":
                return (
                    <Badge className="bg-red-100 text-red-800 border-red-200">
                        High
                    </Badge>
                );
            case "medium":
                return (
                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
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
                return <Badge variant="secondary">{priority}</Badge>;
        }
    };

    const exportToCSV = () => {
        const headers = [
            "Dispute ID",
            "Customer Name",
            "Phone",
            "Email",
            "Trek ID",
            "Trek Name",
            "Trek Date",
            "Issue Type",
            "Issue Category",
            "Description",
            "Status",
            "Priority",
            "Disputed Amount",
            "Created Date",
            "Resolution Notes",
        ];

        const csvData = disputes.map((dispute) => [
            dispute.dispute_id,
            dispute.name,
            dispute.phone_number,
            dispute.email,
            dispute.booking_info?.trek_id || 'N/A',
            dispute.booking_info?.trek_name || 'N/A',
            formatDateSafe(dispute.booking_info?.booking_date, "en-IN"),
            dispute.issue_type,
            dispute.issue_category || 'N/A',
            dispute.description || 'N/A',
            dispute.status,
            dispute.priority,
            dispute.disputed_amount ? formatINR(dispute.disputed_amount) : 'N/A',
            formatDateSafe(dispute.created_at, "en-IN"),
            dispute.resolution_notes || 'N/A',
        ]);

        const csvContent = [headers, ...csvData]
            .map((row) => row.map((field) => `"${field}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "disputes-export.csv";
        a.click();
        window.URL.revokeObjectURL(url);
    };

    // Note: All dispute management actions are restricted to admins only
    // Vendors can only view dispute information

    const openDisputeDialog = (dispute) => {
        setSelectedDispute(dispute);
        setIsDialogOpen(true);
    };

    // Use live stats data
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
                        Manage customer disputes and payment issues
                    </p>
                    <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-green-600" />
                            <span className="font-medium text-green-800">
                                Live System
                            </span>
                        </div>
                        <p className="text-green-700 mt-1">
                            Dispute management system is now live and fully functional with real-time data.
                        </p>
                    </div>
                </div>

                {/* Optional Banner */}
                {paramTrekId || paramCustomerId ? (
                    <div className="mb-4 text-sm text-muted-foreground">
                        {paramTrekId && (
                            <>
                                Filtered by Trek:{" "}
                                <span className="font-medium">
                                    {paramTrekId}
                                </span>
                                .{" "}
                            </>
                        )}
                        {paramCustomerId && (
                            <>
                                Filtered by Customer:{" "}
                                <span className="font-medium">
                                    {paramCustomerId}
                                </span>
                                .{" "}
                            </>
                        )}
                    </div>
                ) : null}

                {/* Summary Stats */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 mb-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Disputes
                            </CardTitle>
                            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {totalDisputes}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Open
                            </CardTitle>
                            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-yellow-600">
                                {openDisputes}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                In Progress
                            </CardTitle>
                            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">
                                {inProgressDisputes}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Escalated
                            </CardTitle>
                            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">
                                {escalatedDisputes}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Disputed Amount
                            </CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-lg font-bold">
                                ₹{totalDisputedAmount.toLocaleString()}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card className="mb-6">
                    <CardContent className="pt-6">
                        <div className="flex flex-wrap gap-4 items-center">
                            <div className="flex items-center gap-2">
                                <Search className="h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search disputes, customers, treks..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="w-64"
                                />
                            </div>

                            <Select
                                value={statusFilter}
                                onValueChange={setStatusFilter}
                            >
                                <SelectTrigger className="w-40">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Status
                                    </SelectItem>
                                    <SelectItem value="open">Open</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="in_progress">
                                        In Progress
                                    </SelectItem>
                                    <SelectItem value="resolved">
                                        Resolved
                                    </SelectItem>
                                    <SelectItem value="closed">
                                        Closed
                                    </SelectItem>
                                </SelectContent>
                            </Select>

                            <Select
                                value={priorityFilter}
                                onValueChange={setPriorityFilter}
                            >
                                <SelectTrigger className="w-40">
                                    <SelectValue placeholder="Priority" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Priority
                                    </SelectItem>
                                    <SelectItem value="high">High</SelectItem>
                                    <SelectItem value="medium">
                                        Medium
                                    </SelectItem>
                                    <SelectItem value="low">Low</SelectItem>
                                </SelectContent>
                            </Select>

                            <Button
                                variant="outline"
                                onClick={() => {
                                    setSearchTerm("");
                                    setStatusFilter("all");
                                    setPriorityFilter("all");
                                }}
                            >
                                <Filter className="h-4 w-4 mr-2" />
                                Clear Filters
                            </Button>

                            <Button onClick={exportToCSV} variant="outline">
                                <Download className="h-4 w-4 mr-2" />
                                Export CSV
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Disputes Table */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                        <CardTitle className="text-lg font-semibold">
                            All Disputes ({pagination.totalDisputes ?? disputes.length})
                        </CardTitle>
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
                                    {error.response?.data?.message || error.message}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse">
                                    <thead className="sticky top-0 bg-muted/50">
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
                                                    <p className="font-medium text-foreground">
                                                        {dispute.dispute_id}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {dispute.issue_type.replace('_', ' ').toUpperCase()}
                                                        {dispute.issue_category && ` - ${dispute.issue_category.replace('_', ' ')}`}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Created:{" "}
                                                        {formatDateSafe(
                                                            dispute.created_at,
                                                            "en-IN"
                                                        )}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div>
                                                    <p className="font-medium text-foreground">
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
                                                        {formatDateSafe(
                                                            dispute.booking_info?.booking_date,
                                                            "en-IN"
                                                        )}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Vendor: {dispute.booking_info?.vendor_name || 'N/A'}
                                                    </p>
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
                                                    {dispute.disputed_amount != null && !isNaN(parseFloat(dispute.disputed_amount)) ? (
                                                        <>
                                                            <p className="font-medium text-red-600">
                                                                {formatINR(parseFloat(dispute.disputed_amount))}
                                                            </p>
                                                            <p className="text-sm text-muted-foreground">Disputed Amount</p>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <p className="font-medium text-muted-foreground">—</p>
                                                            <p className="text-sm text-muted-foreground">Disputed Amount</p>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex gap-1 justify-center">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            openDisputeDialog(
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
                    <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <AlertTriangle className="h-5 w-5" />
                                Dispute Details - {selectedDispute?.dispute_id}
                            </DialogTitle>
                        </DialogHeader>
                        {selectedDispute && (
                            <div className="space-y-6">
                                {/* Customer & Trek Info */}
                                <div className="grid gap-4 md:grid-cols-2">
                                    <Card>
                                        <CardHeader className="pb-3">
                                            <CardTitle className="text-sm">
                                                Customer Information
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-2">
                                            <p className="font-medium">
                                                {selectedDispute.name}
                                            </p>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Phone className="h-3 w-3" />
                                                <span>
                                                    {selectedDispute.phone_number}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Mail className="h-3 w-3" />
                                                <span>
                                                    {selectedDispute.email}
                                                </span>
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                Customer ID: {selectedDispute.customer_info?.id || 'N/A'}
                                            </p>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader className="pb-3">
                                            <CardTitle className="text-sm">
                                                Trek Information
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-2">
                                            <p className="font-medium">
                                                {selectedDispute.booking_info?.trek_name || 'N/A'}
                                            </p>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Calendar className="h-3 w-3" />
                                                <span>
                                                    {formatDateSafe(
                                                        // FIX: Use trek_start_date (actual trek date from batch) — booking_date was booking.created_at which is the booking creation time, not the trek date
                                                        // Fallback to booking_date if trek_start_date is not available
                                                        selectedDispute.booking_info?.trek_start_date || selectedDispute.booking_info?.booking_date,
                                                        "en-IN"
                                                    )}
                                                </span>
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                Trek ID: {selectedDispute.booking_info?.trek_id || 'N/A'}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                Vendor: {selectedDispute.booking_info?.vendor_name || 'N/A'}
                                            </p>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Dispute Details */}
                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-sm">
                                            Dispute Information
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium">
                                                Issue Type:
                                            </span>
                                            <span className="text-sm">
                                                {selectedDispute.issue_type.replace('_', ' ').toUpperCase()}
                                            </span>
                                        </div>
                                        {selectedDispute.issue_category && (
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium">
                                                    Category:
                                                </span>
                                                <span className="text-sm">
                                                    {selectedDispute.issue_category.replace('_', ' ').toUpperCase()}
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium">
                                                Priority:
                                            </span>
                                            {getPriorityBadge(
                                                selectedDispute.priority
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium">
                                                Status:
                                            </span>
                                            {getStatusBadge(
                                                selectedDispute.status
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium">
                                                Disputed Amount:
                                            </span>
                                            <span className="text-sm font-bold text-red-600">
                                                {formatINR(selectedDispute.disputed_amount || 0)}
                                            </span>
                                        </div>
                                        {selectedDispute.description && (
                                            <div>
                                                <p className="text-sm font-medium mb-2">
                                                    Description:
                                                </p>
                                                <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded">
                                                    {selectedDispute.description}
                                                </p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Financial Details */}
                                <Card>
                                    <CardHeader className="pb-3">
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
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Original Booking Amount:
                                            </span>
                                            <span className="font-medium">
                                                {formatINR(selectedDispute.booking_info?.final_amount || 0)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Booking Date:
                                            </span>
                                            <span className="font-medium">
                                                {formatDateSafe(
                                                    selectedDispute.booking_info?.booking_date,
                                                    "en-IN"
                                                )}
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Resolution */}
                                {selectedDispute.resolution_notes && (
                                    <Card>
                                        <CardHeader className="pb-3">
                                            <CardTitle className="text-sm">
                                                Resolution Notes
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-sm text-muted-foreground bg-green-50 p-3 rounded">
                                                {selectedDispute.resolution_notes}
                                            </p>
                                        </CardContent>
                                    </Card>
                                )}

                                {/* Note: Action buttons removed for vendors - only admins can change dispute status */}
                                <div className="pt-4">
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                        <div className="flex items-center gap-2">
                                            <AlertTriangle className="h-4 w-4 text-blue-600" />
                                            <span className="text-sm font-medium text-blue-800">
                                                View Only Mode
                                            </span>
                                        </div>
                                        <p className="text-sm text-blue-700 mt-1">
                                            Vendors can only view dispute information. All status changes and escalations are handled by administrators.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Escalate Dialog removed - vendors cannot escalate disputes */}
            </main>
        </div>
    );
}
