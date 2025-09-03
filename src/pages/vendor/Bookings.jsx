import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
    Search,
    Filter,
    Calendar,
    Edit,
    Eye,
    Loader2,
    Download,
    RefreshCw,
    Users,
    CheckCircle,
    Clock,
    MoreHorizontal,
    User,
    Phone,
    Mail,
    Plus,
    CreditCard,
    TrendingUp,
    TrendingDown,
    MessageSquare,
    FileText,
    AlertCircle,
    CheckCircle2,
    XCircle,
    Clock4,
    BarChart3,
    Filter as FilterIcon,
    CalendarDays,
    ChevronDown,
    ChevronUp,
    ArrowUpDown,
    Eye as EyeIcon,
    MessageCircle,
    Share2,
    Copy,
    Trash2,
    BookOpen,
    Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { apiVendor } from "@/lib/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { StatCard } from "@/components/ui/stat-card";
import { DashboardHeader } from "@/components/ui/dashboard-header";

// Utility functions for status badges
const getStatusBadgeVariant = (status) => {
    switch (status?.toLowerCase()) {
        case "confirmed":
            return "default";
        case "pending":
            return "secondary";
        case "cancelled":
            return "destructive";
        case "completed":
            return "outline";
        default:
            return "secondary";
    }
};

const getPaymentBadgeVariant = (status) => {
    switch (status?.toLowerCase()) {
        case "completed":
            return "default";
        case "pending":
            return "secondary";
        case "refunded":
            return "outline";
        case "failed":
            return "destructive";
        default:
            return "secondary";
    }
};

const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
        case "confirmed":
            return <CheckCircle2 className="h-4 w-4 text-green-600" />;
        case "pending":
            return <Clock4 className="h-4 w-4 text-yellow-600" />;
        case "cancelled":
            return <XCircle className="h-4 w-4 text-red-600" />;
        case "completed":
            return <CheckCircle className="h-4 w-4 text-blue-600" />;
        default:
            return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
};

const Bookings = () => {
    // State for bookings and analytics
    const [bookings, setBookings] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [treks, setTreks] = useState([]);
    const [customers, setCustomers] = useState([]);

    // Loading states
    const [isLoading, setIsLoading] = useState(false);
    const [analyticsLoading, setAnalyticsLoading] = useState(false);
    const [treksLoading, setTreksLoading] = useState(false);
    const [customersLoading, setCustomersLoading] = useState(false);
    const [existingTravelers, setExistingTravelers] = useState([]);

    // Filter states
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [dateRange, setDateRange] = useState({ start: "", end: "" });
    const [trekFilter, setTrekFilter] = useState("all");
    const [customerFilter, setCustomerFilter] = useState("all");

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalBookings, setTotalBookings] = useState(0);
    const [pageSize, setPageSize] = useState(10);

    // Dialog states
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false);
    const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
    const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
    const [isCancellationDialogOpen, setIsCancellationDialogOpen] =
        useState(false);

    // Form states
    const [statusUpdate, setStatusUpdate] = useState({ status: "", notes: "" });
    const [paymentUpdate, setPaymentUpdate] = useState({
        method: "",
        amount: "",
        notes: "",
    });
    const [cancellationReason, setCancellationReason] = useState("");

    // Fetch bookings data
    const fetchBookings = async () => {
        try {
            setIsLoading(true);

            const params = {
                page: currentPage,
                limit: pageSize,
                search: searchTerm,
                status: statusFilter !== "all" ? statusFilter : "",
                trek_id: trekFilter !== "all" ? trekFilter : "",
                customer_id: customerFilter !== "all" ? customerFilter : "",
                start_date: dateRange.start,
                end_date: dateRange.end,
            };

            const response = await apiVendor.getBookings(params);

            if (response.success) {
                setBookings(response.bookings);
                setTotalPages(response.totalPages);
                setTotalBookings(response.totalCount);
            } else {
                throw new Error(response.message || "Failed to fetch bookings");
            }
        } catch (error) {
            console.error("Bookings fetch error:", error);
            toast.error("Failed to load bookings");
        } finally {
            setIsLoading(false);
        }
    };

    // Fetch analytics data
    const fetchAnalytics = async () => {
        try {
            setAnalyticsLoading(true);

            const response = await apiVendor.getBookingAnalytics();

            if (response.success) {
                setAnalytics(response.data);
            } else {
                throw new Error(
                    response.message || "Failed to fetch analytics"
                );
            }
        } catch (error) {
            console.error("Analytics fetch error:", error);
            toast.error("Failed to load analytics");
        } finally {
            setAnalyticsLoading(false);
        }
    };

    // Fetch treks for filter
    const fetchTreks = async () => {
        try {
            setTreksLoading(true);

            const response = await apiVendor.getTreks();

            if (response.success) {
                setTreks(response.data.treks || []);
            } else {
                throw new Error(response.message || "Failed to fetch treks");
            }
        } catch (error) {
            console.error("Treks fetch error:", error);
        } finally {
            setTreksLoading(false);
        }
    };

    // Fetch customers for filter
    const fetchCustomers = async () => {
        try {
            setCustomersLoading(true);

            const response = await apiVendor.getCustomers();

            if (response.success) {
                setCustomers(response.data.customers || []);
            } else {
                throw new Error(
                    response.message || "Failed to fetch customers"
                );
            }
        } catch (error) {
            console.error("Customers fetch error:", error);
        } finally {
            setCustomersLoading(false);
        }
    };

    // Update booking status
    const updateBookingStatus = async () => {
        try {
            if (!selectedBooking || !statusUpdate.status) {
                toast.error("Please select a status");
                return;
            }

            const response = await apiVendor.updateBookingStatus(
                selectedBooking.id,
                statusUpdate.status
            );

            if (response.success) {
                toast.success("Booking status updated successfully");
                setIsStatusDialogOpen(false);
                setStatusUpdate({ status: "", notes: "" });
                fetchBookings(); // Refresh data
            } else {
                throw new Error(
                    response.message || "Failed to update booking status"
                );
            }
        } catch (error) {
            console.error("Status update error:", error);
            toast.error("Failed to update booking status");
        }
    };

    // Process payment
    const processPayment = async () => {
        try {
            if (
                !selectedBooking ||
                !paymentUpdate.method ||
                !paymentUpdate.amount
            ) {
                toast.error("Please fill all required fields");
                return;
            }

            const response = await apiVendor.post(
                `/bookings/${selectedBooking.id}/payment`,
                {
                    method: paymentUpdate.method,
                    amount: parseFloat(paymentUpdate.amount),
                    notes: paymentUpdate.notes,
                }
            );

            if (response.success) {
                toast.success("Payment processed successfully");
                setIsPaymentDialogOpen(false);
                setPaymentUpdate({ method: "", amount: "", notes: "" });
                fetchBookings(); // Refresh data
            } else {
                throw new Error(
                    response.message || "Failed to process payment"
                );
            }
        } catch (error) {
            console.error("Payment processing error:", error);
            toast.error("Failed to process payment");
        }
    };

    // Cancel booking
    const cancelBooking = async () => {
        try {
            if (!selectedBooking || !cancellationReason) {
                toast.error("Please provide a cancellation reason");
                return;
            }

            const response = await apiVendor.post(
                `/bookings/${selectedBooking.id}/cancel`,
                {
                    reason: cancellationReason,
                }
            );

            if (response.success) {
                toast.success("Booking cancelled successfully");
                setIsCancellationDialogOpen(false);
                setCancellationReason("");
                fetchBookings(); // Refresh data
            } else {
                throw new Error(response.message || "Failed to cancel booking");
            }
        } catch (error) {
            console.error("Booking cancellation error:", error);
            toast.error("Failed to cancel booking");
        }
    };

    // Load data on component mount
    useEffect(() => {
        fetchBookings();
        fetchAnalytics();
        fetchTreks();
        fetchCustomers();
    }, []);

    // Refetch bookings when filters change
    useEffect(() => {
        if (currentPage === 1) {
            fetchBookings();
        } else {
            setCurrentPage(1);
        }
    }, [searchTerm, statusFilter, trekFilter, customerFilter, dateRange]);

    // Refetch bookings when page changes
    useEffect(() => {
        fetchBookings();
    }, [currentPage, pageSize]);

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 0,
        }).format(amount);
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return format(new Date(dateString), "dd MMM yyyy");
    };

    // Format date time
    const formatDateTime = (dateString) => {
        if (!dateString) return "N/A";
        return format(new Date(dateString), "dd MMM yyyy HH:mm");
    };

    return (
        <div className="space-y-6">
            <DashboardHeader
                title="Bookings"
                description="Manage and track all your trek bookings"
                actions={
                    <div className="flex space-x-2">
                        <Button
                            variant="outline"
                            onClick={fetchBookings}
                            disabled={isLoading}
                        >
                            <RefreshCw
                                className={`mr-2 h-4 w-4 ${
                                    isLoading ? "animate-spin" : ""
                                }`}
                            />
                            Refresh
                        </Button>
                        <Button>
                            <Download className="mr-2 h-4 w-4" />
                            Export
                        </Button>
                    </div>
                }
            />

            {/* Analytics Cards */}
            {analytics && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        title="Total Bookings"
                        value={analytics.summary?.total_bookings || 0}
                        icon={BookOpen}
                        trend={analytics.summary?.booking_growth || 0}
                        trendLabel="vs last month"
                    />
                    <StatCard
                        title="Confirmed Bookings"
                        value={analytics.summary?.confirmed_bookings || 0}
                        icon={CheckCircle}
                        trend={analytics.summary?.confirmation_rate || 0}
                        trendLabel="confirmation rate"
                    />
                    <StatCard
                        title="Total Revenue"
                        value={formatCurrency(
                            analytics.summary?.total_revenue || 0
                        )}
                        icon={() => <span className="text-lg font-semibold">₹</span>}
                        trend={analytics.summary?.revenue_growth || 0}
                        trendLabel="vs last month"
                    />
                    <StatCard
                        title="Average Booking Value"
                        value={formatCurrency(
                            analytics.summary?.average_booking_value || 0
                        )}
                        icon={BarChart3}
                        trend={analytics.summary?.value_growth || 0}
                        trendLabel="vs last month"
                    />
                </div>
            )}

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                        <Filter className="h-5 w-5" />
                        <span>Filters</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="search">Search</Label>
                            <Input
                                id="search"
                                placeholder="Search bookings..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="status">Status</Label>
                            <Select
                                value={statusFilter}
                                onValueChange={setStatusFilter}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="All statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Statuses
                                    </SelectItem>
                                    <SelectItem value="pending">
                                        Pending
                                    </SelectItem>
                                    <SelectItem value="confirmed">
                                        Confirmed
                                    </SelectItem>
                                    <SelectItem value="completed">
                                        Completed
                                    </SelectItem>
                                    <SelectItem value="cancelled">
                                        Cancelled
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="trek">Trek</Label>
                            <Select
                                value={trekFilter}
                                onValueChange={setTrekFilter}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="All treks" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Treks
                                    </SelectItem>
                                    {treks.map((trek) => (
                                        <SelectItem
                                            key={trek.id}
                                            value={trek.id.toString()}
                                        >
                                            {trek.title}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="customer">Customer</Label>
                            <Select
                                value={customerFilter}
                                onValueChange={setCustomerFilter}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="All customers" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Customers
                                    </SelectItem>
                                    {customers.map((customer) => (
                                        <SelectItem
                                            key={customer.id}
                                            value={customer.id.toString()}
                                        >
                                            {customer.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Bookings Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Bookings ({totalBookings})</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 className="h-8 w-8 animate-spin text-aorbo-teal" />
                        </div>
                    ) : bookings.length > 0 ? (
                        <>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Booking ID</TableHead>
                                        <TableHead>Customer</TableHead>
                                        <TableHead>Trek</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Payment</TableHead>
                                        <TableHead className="text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {bookings.map((booking) => (
                                        <TableRow key={booking.id}>
                                            <TableCell className="font-medium">
                                                {booking.booking_id}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-2">
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarImage
                                                            src={
                                                                booking.customer
                                                                    ?.avatar
                                                            }
                                                        />
                                                        <AvatarFallback>
                                                            {booking.customer?.name?.charAt(
                                                                0
                                                            )}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <div className="font-medium">
                                                            {
                                                                booking.customer
                                                                    ?.name
                                                            }
                                                        </div>
                                                        <div className="text-sm text-muted-foreground">
                                                            {
                                                                booking.customer
                                                                    ?.email
                                                            }
                                                        </div>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">
                                                        {booking.trek?.title}
                                                    </div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {formatDate(
                                                            booking.batch
                                                                ?.start_date
                                                        )}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {formatDateTime(
                                                    booking.booking_date
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">
                                                        {formatCurrency(
                                                            booking.final_amount
                                                        )}
                                                    </div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {
                                                            booking.total_travelers
                                                        }{" "}
                                                        travelers
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={getStatusBadgeVariant(
                                                        booking.status
                                                    )}
                                                >
                                                    {getStatusIcon(
                                                        booking.status
                                                    )}
                                                    <span className="ml-1">
                                                        {booking.status}
                                                    </span>
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={getPaymentBadgeVariant(
                                                        booking.payment_status
                                                    )}
                                                >
                                                    {booking.payment_status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <Button
                                                            variant="ghost"
                                                            className="h-8 w-8 p-0"
                                                        >
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem
                                                            onClick={() => {
                                                                setSelectedBooking(
                                                                    booking
                                                                );
                                                                setIsBookingDialogOpen(
                                                                    true
                                                                );
                                                            }}
                                                        >
                                                            <Eye className="mr-2 h-4 w-4" />
                                                            View Details
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={() => {
                                                                setSelectedBooking(
                                                                    booking
                                                                );
                                                                setIsStatusDialogOpen(
                                                                    true
                                                                );
                                                            }}
                                                        >
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            Update Status
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={() => {
                                                                setSelectedBooking(
                                                                    booking
                                                                );
                                                                setIsPaymentDialogOpen(
                                                                    true
                                                                );
                                                            }}
                                                        >
                                                            <CreditCard className="mr-2 h-4 w-4" />
                                                            Process Payment
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onClick={() => {
                                                                setSelectedBooking(
                                                                    booking
                                                                );
                                                                setIsCancellationDialogOpen(
                                                                    true
                                                                );
                                                            }}
                                                            className="text-red-600"
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Cancel Booking
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            {/* Pagination */}
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {(currentPage - 1) * pageSize + 1}{" "}
                                    to{" "}
                                    {Math.min(
                                        currentPage * pageSize,
                                        totalBookings
                                    )}{" "}
                                    of {totalBookings} bookings
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                            setCurrentPage(currentPage - 1)
                                        }
                                        disabled={currentPage === 1}
                                    >
                                        Previous
                                    </Button>
                                    <span className="text-sm">
                                        Page {currentPage} of {totalPages}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                            setCurrentPage(currentPage + 1)
                                        }
                                        disabled={currentPage === totalPages}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="text-center py-8 text-muted-foreground">
                            <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p>No bookings found</p>
                            <p className="text-sm">
                                Try adjusting your filters
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Booking Details Dialog */}
            <Dialog
                open={isBookingDialogOpen}
                onOpenChange={setIsBookingDialogOpen}
            >
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Booking Details</DialogTitle>
                    </DialogHeader>
                    {selectedBooking && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label>Booking ID</Label>
                                    <p className="text-sm font-medium">
                                        {selectedBooking.booking_id}
                                    </p>
                                </div>
                                <div>
                                    <Label>Status</Label>
                                    <Badge
                                        variant={getStatusBadgeVariant(
                                            selectedBooking.status
                                        )}
                                    >
                                        {selectedBooking.status}
                                    </Badge>
                                </div>
                                <div>
                                    <Label>Customer</Label>
                                    <p className="text-sm font-medium">
                                        {selectedBooking.customer?.name}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {selectedBooking.customer?.email}
                                    </p>
                                </div>
                                <div>
                                    <Label>Trek</Label>
                                    <p className="text-sm font-medium">
                                        {selectedBooking.trek?.title}
                                    </p>
                                </div>
                                <div>
                                    <Label>Amount</Label>
                                    <p className="text-sm font-medium">
                                        {formatCurrency(
                                            selectedBooking.final_amount
                                        )}
                                    </p>
                                </div>
                                <div>
                                    <Label>Payment Status</Label>
                                    <Badge
                                        variant={getPaymentBadgeVariant(
                                            selectedBooking.payment_status
                                        )}
                                    >
                                        {selectedBooking.payment_status}
                                    </Badge>
                                </div>
                            </div>
                            <Separator />
                            <div>
                                <Label>Special Requests</Label>
                                <p className="text-sm text-muted-foreground">
                                    {selectedBooking.special_requests ||
                                        "No special requests"}
                                </p>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Status Update Dialog */}
            <Dialog
                open={isStatusDialogOpen}
                onOpenChange={setIsStatusDialogOpen}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Update Booking Status</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="status">Status</Label>
                            <Select
                                value={statusUpdate.status}
                                onValueChange={(value) =>
                                    setStatusUpdate({
                                        ...statusUpdate,
                                        status: value,
                                    })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pending">
                                        Pending
                                    </SelectItem>
                                    <SelectItem value="confirmed">
                                        Confirmed
                                    </SelectItem>
                                    <SelectItem value="completed">
                                        Completed
                                    </SelectItem>
                                    <SelectItem value="cancelled">
                                        Cancelled
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="notes">Notes</Label>
                            <Textarea
                                id="notes"
                                placeholder="Add notes about the status change..."
                                value={statusUpdate.notes}
                                onChange={(e) =>
                                    setStatusUpdate({
                                        ...statusUpdate,
                                        notes: e.target.value,
                                    })
                                }
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsStatusDialogOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button onClick={updateBookingStatus}>
                            Update Status
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Payment Dialog */}
            <Dialog
                open={isPaymentDialogOpen}
                onOpenChange={setIsPaymentDialogOpen}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Process Payment</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="payment-method">
                                Payment Method
                            </Label>
                            <Select
                                value={paymentUpdate.method}
                                onValueChange={(value) =>
                                    setPaymentUpdate({
                                        ...paymentUpdate,
                                        method: value,
                                    })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select payment method" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="cash">Cash</SelectItem>
                                    <SelectItem value="card">Card</SelectItem>
                                    <SelectItem value="bank_transfer">
                                        Bank Transfer
                                    </SelectItem>
                                    <SelectItem value="upi">UPI</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="amount">Amount</Label>
                            <Input
                                id="amount"
                                type="number"
                                placeholder="Enter amount"
                                value={paymentUpdate.amount}
                                onChange={(e) =>
                                    setPaymentUpdate({
                                        ...paymentUpdate,
                                        amount: e.target.value,
                                    })
                                }
                            />
                        </div>
                        <div>
                            <Label htmlFor="payment-notes">Notes</Label>
                            <Textarea
                                id="payment-notes"
                                placeholder="Add payment notes..."
                                value={paymentUpdate.notes}
                                onChange={(e) =>
                                    setPaymentUpdate({
                                        ...paymentUpdate,
                                        notes: e.target.value,
                                    })
                                }
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsPaymentDialogOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button onClick={processPayment}>
                            Process Payment
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Cancellation Dialog */}
            <Dialog
                open={isCancellationDialogOpen}
                onOpenChange={setIsCancellationDialogOpen}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Cancel Booking</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to cancel this booking? This
                            action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="cancellation-reason">
                                Cancellation Reason
                            </Label>
                            <Textarea
                                id="cancellation-reason"
                                placeholder="Please provide a reason for cancellation..."
                                value={cancellationReason}
                                onChange={(e) =>
                                    setCancellationReason(e.target.value)
                                }
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsCancellationDialogOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={cancelBooking}>
                            Cancel Booking
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default Bookings;
