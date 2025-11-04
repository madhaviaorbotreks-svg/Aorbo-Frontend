import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Search, Filter, X, Loader2, ChevronDown, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { toast } from "sonner";
import { apiAdmin } from "@/lib/api";

const AdminTrekBatches = () => {
    const [cancellationData, setCancellationData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalCount: 0,
        limit: 10,
        hasNextPage: false,
        hasPrevPage: false,
    });
    const [expandedRows, setExpandedRows] = useState({
        companyInfo: {},
        trekDetails: {},
        bookingsDetails: {}
    });

    // Filter states
    const [filters, setFilters] = useState({
        customerName: '',
        trekName: '',
        amount: '',
        canId: '',
        status: 'all',
        search: ''
    });
    const [showFilters, setShowFilters] = useState(true);

    // Fetch batch cancellation data from API
    const fetchBatchCancellations = async (page = 1) => {
        try {
            setLoading(true);
            
            const response = await apiAdmin.getCancellationBookings({
                page: page,
                limit: pagination.limit,
                status: filters.status !== 'all' ? filters.status : undefined,
                customerName: filters.customerName || undefined,
                trekName: filters.trekName || undefined,
                canId: filters.canId || undefined,
                amount: filters.amount || undefined,
                search: filters.search || undefined,
            });
            
            if (response.success) {
                setCancellationData(response.data || []);
                if (response.pagination) {
                    setPagination({
                        currentPage: response.pagination.currentPage || page,
                        totalPages: response.pagination.totalPages || 1,
                        totalCount: response.pagination.totalCount || 0,
                        limit: response.pagination.limit || 10,
                        hasNextPage: response.pagination.hasNextPage || false,
                        hasPrevPage: response.pagination.hasPrevPage || false,
                    });
                }
            } else {
                console.error("Error fetching cancellations:", response.message);
                toast.error("Failed to fetch batch cancellation data");
            }
        } catch (error) {
            console.error("Error fetching batch cancellations:", error);
            toast.error("Failed to fetch batch cancellation data");
        } finally {
            setLoading(false);
        }
    };

    // Filter functions
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({
            ...prev,
            [key]: value
        }));
    };

    const clearFilters = () => {
        setFilters({
            customerName: '',
            trekName: '',
            amount: '',
            canId: '',
            status: 'all',
            search: ''
        });
    };

    // Toggle dropdown state
    const toggleDropdown = (type, rowId) => {
        setExpandedRows(prev => ({
            ...prev,
            [type]: {
                ...prev[type],
                [rowId]: !prev[type][rowId]
            }
        }));
    };

    // Apply filters when they change (with debounce)
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchBatchCancellations(1);
        }, 500); // Debounce for 500ms

        return () => clearTimeout(timeoutId);
    }, [filters]);

    // Load data on component mount
    useEffect(() => {
        fetchBatchCancellations(1);
    }, []);

    const getStatusBadge = (status) => {
        const statusConfig = {
            "confirmed": "bg-blue-100 text-blue-800",
            "processed": "bg-yellow-100 text-yellow-800", 
            "completed": "bg-green-100 text-green-800",
            "pending": "bg-orange-100 text-orange-800",
            "rejected": "bg-red-100 text-red-800",
            "approved": "bg-green-100 text-green-800",
        };
        
        // Capitalize first letter for display
        const displayStatus = status.charAt(0).toUpperCase() + status.slice(1);
        
        return (
            <Badge className={statusConfig[status] || "bg-gray-100 text-gray-800"}>
                {displayStatus}
            </Badge>
        );
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch (error) {
            return 'N/A';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="space-y-2">
                <h1 className="text-2xl font-bold mb-6">Trek Batches</h1>
                <p className="text-gray-600 text-base">View and manage batch cancellations</p>
            </div>

            {/* Filter Section */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="w-5 h-5" />
                            Filters
                        </CardTitle>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setShowFilters(!showFilters)}
                            >
                                {showFilters ? <X className="w-4 h-4 mr-2" /> : <Filter className="w-4 h-4 mr-2" />}
                                {showFilters ? 'Hide Filters' : 'Show Filters'}
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={clearFilters}
                            >
                                Clear All
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                {showFilters && (
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="search">Search</Label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                    <Input
                                        id="search"
                                        placeholder="Search all..."
                                        value={filters.search}
                                        onChange={(e) => handleFilterChange('search', e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="customerName">Customer Name</Label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                    <Input
                                        id="customerName"
                                        placeholder="Search customer..."
                                        value={filters.customerName}
                                        onChange={(e) => handleFilterChange('customerName', e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="trekName">Trek Name</Label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                    <Input
                                        id="trekName"
                                        placeholder="Search trek..."
                                        value={filters.trekName}
                                        onChange={(e) => handleFilterChange('trekName', e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="canId">CAN ID</Label>
                                <Input
                                    id="canId"
                                    placeholder="CAN-01"
                                    value={filters.canId}
                                    onChange={(e) => handleFilterChange('canId', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="amount">Amount</Label>
                                <Input
                                    id="amount"
                                    type="number"
                                    placeholder="₹5000"
                                    value={filters.amount}
                                    onChange={(e) => handleFilterChange('amount', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="status">Status</Label>
                                <Select
                                    value={filters.status}
                                    onValueChange={(value) => handleFilterChange('status', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="confirmed">Confirmed</SelectItem>
                                        <SelectItem value="processed">Processed</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                )}
            </Card>

            {/* Data Table Section */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Batch Cancellations</CardTitle>
                        <div className="text-sm text-gray-500">
                            Total: {pagination.totalCount} records
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin mr-2" />
                            <span>Loading batch cancellation data...</span>
                        </div>
                    ) : (
                        <>
                            <div className="rounded-md border overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Batch ID</TableHead>
                                            <TableHead>Vendor ID</TableHead>
                                            <TableHead>Company Info</TableHead>
                                            <TableHead>TBR ID</TableHead>
                                            <TableHead>Trek Details</TableHead>
                                            <TableHead>Bookings Details</TableHead>
                                            <TableHead>Booked Slots</TableHead>
                                            <TableHead>Cancellation Date</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Reason</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {cancellationData.length > 0 ? (
                                            cancellationData.map((item) => {
                                                const rowId = item.id;
                                                const isCompanyInfoOpen = expandedRows.companyInfo[rowId];
                                                const isTrekDetailsOpen = expandedRows.trekDetails[rowId];
                                                const isBookingsDetailsOpen = expandedRows.bookingsDetails[rowId];

                                                return (
                                                    <TableRow key={rowId}>
                                                        <TableCell className="font-medium">
                                                            {item.batch_id || 'N/A'}
                                                        </TableCell>
                                                        <TableCell>
                                                            {item.vendor_id || 'N/A'}
                                                        </TableCell>
                                                        <TableCell>
                                                            <Collapsible
                                                                open={isCompanyInfoOpen}
                                                                onOpenChange={() => toggleDropdown('companyInfo', rowId)}
                                                            >
                                                                <CollapsibleTrigger asChild>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        className="flex items-center gap-2 h-auto p-0 hover:bg-transparent"
                                                                    >
                                                                        <span className="text-sm font-medium">View Details</span>
                                                                        {isCompanyInfoOpen ? (
                                                                            <ChevronDown className="h-4 w-4" />
                                                                        ) : (
                                                                            <ChevronRight className="h-4 w-4" />
                                                                        )}
                                                                    </Button>
                                                                </CollapsibleTrigger>
                                                                <CollapsibleContent className="mt-2 space-y-1 text-sm">
                                                                    <div><span className="font-medium">Company Name:</span> {item.company_info?.company_name || 'N/A'}</div>
                                                                    <div><span className="font-medium">Contact Person:</span> {item.company_info?.contact_person || 'N/A'}</div>
                                                                    <div><span className="font-medium">Phone:</span> {item.company_info?.phone || 'N/A'}</div>
                                                                    <div><span className="font-medium">Email:</span> {item.company_info?.email || 'N/A'}</div>
                                                                </CollapsibleContent>
                                                            </Collapsible>
                                                        </TableCell>
                                                        <TableCell>
                                                            {item.tbr_id || 'N/A'}
                                                        </TableCell>
                                                        <TableCell>
                                                            <Collapsible
                                                                open={isTrekDetailsOpen}
                                                                onOpenChange={() => toggleDropdown('trekDetails', rowId)}
                                                            >
                                                                <CollapsibleTrigger asChild>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        className="flex items-center gap-2 h-auto p-0 hover:bg-transparent"
                                                                    >
                                                                        <span className="text-sm font-medium">View Details</span>
                                                                        {isTrekDetailsOpen ? (
                                                                            <ChevronDown className="h-4 w-4" />
                                                                        ) : (
                                                                            <ChevronRight className="h-4 w-4" />
                                                                        )}
                                                                    </Button>
                                                                </CollapsibleTrigger>
                                                                <CollapsibleContent className="mt-2 space-y-1 text-sm">
                                                                    <div><span className="font-medium">Trek Name:</span> {item.trek_details?.trek_name || 'N/A'}</div>
                                                                    <div><span className="font-medium">Trek ID:</span> {item.trek_details?.trek_id || 'N/A'}</div>
                                                                    <div><span className="font-medium">MTR ID:</span> {item.trek_details?.mtr_id || 'N/A'}</div>
                                                                </CollapsibleContent>
                                                            </Collapsible>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Collapsible
                                                                open={isBookingsDetailsOpen}
                                                                onOpenChange={() => toggleDropdown('bookingsDetails', rowId)}
                                                            >
                                                                <CollapsibleTrigger asChild>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        className="flex items-center gap-2 h-auto p-0 hover:bg-transparent"
                                                                    >
                                                                        <span className="text-sm font-medium">View Details</span>
                                                                        {isBookingsDetailsOpen ? (
                                                                            <ChevronDown className="h-4 w-4" />
                                                                        ) : (
                                                                            <ChevronRight className="h-4 w-4" />
                                                                        )}
                                                                    </Button>
                                                                </CollapsibleTrigger>
                                                                <CollapsibleContent className="mt-2 space-y-1 text-sm">
                                                                    <div><span className="font-medium">Total Bookings:</span> {item.bookings_details?.totalCount || 0}</div>
                                                                    <div className="max-w-xs">
                                                                        <span className="font-medium">Booking IDs:</span>
                                                                        <div className="mt-1 break-words">
                                                                            {item.bookings_details?.bookingIds?.join(', ') || 'N/A'}
                                                                        </div>
                                                                    </div>
                                                                </CollapsibleContent>
                                                            </Collapsible>
                                                        </TableCell>
                                                        <TableCell>
                                                            {item.booked_slots || 0}
                                                        </TableCell>
                                                        <TableCell>
                                                            {formatDate(item.cancellation_date)}
                                                        </TableCell>
                                                        <TableCell>
                                                            {getStatusBadge(item.status)}
                                                        </TableCell>
                                                        <TableCell className="max-w-xs">
                                                            <div className="break-words">
                                                                {item.reason || 'N/A'}
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                                                    No batch cancellation data found
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Pagination */}
                            {pagination.totalPages > 1 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-gray-500">
                                        Page {pagination.currentPage} of {pagination.totalPages}
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => fetchBatchCancellations(pagination.currentPage - 1)}
                                            disabled={!pagination.hasPrevPage || loading}
                                        >
                                            Previous
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => fetchBatchCancellations(pagination.currentPage + 1)}
                                            disabled={!pagination.hasNextPage || loading}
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
        </div>
    );
};

export default AdminTrekBatches;
