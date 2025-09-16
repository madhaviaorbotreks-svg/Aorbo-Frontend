import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
    Search,
    Filter,
    Calendar,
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
    CreditCard,
    TrendingUp,
    MessageSquare,
    FileText,
    AlertCircle,
    CheckCircle2,
    XCircle,
    Clock4,
    BarChart3,
    ChevronDown,
    ChevronUp,
    BookOpen,
    Star,
    MapPin,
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
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

const BookingsCustomers = () => {
    // State for bookings and analytics
    const [bookings, setBookings] = useState([]);
    const [bookingAnalytics, setBookingAnalytics] = useState(null);
    const [customers, setCustomers] = useState([]);
    const [customerAnalytics, setCustomerAnalytics] = useState(null);
    const [treks, setTreks] = useState([]);

    // Loading states
    const [isLoadingBookings, setIsLoadingBookings] = useState(false);
    const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
    const [bookingAnalyticsLoading, setBookingAnalyticsLoading] = useState(false);
    const [customerAnalyticsLoading, setCustomerAnalyticsLoading] = useState(false);
    const [treksLoading, setTreksLoading] = useState(false);

    // Filter states for bookings
    const [bookingSearchTerm, setBookingSearchTerm] = useState("");
    const [bookingStatusFilter, setBookingStatusFilter] = useState("all");
    const [bookingDateRange, setBookingDateRange] = useState({ start: "", end: "" });
    const [bookingTrekFilter, setBookingTrekFilter] = useState("all");
    const [bookingCustomerFilter, setBookingCustomerFilter] = useState("all");

    // Filter states for customers
    const [customerSearchTerm, setCustomerSearchTerm] = useState("");
    const [customerStatusFilter, setCustomerStatusFilter] = useState("all");
    const [customerDateFilter, setCustomerDateFilter] = useState("all");

    // Pagination for bookings
    const [bookingCurrentPage, setBookingCurrentPage] = useState(1);
    const [bookingTotalPages, setBookingTotalPages] = useState(1);
    const [bookingTotalCount, setBookingTotalCount] = useState(0);
    const [bookingPageSize, setBookingPageSize] = useState(10);

    // Pagination for customers
    const [customerPagination, setCustomerPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalCount: 0,
        itemsPerPage: 10,
    });

    // Dialog states
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false);
    const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false);

    // Fetch bookings data
    const fetchBookings = async () => {
        try {
            setIsLoadingBookings(true);

            const params = {
                page: bookingCurrentPage,
                limit: bookingPageSize,
                search: bookingSearchTerm,
                status: bookingStatusFilter !== "all" ? bookingStatusFilter : "",
                trek_id: bookingTrekFilter !== "all" ? bookingTrekFilter : "",
                customer_id: bookingCustomerFilter !== "all" ? bookingCustomerFilter : "",
                start_date: bookingDateRange.start,
                end_date: bookingDateRange.end,
            };

            const response = await apiVendor.getBookings(params);

            if (response.success) {
                setBookings(response.bookings || []);
                setBookingTotalPages(response.totalPages || 1);
                setBookingTotalCount(response.totalCount || 0);
            } else {
                throw new Error(response.message || "Failed to fetch bookings");
            }
        } catch (error) {
            console.error("Bookings fetch error:", error);
            toast.error("Failed to load bookings");
        } finally {
            setIsLoadingBookings(false);
        }
    };

    // Fetch booking analytics data
    const fetchBookingAnalytics = async () => {
        try {
            setBookingAnalyticsLoading(true);

            const response = await apiVendor.getBookingAnalytics();

            if (response.success) {
                setBookingAnalytics(response.data);
            } else {
                throw new Error(response.message || "Failed to fetch booking analytics");
            }
        } catch (error) {
            console.error("Booking analytics fetch error:", error);
            toast.error("Failed to load booking analytics");
        } finally {
            setBookingAnalyticsLoading(false);
        }
    };

    // Fetch customers data
    const fetchCustomers = async (page = 1, search = "", status = "all") => {
        try {
            setIsLoadingCustomers(true);
            const params = {
                page,
                limit: customerPagination.itemsPerPage,
                search: search || undefined,
                status: status !== "all" ? status : undefined,
            };

            const response = await apiVendor.getCustomers(params);

            if (response && response.success) {
                setCustomers(response.data || []);
                setCustomerPagination({
                    currentPage: response.currentPage || 1,
                    totalPages: response.totalPages || 1,
                    totalCount: response.totalCount || 0,
                    itemsPerPage: customerPagination.itemsPerPage,
                });
            } else {
                throw new Error(response.message || "Failed to fetch customers");
            }
        } catch (error) {
            console.error("Error fetching customers:", error);
            toast.error("Failed to fetch customers");
        } finally {
            setIsLoadingCustomers(false);
        }
    };

    // Fetch customer analytics
    const fetchCustomerAnalytics = async () => {
        try {
            setCustomerAnalyticsLoading(true);
            const response = await apiVendor.getCustomerAnalytics();
            if (response && response.success) {
                setCustomerAnalytics(response.data);
            }
        } catch (error) {
            console.error("Error fetching customer analytics:", error);
        } finally {
            setCustomerAnalyticsLoading(false);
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

    // Load data on component mount
    useEffect(() => {
        fetchBookings();
        fetchBookingAnalytics();
        fetchCustomers();
        fetchCustomerAnalytics();
        fetchTreks();
    }, []);

    // Refetch bookings when filters change
    useEffect(() => {
        if (bookingCurrentPage === 1) {
            fetchBookings();
        } else {
            setBookingCurrentPage(1);
        }
    }, [bookingSearchTerm, bookingStatusFilter, bookingTrekFilter, bookingCustomerFilter, bookingDateRange]);

    // Refetch bookings when page changes
    useEffect(() => {
        fetchBookings();
    }, [bookingCurrentPage, bookingPageSize]);

    // Handle search and filter changes for customers
    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            fetchCustomers(1, customerSearchTerm, customerStatusFilter);
        }, 500);

        return () => clearTimeout(debounceTimer);
    }, [customerSearchTerm, customerStatusFilter]);

    const handleCustomerPageChange = (newPage) => {
        fetchCustomers(newPage, customerSearchTerm, customerStatusFilter);
    };

    const handleRefresh = () => {
        fetchBookings();
        fetchBookingAnalytics();
        fetchCustomers();
        fetchCustomerAnalytics();
        fetchTreks();
        toast.success("Data refreshed successfully");
    };

    const handleExportBookings = () => {
        const headers = [
            "Booking ID",
            "Customer",
            "Trek",
            "Date",
            "Amount",
            "Status",
            "Payment Status",
        ];

        const csvContent = [
            headers.join(","),
            ...bookings.map((booking) =>
                [
                    `"${booking.booking_id || booking.id}"`,
                    `"${booking.customer?.name || "N/A"}"`,
                    `"${booking.trek?.title || "N/A"}"`,
                    `"${booking.booking_date || "N/A"}"`,
                    `"${booking.final_amount || 0}"`,
                    `"${booking.status || "N/A"}"`,
                    `"${booking.payment_status || "N/A"}"`,
                ].join(",")
            ),
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `bookings-${new Date().toISOString().split("T")[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        toast.success("Bookings exported successfully");
    };

    const handleExportCustomers = () => {
        const headers = [
            "Name",
            "Email",
            "Phone",
            "Location",
            "Trips Booked",
            "Last Booking",
            "Total Spent",
            "Status",
            "Joined Date",
        ];

        const csvContent = [
            headers.join(","),
            ...customers.map((customer) =>
                [
                    `"${customer.name || "N/A"}"`,
                    `"${customer.email || "N/A"}"`,
                    `"${customer.phone || "N/A"}"`,
                    `"${customer.location || "N/A"}"`,
                    customer.tripsBooked || 0,
                    `"${customer.lastBooking || "N/A"}"`,
                    `"${customer.totalSpent || "₹0"}"`,
                    `"${customer.status || "N/A"}"`,
                    `"${customer.joinedDate || "N/A"}"`,
                ].join(",")
            ),
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `customers-${new Date().toISOString().split("T")[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        toast.success("Customers exported successfully");
    };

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

    // Filter customers based on search term and status (client-side backup)
    const filteredCustomers = customers.filter((customer) => {
        const matchesSearch =
            (customer.name?.toLowerCase() || "").includes(
                customerSearchTerm.toLowerCase()
            ) ||
            (customer.email?.toLowerCase() || "").includes(
                customerSearchTerm.toLowerCase()
            ) ||
            (customer.phone || "").includes(customerSearchTerm);
        const matchesStatus =
            customerStatusFilter === "all" ||
            (customerStatusFilter === "active" && customer.status === "Active") ||
            (customerStatusFilter === "inactive" && customer.status === "Inactive");
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-6">
            <DashboardHeader
                title="Bookings & Customers"
                description="View and analyze your bookings and customer base"
                actions={
                    <div className="flex space-x-2">
                        <Button
                            variant="outline"
                            onClick={handleRefresh}
                            disabled={isLoadingBookings || isLoadingCustomers}
                        >
                            <RefreshCw
                                className={`mr-2 h-4 w-4 ${
                                    isLoadingBookings || isLoadingCustomers ? "animate-spin" : ""
                                }`}
                            />
                            Refresh
                        </Button>
                    </div>
                }
            />

            <Tabs defaultValue="bookings" className="space-y-6">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="bookings">Bookings</TabsTrigger>
                    <TabsTrigger value="customers">Customers</TabsTrigger>
                </TabsList>

                {/* Bookings Tab */}
                <TabsContent value="bookings" className="space-y-6">
                    {/* Booking Analytics Cards */}
                    {bookingAnalytics && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <StatCard
                                title="Total Bookings"
                                value={bookingAnalytics.summary?.total_bookings || 0}
                                icon={BookOpen}
                                trend={bookingAnalytics.summary?.booking_growth || 0}
                                trendLabel="vs last month"
                            />
                            <StatCard
                                title="Confirmed Bookings"
                                value={bookingAnalytics.summary?.confirmed_bookings || 0}
                                icon={CheckCircle}
                                trend={bookingAnalytics.summary?.confirmation_rate || 0}
                                trendLabel="confirmation rate"
                            />
                            <StatCard
                                title="Total Revenue"
                                value={formatCurrency(
                                    bookingAnalytics.summary?.total_revenue || 0
                                )}
                                icon={() => <span className="text-lg font-semibold">₹</span>}
                                trend={bookingAnalytics.summary?.revenue_growth || 0}
                                trendLabel="vs last month"
                            />
                            <StatCard
                                title="Average Booking Value"
                                value={formatCurrency(
                                    bookingAnalytics.summary?.average_booking_value || 0
                                )}
                                icon={BarChart3}
                                trend={bookingAnalytics.summary?.value_growth || 0}
                                trendLabel="vs last month"
                            />
                        </div>
                    )}

                    {/* Booking Filters */}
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
                                    <Label htmlFor="booking-search">Search</Label>
                                    <Input
                                        id="booking-search"
                                        placeholder="Search bookings..."
                                        value={bookingSearchTerm}
                                        onChange={(e) => setBookingSearchTerm(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="booking-status">Status</Label>
                                    <Select
                                        value={bookingStatusFilter}
                                        onValueChange={setBookingStatusFilter}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="All statuses" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Statuses</SelectItem>
                                            <SelectItem value="pending">Pending</SelectItem>
                                            <SelectItem value="confirmed">Confirmed</SelectItem>
                                            <SelectItem value="completed">Completed</SelectItem>
                                            <SelectItem value="cancelled">Cancelled</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="booking-trek">Trek</Label>
                                    <Select
                                        value={bookingTrekFilter}
                                        onValueChange={setBookingTrekFilter}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="All treks" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Treks</SelectItem>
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
                                    <Label>Export</Label>
                                    <Button
                                        variant="outline"
                                        onClick={handleExportBookings}
                                        className="w-full"
                                    >
                                        <Download className="mr-2 h-4 w-4" />
                                        Export Bookings
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Bookings Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Bookings ({bookingTotalCount})</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {isLoadingBookings ? (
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
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {bookings.map((booking) => (
                                                <TableRow key={booking.id}>
                                                    <TableCell className="font-medium">
                                                        {booking.booking_id || booking.id}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center space-x-2">
                                                            <Avatar className="h-8 w-8">
                                                                <AvatarImage
                                                                    src={booking.customer?.avatar}
                                                                />
                                                                <AvatarFallback>
                                                                    {booking.customer?.name?.charAt(0)}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <div>
                                                                <div className="font-medium">
                                                                    {booking.customer?.name}
                                                                </div>
                                                                <div className="text-sm text-muted-foreground">
                                                                    {booking.customer?.email}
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
                                                                {formatDate(booking.batch?.start_date)}
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {formatDateTime(booking.booking_date)}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div>
                                                            <div className="font-medium">
                                                                {formatCurrency(booking.final_amount)}
                                                            </div>
                                                            <div className="text-sm text-muted-foreground">
                                                                {booking.total_travelers} travelers
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            variant={getStatusBadgeVariant(booking.status)}
                                                        >
                                                            {getStatusIcon(booking.status)}
                                                            <span className="ml-1">{booking.status}</span>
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
                                                            <DropdownMenuTrigger asChild>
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
                                                                        setSelectedBooking(booking);
                                                                        setIsBookingDialogOpen(true);
                                                                    }}
                                                                >
                                                                    <Eye className="mr-2 h-4 w-4" />
                                                                    View Details
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>

                                    {/* Booking Pagination */}
                                    <div className="flex items-center justify-between mt-4">
                                        <div className="text-sm text-muted-foreground">
                                            Showing {(bookingCurrentPage - 1) * bookingPageSize + 1} to{" "}
                                            {Math.min(
                                                bookingCurrentPage * bookingPageSize,
                                                bookingTotalCount
                                            )}{" "}
                                            of {bookingTotalCount} bookings
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    setBookingCurrentPage(bookingCurrentPage - 1)
                                                }
                                                disabled={bookingCurrentPage === 1}
                                            >
                                                Previous
                                            </Button>
                                            <span className="text-sm">
                                                Page {bookingCurrentPage} of {bookingTotalPages}
                                            </span>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    setBookingCurrentPage(bookingCurrentPage + 1)
                                                }
                                                disabled={bookingCurrentPage === bookingTotalPages}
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
                                    <p className="text-sm">Try adjusting your filters</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Customers Tab */}
                <TabsContent value="customers" className="space-y-6">
                    {/* Customer Analytics Cards */}
                    {!customerAnalyticsLoading && customerAnalytics && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">
                                        Total Customers
                                    </CardTitle>
                                    <Users className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {customerAnalytics.totalCustomers}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        All time customers
                                    </p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">
                                        New This Month
                                    </CardTitle>
                                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {customerAnalytics.newCustomers}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        +{customerAnalytics.newCustomers} from last month
                                    </p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">
                                        Retention Rate
                                    </CardTitle>
                                    <Star className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {customerAnalytics.retentionRate}%
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        {customerAnalytics.returningCustomers} returning customers
                                    </p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">
                                        Avg. Customer Value
                                    </CardTitle>
                                    <span className="text-lg font-semibold text-muted-foreground">₹</span>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        ₹{customerAnalytics.avgCustomerValue}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Average spending per customer
                                    </p>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* Customer Filters */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Filter className="h-5 w-5" />
                                Filters & Search
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                                    <Input
                                        placeholder="Search customers..."
                                        className="pl-9"
                                        value={customerSearchTerm}
                                        onChange={(e) => setCustomerSearchTerm(e.target.value)}
                                    />
                                </div>
                                <Select
                                    value={customerStatusFilter}
                                    onValueChange={setCustomerStatusFilter}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Filter by status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Customers</SelectItem>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="inactive">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Button
                                    variant="outline"
                                    onClick={handleExportCustomers}
                                    className="w-full"
                                >
                                    <Download className="mr-2 h-4 w-4" />
                                    Export Customers
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Customers Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Customer List</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {isLoadingCustomers ? (
                                <div className="flex items-center justify-center py-8">
                                    <Loader2 className="h-8 w-8 animate-spin" />
                                    <span className="ml-2">Loading customers...</span>
                                </div>
                            ) : filteredCustomers.length > 0 ? (
                                <>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Customer</TableHead>
                                                <TableHead>Contact</TableHead>
                                                <TableHead>Location</TableHead>
                                                <TableHead>Bookings</TableHead>
                                                <TableHead>Last Activity</TableHead>
                                                <TableHead>Total Spent</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredCustomers.map((customer) => (
                                                <TableRow key={customer.id}>
                                                    <TableCell>
                                                        <div>
                                                            <div className="font-medium">
                                                                {customer.name || "N/A"}
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                Joined {customer.joinedDate || "N/A"}
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="space-y-1">
                                                            <div className="flex items-center gap-2 text-sm">
                                                                <Mail className="h-3 w-3" />
                                                                {customer.email || "N/A"}
                                                            </div>
                                                            <div className="flex items-center gap-2 text-sm">
                                                                <Phone className="h-3 w-3" />
                                                                {customer.phone || "N/A"}
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <MapPin className="h-4 w-4 text-gray-500" />
                                                            {customer.location || "N/A"}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="secondary">
                                                            {customer.tripsBooked || 0} trips
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <Clock className="h-4 w-4 text-gray-500" />
                                                            {customer.lastBooking || "N/A"}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="font-medium">
                                                            {customer.totalSpent || "₹0"}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            variant={
                                                                customer.status === "Active"
                                                                    ? "default"
                                                                    : "secondary"
                                                            }
                                                            className={
                                                                customer.status === "Active"
                                                                    ? "bg-green-100 text-green-800"
                                                                    : "bg-gray-100 text-gray-800"
                                                            }
                                                        >
                                                            {customer.status || "Unknown"}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="sm">
                                                                    <MoreHorizontal className="h-4 w-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <DropdownMenuItem
                                                                    onClick={() => {
                                                                        setSelectedCustomer(customer);
                                                                        setIsCustomerDialogOpen(true);
                                                                    }}
                                                                >
                                                                    <Eye className="mr-2 h-4 w-4" />
                                                                    View Details
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>

                                    {/* Customer Pagination */}
                                    {customerPagination.totalPages > 1 && (
                                        <div className="flex items-center justify-between mt-6">
                                            <div className="text-sm text-gray-500">
                                                Showing{" "}
                                                {(customerPagination.currentPage - 1) *
                                                    customerPagination.itemsPerPage +
                                                    1}{" "}
                                                to{" "}
                                                {Math.min(
                                                    customerPagination.currentPage *
                                                        customerPagination.itemsPerPage,
                                                    customerPagination.totalCount
                                                )}{" "}
                                                of {customerPagination.totalCount} customers
                                            </div>
                                            <div className="flex space-x-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        handleCustomerPageChange(
                                                            customerPagination.currentPage - 1
                                                        )
                                                    }
                                                    disabled={customerPagination.currentPage === 1}
                                                >
                                                    Previous
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        handleCustomerPageChange(
                                                            customerPagination.currentPage + 1
                                                        )
                                                    }
                                                    disabled={
                                                        customerPagination.currentPage ===
                                                        customerPagination.totalPages
                                                    }
                                                >
                                                    Next
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="flex flex-col items-center justify-center bg-gray-50 rounded-lg p-8">
                                    <div className="text-center">
                                        <Users className="mx-auto h-12 w-12 text-gray-400" />
                                        <h3 className="mt-2 text-lg font-medium">No customers found</h3>
                                        <p className="mt-1 text-sm text-gray-500">
                                            {customers.length === 0
                                                ? "No customers have booked your treks yet."
                                                : "Try adjusting your search or filter to find what you're looking for."}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Booking Details Dialog */}
            <Dialog open={isBookingDialogOpen} onOpenChange={setIsBookingDialogOpen}>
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
                                        {selectedBooking.booking_id || selectedBooking.id}
                                    </p>
                                </div>
                                <div>
                                    <Label>Status</Label>
                                    <Badge variant={getStatusBadgeVariant(selectedBooking.status)}>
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
                                        {formatCurrency(selectedBooking.final_amount)}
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
                                    {selectedBooking.special_requests || "No special requests"}
                                </p>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Customer Details Dialog */}
            {selectedCustomer && (
                <Dialog open={isCustomerDialogOpen} onOpenChange={setIsCustomerDialogOpen}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Customer Details</DialogTitle>
                            <DialogDescription>
                                Complete customer information and booking history
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-6 py-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold border-b pb-2">
                                        Personal Information
                                    </h3>
                                    <div className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="font-medium">Name:</span>
                                            <span>{selectedCustomer.name || "N/A"}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="font-medium">Email:</span>
                                            <span>{selectedCustomer.email || "N/A"}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="font-medium">Phone:</span>
                                            <span>{selectedCustomer.phone || "N/A"}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="font-medium">Location:</span>
                                            <span>{selectedCustomer.location || "N/A"}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="font-medium">Joined:</span>
                                            <span>{selectedCustomer.joinedDate || "N/A"}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold border-b pb-2">
                                        Booking Statistics
                                    </h3>
                                    <div className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="font-medium">Total Trips:</span>
                                            <Badge variant="secondary">
                                                {selectedCustomer.tripsBooked || 0}
                                            </Badge>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="font-medium">Last Booking:</span>
                                            <span>{selectedCustomer.lastBooking || "N/A"}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="font-medium">Total Spent:</span>
                                            <span className="font-semibold text-green-600">
                                                {selectedCustomer.totalSpent || "₹0"}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="font-medium">Status:</span>
                                            <Badge
                                                variant={
                                                    selectedCustomer.status === "Active"
                                                        ? "default"
                                                        : "secondary"
                                                }
                                                className={
                                                    selectedCustomer.status === "Active"
                                                        ? "bg-green-100 text-green-800"
                                                        : "bg-gray-100 text-gray-800"
                                                }
                                            >
                                                {selectedCustomer.status || "Unknown"}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
};

export default BookingsCustomers;