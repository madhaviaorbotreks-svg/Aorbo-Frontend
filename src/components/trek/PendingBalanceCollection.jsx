import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import {
    Search,
    Filter,
    MapPin,
    Users,
    CreditCard,
    IndianRupee,
    Calendar,
    Phone,
    Mail,
    Check,
    Upload,
    RefreshCw,
    ChevronDown,
    X,
    AlertCircle,
    Clock,
    User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Label } from "@/components/ui/label";
import { apiVendor } from "@/lib/api";
import { cn } from "@/lib/utils";

// Helper function to format currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

// Helper function to format date
const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Invalid date";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

// Helper function to get payment status badge variant
const getPaymentStatusVariant = (status) => {
    switch (status) {
        case "completed":
            return "default"; // green
        case "partial":
            return "secondary"; // yellow
        case "pending":
            return "destructive"; // red
        default:
            return "secondary";
    }
};

const PendingBalanceCollection = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);

    // Filters state
    const [filters, setFilters] = useState({
        search: "",
        endDate: "",
        paymentStatus: "all",
    });

    // Pagination state
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalRecords: 0,
        hasMore: false,
    });

    // UI state
    const [sourceCitiesOpen, setSourceCitiesOpen] = useState(false);
    const [markAsPaidDialog, setMarkAsPaidDialog] = useState({
        isOpen: false,
        bookingId: null,
        customerName: "",
    });
    const [uploadEvidencePopup, setUploadEvidencePopup] = useState({
        isOpen: false,
        bookingId: null,
        customerName: "",
    });

    // Load data on component mount and filter changes
    useEffect(() => {
        loadPendingBalanceData();
    }, [filters, pagination.currentPage]);

    // Load initial dropdown data
    useEffect(() => {
        loadDestinations();
        loadCities();
    }, []);

    const loadPendingBalanceData = async () => {
        try {
            setLoading(true);

            const params = {
                search: filters.search,
                endDate: filters.endDate,
                paymentStatus: filters.paymentStatus,
                page: pagination.currentPage,
                limit: 10,
            };

            // Remove empty params and "all" values
            Object.keys(params).forEach((key) => {
                if (!params[key] || params[key] === "all") delete params[key];
            });

            console.log("🔍 Filter params being sent:", params);

            const response = await apiVendor.getPendingBalanceCollection(
                params
            );

            if (response.success) {
                setData(response.data.records);
                setPagination({
                    currentPage: response.data.currentPage,
                    totalPages: response.data.totalPages,
                    totalRecords: response.data.totalRecords,
                    hasMore: response.data.hasMore,
                });
            } else {
                throw new Error(
                    response.message || "Failed to fetch pending balance data"
                );
            }
        } catch (error) {
            toast.error("Failed to load pending balance data");
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    const loadDestinations = async () => {
        try {
            const response = await apiVendor.getDestinations();
            if (response.success) {
                setDestinations(response.data || []);
            }
        } catch (error) {}
    };

    const loadCities = async () => {
        try {
            const response = await apiVendor.getCities();
            if (response.success) {
                setCities(response.data || []);
            }
        } catch (error) {}
    };

    const handleFilterChange = (key, value) => {
        setFilters((prev) => ({
            ...prev,
            [key]: value,
        }));
        setPagination((prev) => ({ ...prev, currentPage: 1 }));
    };

    const handleSourceCityToggle = (cityId) => {
        setFilters((prev) => ({
            ...prev,
            sourceCities: prev.sourceCities.includes(cityId)
                ? prev.sourceCities.filter((id) => id !== cityId)
                : [...prev.sourceCities, cityId],
        }));
        setPagination((prev) => ({ ...prev, currentPage: 1 }));
    };

    const handleMarkAsPaidClick = (bookingId, customerName) => {
        // Open dialog box
        setMarkAsPaidDialog({
            isOpen: true,
            bookingId,
            customerName,
        });
    };

    const handleConfirmPaid = () => {
        // Static - just show success message
        toast.success(`Payment marked as paid for ${markAsPaidDialog.customerName}`);
        
        // Close dialog
        setMarkAsPaidDialog({
            isOpen: false,
            bookingId: null,
            customerName: "",
        });
    };

    const handleUploadEvidence = (bookingId, customerName) => {
        setUploadEvidencePopup({
            isOpen: true,
            bookingId,
            customerName,
        });
    };

    const handleEvidenceUploadSuccess = () => {
        // Static - just show success message
        toast.success(`Evidence uploaded successfully for ${uploadEvidencePopup.customerName}`);
        
        // Close dialog
        setUploadEvidencePopup({
            isOpen: false,
            bookingId: null,
            customerName: "",
        });
    };

    const clearFilters = () => {
        setFilters({
            search: "",
            endDate: "",
            paymentStatus: "all",
        });
        setPagination((prev) => ({ ...prev, currentPage: 1 }));
    };

    const getSelectedCityNames = () => {
        return ""; // No longer needed
    };

    return (
        <div className="space-y-6">
            {/* Filters Card */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Filter className="h-5 w-5" />
                        Filters
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* First Row: Search, End Date, Payment Status */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Search */}
                        <div className="space-y-2">
                            <Label
                                htmlFor="search"
                                className="text-sm font-medium"
                            >
                                Search
                            </Label>
                            <div className="relative">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <Input
                                    id="search"
                                    placeholder="Name, trek, TBR ID..."
                                    value={filters.search}
                                    onChange={(e) =>
                                        handleFilterChange(
                                            "search",
                                            e.target.value
                                        )
                                    }
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        {/* End Date */}
                        <div className="space-y-2">
                            <Label className="text-sm font-medium">
                                End Date
                            </Label>
                            <Input
                                type="date"
                                value={filters.endDate}
                                onChange={(e) =>
                                    handleFilterChange("endDate", e.target.value)
                                }
                            />
                    </div>

                        {/* Payment Status */}
                        <div className="space-y-2">
                            <Label className="text-sm font-medium">
                                Payment Status
                            </Label>
                            <Select
                                value={filters.paymentStatus}
                                onValueChange={(value) =>
                                    handleFilterChange("paymentStatus", value)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="All statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Statuses
                                    </SelectItem>
                                    <SelectItem value="partial">
                                        Partial
                                    </SelectItem>
                                    <SelectItem value="pending">
                                        Pending
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        </div>

                    {/* Second Row: Action Buttons */}
                    <div className="flex justify-end gap-2 pt-4 border-t">
                            <Button
                                variant="outline"
                                onClick={clearFilters}
                                className="flex items-center gap-2"
                            >
                                <X className="h-4 w-4" />
                                Clear
                            </Button>
                            <Button
                                onClick={loadPendingBalanceData}
                                disabled={loading}
                                className="flex items-center gap-2"
                            >
                                <RefreshCw
                                    className={cn(
                                        "h-4 w-4",
                                        loading && "animate-spin"
                                    )}
                                />
                                Refresh
                            </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Results Card */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <CreditCard className="h-5 w-5" />
                            Pending Balance Collection
                        </div>
                        <Badge variant="secondary">
                            {pagination.totalRecords} records
                        </Badge>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                            <p className="text-gray-600 ml-3">
                                Loading pending balance data...
                            </p>
                        </div>
                    ) : data.length > 0 ? (
                        <div className="space-y-4">
                            {/* Table */}
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="min-w-[200px]">
                                                Customer Details
                                            </TableHead>
                                            <TableHead className="min-w-[250px]">
                                                Trek Information
                                            </TableHead>
                                            <TableHead className="min-w-[150px] text-right">
                                                Paid / Total
                                            </TableHead>
                                            <TableHead className="min-w-[120px] text-right">
                                                Remaining
                                            </TableHead>
                                            <TableHead className="min-w-[120px]">
                                                End Time
                                            </TableHead>
                                            <TableHead className="min-w-[150px] text-center">
                                                Actions
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {Array.isArray(data) &&
                                            data.map((record) => (
                                                <TableRow
                                                    key={record.bookingId}
                                                >
                                                    <TableCell>
                                                        <div className="space-y-1">
                                                            <div className="font-medium flex items-center gap-2">
                                                                <User className="h-4 w-4 text-gray-500" />
                                                                {
                                                                    record.customerName
                                                                }
                                                            </div>
                                                            <div className="flex items-center gap-1 text-sm text-gray-600">
                                                                <Phone className="h-3 w-3" />
                                                                {
                                                                    record.customerPhone
                                                                }
                                                            </div>
                                                            <div className="flex items-center gap-1 text-sm text-gray-600">
                                                                <Mail className="h-3 w-3" />
                                                                {
                                                                    record.customerEmail
                                                                }
                                                            </div>
                                                            <div className="text-xs text-gray-500">
                                                                {
                                                                    record.totalTravelers
                                                                }{" "}
                                                                travelers
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="space-y-1">
                                                            <div className="font-medium">
                                                                {
                                                                    record.trekTitle
                                                                }
                                                            </div>
                                                            <div className="flex items-center gap-1 text-sm text-gray-600">
                                                                <MapPin className="h-3 w-3" />
                                                                {
                                                                    record.destination
                                                                }
                                                            </div>
                                                            <div className="text-sm text-gray-600">
                                                                TBR:{" "}
                                                                {record.tbrId}
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="space-y-1">
                                                            <div className="font-medium text-green-600">
                                                                {formatCurrency(
                                                                    record.paidAmount
                                                                )}
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                /{" "}
                                                                {formatCurrency(
                                                                    record.totalAmount
                                                                )}
                                                            </div>
                                                            <Badge
                                                                variant={getPaymentStatusVariant(
                                                                    record.paymentStatus
                                                                )}
                                                                className="text-xs"
                                                            >
                                                                {record.paymentStatus
                                                                    .charAt(0)
                                                                    .toUpperCase() +
                                                                    record.paymentStatus.slice(
                                                                        1
                                                                    )}
                                                            </Badge>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="font-medium text-red-600">
                                                            {formatCurrency(
                                                                record.remainingAmount
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-1 text-sm">
                                                            <Calendar className="h-3 w-3 text-gray-500" />
                                                            {formatDate(
                                                                record.endDate
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex gap-2 justify-center">
                                                            <Button
                                                                size="sm"
                                                                onClick={() =>
                                                                    handleMarkAsPaidClick(
                                                                        record.bookingId,
                                                                        record.customerName
                                                                    )
                                                                }
                                                                className="bg-green-600 hover:bg-green-700 text-white"
                                                            >
                                                                <Check className="h-3 w-3 mr-1" />
                                                                Mark as Paid
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() =>
                                                                    handleUploadEvidence(
                                                                        record.bookingId,
                                                                        record.customerName
                                                                    )
                                                                }
                                                            >
                                                                <Upload className="h-3 w-3 mr-1" />
                                                                Upload Evidence
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Pagination */}
                            {pagination.totalPages > 1 && (
                                <div className="flex items-center justify-between p-4 border-t bg-muted/30">
                                    <div className="text-sm text-gray-600">
                                        Page {pagination.currentPage} of{" "}
                                        {pagination.totalPages} ({pagination.totalRecords} total records)
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                setPagination((prev) => ({
                                                    ...prev,
                                                    currentPage:
                                                        prev.currentPage - 1,
                                                }))
                                            }
                                            disabled={
                                                pagination.currentPage === 1
                                            }
                                        >
                                            Previous
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                setPagination((prev) => ({
                                                    ...prev,
                                                    currentPage:
                                                        prev.currentPage + 1,
                                                }))
                                            }
                                            disabled={
                                                pagination.currentPage ===
                                                pagination.totalPages
                                            }
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <AlertCircle className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                            <p className="text-lg font-medium text-gray-500">
                                No pending balance collections found
                            </p>
                            <p className="text-sm text-gray-400">
                                Try adjusting your filters or check back later.
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Mark as Paid Confirmation Dialog */}
            {markAsPaidDialog.isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <h3 className="text-lg font-semibold mb-4">
                            Confirm Payment
                        </h3>
                        <p className="text-gray-700 mb-6">
                            Are you sure you want to mark the payment as paid for <strong>{markAsPaidDialog.customerName}</strong>?
                        </p>
                        <div className="flex gap-3 justify-end">
                            <Button
                                variant="outline"
                                onClick={() =>
                                    setMarkAsPaidDialog({
                        isOpen: false,
                        bookingId: null,
                        customerName: "",
                    })
                }
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleConfirmPaid}
                                className="bg-green-600 hover:bg-green-700 text-white"
                            >
                                <Check className="h-4 w-4 mr-2" />
                                Paid
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Upload Evidence Popup */}
            {uploadEvidencePopup.isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <h3 className="text-lg font-semibold mb-4">
                            Upload Payment Evidence
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Customer: <strong>{uploadEvidencePopup.customerName}</strong>
                        </p>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Select File (Image or PDF)
                                </label>
                                <input
                                    type="file"
                                    accept="image/*,.pdf"
                                    className="w-full border rounded px-3 py-2"
                                />
                            </div>
                            <div className="flex gap-2 justify-end">
                                <Button
                                    variant="outline"
                                    onClick={() =>
                                        setUploadEvidencePopup({
                                            isOpen: false,
                                            bookingId: null,
                                            customerName: "",
                                        })
                                    }
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleEvidenceUploadSuccess}
                                    className="bg-blue-600 hover:bg-blue-700"
                                >
                                    <Upload className="h-4 w-4 mr-2" />
                                    Upload
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PendingBalanceCollection;
