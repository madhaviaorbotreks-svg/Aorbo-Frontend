import { useState, useMemo } from "react";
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
} from "lucide-react";
import { formatINR } from "@/lib/currency";
import { formatDateSafe } from "@/lib/date-utils";
import { mockDisputes } from "@/lib/mock-data";
import { useLocation } from "react-router-dom";

export default function Disputes() {
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [selectedDispute, setSelectedDispute] = useState(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const paramTrekId = searchParams.get("trekId");
    const paramCustomerId = searchParams.get("customerId");

    const baseDisputes = useMemo(() => {
        return mockDisputes.filter(
            (d) =>
                (!paramTrekId || d.trekId === paramTrekId) &&
                (!paramCustomerId || d.customerId === paramCustomerId)
        );
    }, [paramTrekId, paramCustomerId]);

    const filteredDisputes = useMemo(() => {
        return baseDisputes.filter((dispute) => {
            const matchesSearch =
                dispute.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                dispute.customerName
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||
                dispute.trekName
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||
                dispute.disputeReason
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase());

            const matchesStatus =
                statusFilter === "all" || dispute.status === statusFilter;
            const matchesPriority =
                priorityFilter === "all" || dispute.priority === priorityFilter;

            return matchesSearch && matchesStatus && matchesPriority;
        });
    }, [baseDisputes, searchTerm, statusFilter, priorityFilter]);

    const getStatusBadge = (status) => {
        switch (status) {
            case "open":
                return (
                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                        Open
                    </Badge>
                );
            case "in-progress":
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
            case "escalated":
                return (
                    <Badge className="bg-red-100 text-red-800 border-red-200">
                        Escalated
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
            "Dispute Reason",
            "Amount",
            "Paid Amount",
            "Disputed Amount",
            "Status",
            "Priority",
            "Created Date",
            "Assigned To",
            "Resolution",
        ];

        const csvData = filteredDisputes.map((dispute) => [
            dispute.id,
            dispute.customerName,
            dispute.customerPhone,
            dispute.customerEmail,
            dispute.trekId,
            dispute.trekName,
            formatDateSafe(dispute.trekDate, "en-IN"),
            dispute.disputeReason,
            dispute.amount,
            dispute.paidAmount,
            dispute.disputedAmount,
            dispute.status,
            dispute.priority,
            formatDateSafe(dispute.createdDate, "en-IN"),
            dispute.assignedTo,
            dispute.resolution,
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

    const openDisputeDialog = (dispute) => {
        setSelectedDispute(dispute);
        setIsDialogOpen(true);
    };

    // Calculate summary stats
    const totalDisputes = filteredDisputes.length;
    const openDisputes = filteredDisputes.filter(
        (d) => d.status === "open"
    ).length;
    const inProgressDisputes = filteredDisputes.filter(
        (d) => d.status === "in-progress"
    ).length;
    const escalatedDisputes = filteredDisputes.filter(
        (d) => d.status === "escalated"
    ).length;
    const totalDisputedAmount = filteredDisputes.reduce(
        (sum, d) => sum + d.disputedAmount,
        0
    );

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
                    <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-blue-600" />
                            <span className="font-medium text-blue-800">
                                Coming Soon
                            </span>
                        </div>
                        <p className="text-blue-700 mt-1">
                            Dispute management system is currently under
                            development and will be available soon.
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
                                    <SelectItem value="in-progress">
                                        In Progress
                                    </SelectItem>
                                    <SelectItem value="resolved">
                                        Resolved
                                    </SelectItem>
                                    <SelectItem value="escalated">
                                        Escalated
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
                            All Disputes ({filteredDisputes.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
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
                                    {filteredDisputes.map((dispute) => (
                                        <tr
                                            key={dispute.id}
                                            className="border-b hover:bg-muted/30 transition-colors"
                                        >
                                            <td className="p-4">
                                                <div>
                                                    <p className="font-medium text-foreground">
                                                        {dispute.id}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {dispute.disputeReason}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Created:{" "}
                                                        {formatDateSafe(
                                                            dispute.createdDate,
                                                            "en-IN"
                                                        )}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div>
                                                    <p className="font-medium text-foreground">
                                                        {dispute.customerName}
                                                    </p>
                                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                        <Phone className="h-3 w-3" />
                                                        <span>
                                                            {
                                                                dispute.customerPhone
                                                            }
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">
                                                        ID: {dispute.customerId}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div>
                                                    <p className="font-medium text-sm">
                                                        {dispute.trekName}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {dispute.trekId} •{" "}
                                                        {formatDateSafe(
                                                            dispute.trekDate,
                                                            "en-IN"
                                                        )}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Captain:{" "}
                                                        {dispute.captain}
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
                                                    <p className="font-medium text-red-600">
                                                        {formatINR(
                                                            dispute.disputedAmount
                                                        )}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        /{" "}
                                                        {formatINR(
                                                            dispute.amount
                                                        )}
                                                    </p>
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
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                    >
                                                        <Edit className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {filteredDisputes.length === 0 && (
                            <div className="text-center py-8">
                                <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                <p className="text-muted-foreground">
                                    No disputes found matching your filters.
                                </p>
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
                                Dispute Details - {selectedDispute?.id}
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
                                                {selectedDispute.customerName}
                                            </p>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Phone className="h-3 w-3" />
                                                <span>
                                                    {
                                                        selectedDispute.customerPhone
                                                    }
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Mail className="h-3 w-3" />
                                                <span>
                                                    {
                                                        selectedDispute.customerEmail
                                                    }
                                                </span>
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                ID: {selectedDispute.customerId}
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
                                                {selectedDispute.trekName}
                                            </p>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Calendar className="h-3 w-3" />
                                                <span>
                                                    {formatDateSafe(
                                                        selectedDispute.trekDate,
                                                        "en-IN"
                                                    )}
                                                </span>
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                ID: {selectedDispute.trekId}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                Captain:{" "}
                                                {selectedDispute.captain}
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
                                                Reason:
                                            </span>
                                            <span className="text-sm">
                                                {selectedDispute.disputeReason}
                                            </span>
                                        </div>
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
                                                Assigned To:
                                            </span>
                                            <span className="text-sm">
                                                {selectedDispute.assignedTo}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium mb-2">
                                                Description:
                                            </p>
                                            <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded">
                                                {
                                                    selectedDispute.disputeDescription
                                                }
                                            </p>
                                        </div>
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
                                                Trek Amount:
                                            </span>
                                            <span className="font-medium">
                                                {formatINR(
                                                    selectedDispute.amount
                                                )}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Paid Amount:
                                            </span>
                                            <span className="font-medium">
                                                {formatINR(
                                                    selectedDispute.paidAmount
                                                )}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Disputed Amount:
                                            </span>
                                            <span className="font-medium text-red-600">
                                                {formatINR(
                                                    selectedDispute.disputedAmount
                                                )}
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Resolution */}
                                {selectedDispute.resolution && (
                                    <Card>
                                        <CardHeader className="pb-3">
                                            <CardTitle className="text-sm">
                                                Resolution
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-sm text-muted-foreground bg-green-50 p-3 rounded">
                                                {selectedDispute.resolution}
                                            </p>
                                        </CardContent>
                                    </Card>
                                )}

                                {/* Action Buttons */}
                                <div className="flex gap-2 pt-4">
                                    <Button size="sm" className="flex-1">
                                        <CheckCircle className="h-4 w-4 mr-2" />
                                        Mark Resolved
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="flex-1 bg-transparent"
                                    >
                                        <Edit className="h-4 w-4 mr-2" />
                                        Update Status
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="flex-1 bg-transparent"
                                    >
                                        <XCircle className="h-4 w-4 mr-2" />
                                        Escalate
                                    </Button>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </main>
        </div>
    );
}
