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
    DollarSign,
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

// Note: Using real database data from backend API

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
        case "paid":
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
    // State for bookings and analytics - start with empty arrays for real data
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

    // UI states
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [showBookingDetails, setShowBookingDetails] = useState(false);
    const [showStatusDialog, setShowStatusDialog] = useState(false);
    const [showCreateDialog, setShowCreateDialog] = useState(false);
    const [showFilters, setShowFilters] = useState(false);

    // Filter states
    const [filters, setFilters] = useState({
        status: "all",
        search: "",
        dateRange: { from: null, to: null },
        paymentStatus: "all",
    });

    // Pagination
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalRecords: 0,
        limit: 10,
    });
    const [existingTravelersLoading, setExistingTravelersLoading] =
        useState(false);
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
    const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
    const [isNewBookingDialogOpen, setIsNewBookingDialogOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    // New booking form state
    const [newBooking, setNewBooking] = useState({
        trekId: 0,
        customerId: 0,
        travelers: [
            {
                name: "",
                age: "",
                gender: "male",
                phone: "",
                email: "",
                emergency_contact_name: "",
                emergency_contact_phone: "",
                emergency_contact_relation: "Self",
                medical_conditions: "",
                dietary_restrictions: "",
            },
        ],
        status: "confirmed",
        paymentStatus: "completed",
        specialRequests: "",
    });

    // Filter bookings based on search and filters
    const filteredBookings = bookings.filter((booking) => {
        const matchesSearch =
            filters.search === "" ||
            (booking.user?.name || booking.customer?.name || "")
                .toLowerCase()
                .includes(filters.search.toLowerCase()) ||
            (booking.trek?.title || booking.trek?.name || "")
                .toLowerCase()
                .includes(filters.search.toLowerCase()) ||
            booking.id.toString().includes(filters.search.toLowerCase());

        const matchesStatus =
            filters.status === "all" ||
            booking.status.toLowerCase() === filters.status.toLowerCase();

        const matchesPaymentStatus =
            filters.paymentStatus === "all" ||
            (booking.payment_status || "")
                .toLowerCase()
                .includes(filters.paymentStatus.toLowerCase());

        return matchesSearch && matchesStatus && matchesPaymentStatus;
    });

    // Fetch bookings from API
    const fetchBookings = async (page = 1, search = "", status = "all") => {
        try {
            setIsLoading(true);
            const params = {
                page,
                limit: pagination.limit,
                search: search || undefined,
                status: status !== "all" ? status : undefined,
            };

            const response = await apiVendor.getBookings(params);

            // The backend returns data directly without a success field
            if (response && response.bookings) {
                setBookings(response.bookings || []);
                setPagination({
                    currentPage: response.currentPage || 1,
                    totalPages: response.totalPages || 1,
                    totalRecords: response.totalCount || 0,
                    limit: pagination.limit,
                });
            } else {
                toast.error("Failed to fetch bookings");
            }
        } catch (error) {
            console.error("Error fetching bookings:", error);
            toast.error("Failed to fetch bookings");
        } finally {
            setIsLoading(false);
        }
    };

    // Fetch analytics
    const fetchAnalytics = async () => {
        try {
            setAnalyticsLoading(true);
            const response = await apiVendor.getBookingAnalytics();
            // The backend returns data in nested structure: { success: true, data: { ... } }
            if (response && response.success && response.data) {
                setAnalytics(response.data);
            }
        } catch (error) {
            console.error("Error fetching analytics:", error);
        } finally {
            setAnalyticsLoading(false);
        }
    };

    // Fetch vendor treks
    const fetchTreks = async () => {
        try {
            setTreksLoading(true);
            const response = await apiVendor.getTreks();
            if (response.success) {
                setTreks(response.data || []);
            }
        } catch (error) {
            console.error("Error fetching treks:", error);
            toast.error("Failed to fetch treks");
        } finally {
            setTreksLoading(false);
        }
    };

    // Fetch vendor customers
    const fetchCustomers = async () => {
        try {
            setCustomersLoading(true);
            const response = await apiVendor.getCustomers();
            if (response.success) {
                setCustomers(response.data || []);
            }
        } catch (error) {
            console.error("Error fetching customers:", error);
            toast.error("Failed to fetch customers");
        } finally {
            setCustomersLoading(false);
        }
    };

    // Fetch existing travelers for a customer
    const fetchExistingTravelers = async (customerId) => {
        if (!customerId || customerId === 0) {
            setExistingTravelers([]);
            return;
        }

        try {
            setExistingTravelersLoading(true);
            const response = await apiVendor.getCustomerTravelers(customerId);
            if (response.success) {
                setExistingTravelers(response.data || []);
            } else {
                setExistingTravelers([]);
            }
        } catch (error) {
            console.error("Error fetching existing travelers:", error);
            setExistingTravelers([]);
        } finally {
            setExistingTravelersLoading(false);
        }
    };

    // Load data on component mount
    useEffect(() => {
        fetchBookings();
        fetchAnalytics();
        fetchTreks();
        fetchCustomers();
    }, []);

    // Handle search and filter changes
    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            fetchBookings(1, searchTerm, statusFilter);
        }, 500);

        return () => clearTimeout(debounceTimer);
    }, [searchTerm, statusFilter]);

    const handleRefresh = () => {
        fetchBookings();
        fetchAnalytics();
        toast.success("Data refreshed successfully");
    };

    const handlePageChange = (newPage) => {
        fetchBookings(newPage, searchTerm, statusFilter);
    };

    const handleExportBookings = () => {
        // Create CSV content
        const headers = [
            "Booking ID",
            "Trek",
            "Customer",
            "Travelers",
            "Booking Date",
            "Trek Date",
            "Total Amount",
            "Status",
            "Payment Status",
        ];

        const csvContent = [
            headers.join(","),
            ...bookings.map((booking) =>
                [
                    booking.id,
                    `"${booking.trek?.title || "N/A"}"`,
                    `"${
                        booking.user?.name || booking.customer?.name || "N/A"
                    }"`,
                    booking.total_travelers || booking.travelers?.length || 0,
                    `"${format(
                        new Date(booking.booking_date || booking.created_at),
                        "yyyy-MM-dd"
                    )}"`,
                    `"${
                        booking.trek?.start_date
                            ? format(
                                  new Date(booking.trek.start_date),
                                  "yyyy-MM-dd"
                              )
                            : "N/A"
                    }"`,
                    booking.final_amount || booking.total_amount || 0,
                    `"${booking.status}"`,
                    `"${booking.payment_status}"`,
                ].join(",")
            ),
        ].join("\n");

        // Create and download file
        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `bookings-${new Date().toISOString().split("T")[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        toast.success("Bookings exported successfully");
    };

    const viewBooking = (booking) => {
        setSelectedBooking(booking);
        setIsViewDialogOpen(true);
    };

    const updateBookingStatus = async (bookingId, newStatus) => {
        try {
            const response = await apiVendor.updateBookingStatus(
                bookingId,
                newStatus
            );
            // The backend returns data directly without a success field
            if (response && response.message) {
                toast.success("Booking status updated successfully");
                fetchBookings(pagination.currentPage, searchTerm, statusFilter);
                setIsStatusDialogOpen(false);
                setSelectedBooking(null);
            } else {
                toast.error("Failed to update booking status");
            }
        } catch (error) {
            console.error("Error updating booking status:", error);
            toast.error("Failed to update booking status");
        }
    };

    const openStatusDialog = (booking) => {
        setSelectedBooking(booking);
        setIsStatusDialogOpen(true);
    };

    // Handle form input changes for new booking
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewBooking({
            ...newBooking,
            [name]: name === "travelers" ? parseInt(value) : value,
        });

        // If customer is selected, fetch existing travelers
        if (name === "customerId" && value && value !== "0") {
            fetchExistingTravelers(parseInt(value));
        }
    };

    // Create new booking with Razorpay payment
    const handleCreateBooking = async () => {
        // Validate required fields
        if (
            !newBooking.trekId ||
            !newBooking.customerId ||
            newBooking.travelers.length === 0
        ) {
            toast.error("Please fill all required fields");
            return;
        }

        // Validate travelers
        for (let i = 0; i < newBooking.travelers.length; i++) {
            const traveler = newBooking.travelers[i];
            if (!traveler.name || !traveler.age || !traveler.phone) {
                toast.error(
                    `Please fill all required fields for traveler ${i + 1}`
                );
                return;
            }
        }

        try {
            // Get trek details to calculate amount
            const selectedTrek = treks.find(
                (trek) => trek.id === newBooking.trekId
            );
            if (!selectedTrek) {
                toast.error("Selected trek not found");
                return;
            }

            const baseAmount =
                selectedTrek.price || selectedTrek.base_price || 0;
            const finalAmount = baseAmount * newBooking.travelers.length;

            // Create Razorpay order
            const orderData = {
                trekId: newBooking.trekId,
                customerId: newBooking.customerId,
                travelers: newBooking.travelers,
                finalAmount: finalAmount,
            };

            const orderResponse = await apiVendor.createTrekOrder(orderData);

            if (!orderResponse.success) {
                toast.error(
                    orderResponse.message || "Failed to create payment order"
                );
                return;
            }

            // Close the modal before opening Razorpay popup
            setIsNewBookingDialogOpen(false);

            // Initialize Razorpay checkout
            const options = {
                key:
                    import.meta.env.VITE_RAZORPAY_KEY_ID ||
                    "rzp_test_YOUR_KEY_ID", // Replace with your Razorpay key
                amount: orderResponse.order.amount,
                currency: orderResponse.order.currency,
                name: "Arobo Trekking",
                description: `Booking for ${
                    selectedTrek.name || selectedTrek.title
                }`,
                order_id: orderResponse.order.id,
                handler: async function (response) {
                    try {
                        // Verify payment and create booking
                        const paymentData = {
                            orderId: response.razorpay_order_id,
                            paymentId: response.razorpay_payment_id,
                            signature: response.razorpay_signature,
                            trekId: newBooking.trekId,
                            customerId: newBooking.customerId,
                            travelers: newBooking.travelers,
                            finalAmount: finalAmount,
                            pickupPointId: null, // Add if needed
                            couponCode: null, // Add if needed
                        };

                        const bookingResponse = await apiVendor.verifyPayment(
                            paymentData
                        );

                        if (bookingResponse.success) {
                            toast.success(
                                "Booking created successfully with payment"
                            );

                            // Reset form
                            setNewBooking({
                                trekId: 0,
                                customerId: 0,
                                travelers: [
                                    {
                                        name: "",
                                        age: "",
                                        gender: "male",
                                        phone: "",
                                        email: "",
                                        emergency_contact_name: "",
                                        emergency_contact_phone: "",
                                        emergency_contact_relation: "Self",
                                        medical_conditions: "",
                                        dietary_restrictions: "",
                                    },
                                ],
                                status: "confirmed",
                                paymentStatus: "completed",
                                specialRequests: "",
                            });

                            // Refresh bookings
                            fetchBookings();
                        } else {
                            toast.error(
                                bookingResponse.message ||
                                    "Failed to create booking"
                            );
                        }
                    } catch (error) {
                        console.error("Error verifying payment:", error);
                        toast.error("Failed to verify payment");
                    }
                },
                prefill: {
                    name: "Customer Name", // You can get this from customer data
                    email: "customer@example.com", // You can get this from customer data
                    contact: "9999999999", // You can get this from customer data
                },
                theme: {
                    color: "#10b981",
                },
                modal: {
                    ondismiss: function () {
                        // User closed the Razorpay modal without completing payment
                        toast.info("Payment cancelled");
                    },
                },
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (error) {
            console.error("Error creating booking:", error);
            toast.error("Failed to create booking");
            // Reopen the modal if there was an error
            setIsNewBookingDialogOpen(true);
        }
    };

    // Add traveler
    const addTraveler = () => {
        setNewBooking((prev) => ({
            ...prev,
            travelers: [
                ...prev.travelers,
                {
                    name: "",
                    age: "",
                    gender: "male",
                    phone: "",
                    email: "",
                    emergency_contact_name: "",
                    emergency_contact_phone: "",
                    emergency_contact_relation: "Self",
                    medical_conditions: "",
                    dietary_restrictions: "",
                },
            ],
        }));
    };

    // Remove traveler
    const removeTraveler = (index) => {
        if (newBooking.travelers.length > 1) {
            setNewBooking((prev) => ({
                ...prev,
                travelers: prev.travelers.filter((_, i) => i !== index),
            }));
        }
    };

    // Update traveler
    const updateTraveler = (index, field, value) => {
        setNewBooking((prev) => ({
            ...prev,
            travelers: prev.travelers.map((traveler, i) =>
                i === index ? { ...traveler, [field]: value } : traveler
            ),
        }));
    };

    // Select existing traveler
    const selectExistingTraveler = (travelerIndex, existingTraveler) => {
        setNewBooking((prev) => ({
            ...prev,
            travelers: prev.travelers.map((traveler, i) =>
                i === travelerIndex
                    ? {
                          name: existingTraveler.name,
                          age: existingTraveler.age.toString(),
                          gender: existingTraveler.gender,
                          phone: existingTraveler.phone,
                          email: existingTraveler.email || "",
                          emergency_contact_name:
                              existingTraveler.emergency_contact_name,
                          emergency_contact_phone:
                              existingTraveler.emergency_contact_phone,
                          emergency_contact_relation:
                              existingTraveler.emergency_contact_relation ||
                              "Self",
                          medical_conditions:
                              existingTraveler.medical_conditions || "",
                          dietary_restrictions:
                              existingTraveler.dietary_restrictions || "",
                      }
                    : traveler
            ),
        }));
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
                <span className="ml-2">Loading bookings...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-slide-in">
            {/* Dashboard Header */}
            <DashboardHeader
                title="Bookings & Customers"
                description="Manage your trek bookings and customer information."
                actions={
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                            <Calendar className="h-4 w-4 mr-2" /> Calendar View
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleExportBookings}
                        >
                            <Download className="h-4 w-4 mr-2" /> Export
                        </Button>
                        <Button
                            size="sm"
                            onClick={() => setIsNewBookingDialogOpen(true)}
                        >
                            <Plus className="h-4 w-4 mr-2" /> Add Booking
                        </Button>
                    </div>
                }
            />

            {/* Statistics Cards */}
            {analyticsLoading ? (
                <div className="grid gap-4 md:grid-cols-4">
                    {[1, 2, 3, 4].map((i) => (
                        <Card key={i} className="animate-pulse">
                            <CardContent className="p-6">
                                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-4">
                    <StatCard
                        title="Total Bookings"
                        value={
                            analytics?.totalBookings?.toLocaleString() ||
                            analytics?.statusBreakdown?.reduce(
                                (sum, s) => sum + parseInt(s.count),
                                0
                            ) ||
                            bookings.length.toString()
                        }
                        description="All time"
                        icon={BookOpen}
                        trend={{ value: 12, isPositive: true }}
                    />
                    <StatCard
                        title="This Month"
                        value={
                            analytics?.statusBreakdown?.find(
                                (s) => s.status === "confirmed"
                            )?.count ||
                            analytics?.totalBookings ||
                            bookings.filter((b) => b.status === "confirmed")
                                .length
                        }
                        description="July 2025"
                        icon={Calendar}
                        trend={{ value: 8, isPositive: true }}
                    />
                    <StatCard
                        title="Pending"
                        value={
                            analytics?.statusBreakdown?.find(
                                (s) => s.status === "pending"
                            )?.count ||
                            bookings.filter((b) => b.status === "pending")
                                .length
                        }
                        description="Awaiting confirmation"
                        icon={Clock}
                    />
                    <StatCard
                        title="Revenue"
                        value={`₹${(
                            analytics?.revenue?.totalRevenue ||
                            bookings.reduce(
                                (sum, b) => sum + (b.final_amount || 0),
                                0
                            )
                        ).toLocaleString()}`}
                        description="Total earnings"
                        icon={DollarSign}
                        trend={{ value: 15, isPositive: true }}
                    />
                </div>
            )}

            {/* Bookings Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Booking List</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search bookings..."
                                className="w-full rounded-lg bg-background pl-8"
                                value={filters.search}
                                onChange={(e) =>
                                    setFilters({
                                        ...filters,
                                        search: e.target.value,
                                    })
                                }
                            />
                        </div>
                        <Tabs defaultValue="all" className="w-auto">
                            <TabsList>
                                <TabsTrigger
                                    value="all"
                                    onClick={() =>
                                        setFilters({
                                            ...filters,
                                            status: "all",
                                        })
                                    }
                                >
                                    All
                                </TabsTrigger>
                                <TabsTrigger
                                    value="confirmed"
                                    onClick={() =>
                                        setFilters({
                                            ...filters,
                                            status: "confirmed",
                                        })
                                    }
                                >
                                    Confirmed
                                </TabsTrigger>
                                <TabsTrigger
                                    value="pending"
                                    onClick={() =>
                                        setFilters({
                                            ...filters,
                                            status: "pending",
                                        })
                                    }
                                >
                                    Pending
                                </TabsTrigger>
                                <TabsTrigger
                                    value="cancelled"
                                    onClick={() =>
                                        setFilters({
                                            ...filters,
                                            status: "cancelled",
                                        })
                                    }
                                >
                                    Cancelled
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>
                    </div>

                    {isLoading ? (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                            <span className="ml-2 text-gray-600">
                                Loading bookings...
                            </span>
                        </div>
                    ) : filteredBookings.length > 0 ? (
                        <>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Customer</TableHead>
                                        <TableHead>Trek Name</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Payment</TableHead>
                                        <TableHead className="w-[50px] text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredBookings.map((booking) => (
                                        <TableRow
                                            key={booking.id}
                                            className="hover:bg-muted/50"
                                        >
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarImage
                                                            src="/placeholder.svg"
                                                            alt={
                                                                booking.user
                                                                    ?.name ||
                                                                booking.customer
                                                                    ?.name ||
                                                                "Customer"
                                                            }
                                                        />
                                                        <AvatarFallback>
                                                            {(
                                                                booking.user
                                                                    ?.name ||
                                                                booking.customer
                                                                    ?.name ||
                                                                "C"
                                                            )
                                                                .split(" ")
                                                                .map(
                                                                    (n) => n[0]
                                                                )
                                                                .join("")}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex flex-col">
                                                        <span className="font-medium">
                                                            {booking.user
                                                                ?.name ||
                                                                booking.customer
                                                                    ?.name ||
                                                                "N/A"}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {booking.user
                                                                ?.phone ||
                                                                booking.customer
                                                                    ?.phone ||
                                                                "N/A"}
                                                        </span>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-medium">
                                                {booking.trek?.title ||
                                                    booking.trek?.name ||
                                                    "N/A"}
                                            </TableCell>
                                            <TableCell>
                                                {booking.booking_date ||
                                                booking.created_at
                                                    ? format(
                                                          new Date(
                                                              booking.booking_date ||
                                                                  booking.created_at
                                                          ),
                                                          "MMM dd, yyyy"
                                                      )
                                                    : "N/A"}
                                            </TableCell>
                                            <TableCell>
                                                ₹
                                                {(
                                                    booking.final_amount ||
                                                    booking.total_amount ||
                                                    0
                                                ).toLocaleString()}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={getStatusBadgeVariant(
                                                        booking.status
                                                    )}
                                                >
                                                    {booking.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">
                                                    {booking.payment_status ||
                                                        "N/A"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <Button
                                                            aria-haspopup="true"
                                                            size="icon"
                                                            variant="ghost"
                                                        >
                                                            <MoreHorizontal className="h-4 w-4" />
                                                            <span className="sr-only">
                                                                Toggle menu
                                                            </span>
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem
                                                            onClick={() =>
                                                                viewBooking(
                                                                    booking
                                                                )
                                                            }
                                                        >
                                                            View Details
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={() =>
                                                                openStatusDialog(
                                                                    booking
                                                                )
                                                            }
                                                        >
                                                            Update Status
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem>
                                                            <a
                                                                href={`https://wa.me/${
                                                                    booking.user
                                                                        ?.phone ||
                                                                    booking
                                                                        .customer
                                                                        ?.phone ||
                                                                    ""
                                                                }`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="flex items-center"
                                                            >
                                                                <MessageCircle className="h-4 w-4 mr-2" />{" "}
                                                                WhatsApp
                                                            </a>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem>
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
                            {pagination.totalPages > 1 && (
                                <div className="flex items-center justify-between mt-6">
                                    <div className="text-sm text-gray-500">
                                        Showing{" "}
                                        {(pagination.currentPage - 1) *
                                            pagination.limit +
                                            1}{" "}
                                        to{" "}
                                        {Math.min(
                                            pagination.currentPage *
                                                pagination.limit,
                                            pagination.totalRecords
                                        )}{" "}
                                        of {pagination.totalRecords} bookings
                                    </div>
                                    <div className="flex space-x-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                handlePageChange(
                                                    pagination.currentPage - 1
                                                )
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
                                                handlePageChange(
                                                    pagination.currentPage + 1
                                                )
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
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center bg-gray-50 rounded-lg p-8">
                            <div className="text-center">
                                <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                                <h3 className="mt-2 text-lg font-medium">
                                    No bookings found
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {bookings.length === 0
                                        ? "No bookings have been made yet."
                                        : "Try adjusting your search or filter to find what you're looking for."}
                                </p>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Booking Details Dialog */}
            {selectedBooking && (
                <BookingDetailsDialog
                    booking={selectedBooking}
                    isOpen={isViewDialogOpen}
                    onOpenChange={setIsViewDialogOpen}
                />
            )}

            {/* Create Booking Dialog */}
            <CreateBookingDialog
                isOpen={isNewBookingDialogOpen}
                onOpenChange={setIsNewBookingDialogOpen}
                onSubmit={handleCreateBooking}
                formData={newBooking}
                onInputChange={handleInputChange}
                treks={treks}
                customers={customers}
                treksLoading={treksLoading}
                customersLoading={customersLoading}
                existingTravelers={existingTravelers}
                existingTravelersLoading={existingTravelersLoading}
                addTraveler={addTraveler}
                removeTraveler={removeTraveler}
                updateTraveler={updateTraveler}
                selectExistingTraveler={selectExistingTraveler}
            />

            {/* Update Status Dialog */}
            {selectedBooking && (
                <UpdateStatusDialog
                    booking={selectedBooking}
                    isOpen={isStatusDialogOpen}
                    onOpenChange={setIsStatusDialogOpen}
                    onUpdate={updateBookingStatus}
                />
            )}
        </div>
    );
};

// Booking Details Dialog Component
const BookingDetailsDialog = ({ booking, isOpen, onOpenChange }) => {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl">
                <DialogHeader>
                    <DialogTitle>Booking Details</DialogTitle>
                    <DialogDescription>
                        Complete booking information and participant details
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold border-b pb-2">
                                Booking Information
                            </h3>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="font-medium">
                                        Booking ID:
                                    </span>
                                    <span>#{booking.id}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="font-medium">Status:</span>
                                    <Badge
                                        className={getStatusBadgeColor(
                                            booking.status
                                        )}
                                    >
                                        {booking.status}
                                    </Badge>
                                </div>
                                <div className="flex justify-between">
                                    <span className="font-medium">
                                        Payment Status:
                                    </span>
                                    <Badge
                                        className={getPaymentBadgeColor(
                                            booking.paymentStatus ||
                                                booking.payment_status
                                        )}
                                    >
                                        {booking.paymentStatus ||
                                            booking.payment_status}
                                    </Badge>
                                </div>
                                <div className="flex justify-between">
                                    <span className="font-medium">
                                        Booking Date:
                                    </span>
                                    <span>
                                        {booking.bookingDetails?.bookingTime
                                            ? format(
                                                  new Date(
                                                      booking.bookingDetails.bookingTime
                                                  ),
                                                  "MMM dd, yyyy"
                                              )
                                            : booking.booking_date ||
                                              booking.created_at
                                            ? format(
                                                  new Date(
                                                      booking.booking_date ||
                                                          booking.created_at
                                                  ),
                                                  "MMM dd, yyyy"
                                              )
                                            : "N/A"}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="font-medium">
                                        Total Amount:
                                    </span>
                                    <span className="font-semibold">
                                        {booking.amount ||
                                            `₹${(
                                                booking.final_amount ||
                                                booking.total_amount ||
                                                0
                                            ).toLocaleString()}`}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold border-b pb-2">
                                Trek Information
                            </h3>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="font-medium">Trek:</span>
                                    <span>
                                        {booking.trekName ||
                                            booking.trek?.title ||
                                            "N/A"}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="font-medium">
                                        Destination:
                                    </span>
                                    <span>
                                        {booking.trekDetails?.destination ||
                                            booking.trek?.destination ||
                                            "N/A"}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="font-medium">
                                        Start Date:
                                    </span>
                                    <span>
                                        {booking.date
                                            ? format(
                                                  new Date(booking.date),
                                                  "MMM dd, yyyy"
                                              )
                                            : booking.trek?.start_date
                                            ? format(
                                                  new Date(
                                                      booking.trek.start_date
                                                  ),
                                                  "MMM dd, yyyy"
                                              )
                                            : "TBD"}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="font-medium">
                                        Duration:
                                    </span>
                                    <span>
                                        {booking.trekDetails?.duration ||
                                            booking.trek?.duration ||
                                            "N/A"}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="font-medium">
                                        Base Price:
                                    </span>
                                    <span>
                                        ₹
                                        {(
                                            booking.trek?.base_price || 0
                                        ).toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Customer Information */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold border-b pb-2">
                            Customer Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-center gap-3">
                                <User className="h-4 w-4 text-gray-500" />
                                <div>
                                    <div className="font-medium">
                                        {booking.userName ||
                                            booking.user?.name ||
                                            "N/A"}
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        Customer
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Mail className="h-4 w-4 text-gray-500" />
                                <div>
                                    <div className="font-medium">
                                        {booking.customerDetails?.email ||
                                            booking.user?.email ||
                                            "N/A"}
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        Email
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Phone className="h-4 w-4 text-gray-500" />
                                <div>
                                    <div className="font-medium">
                                        {booking.contact ||
                                            booking.user?.phone ||
                                            "N/A"}
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        Phone
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Travelers */}
                    {booking.travelers && booking.travelers.length > 0 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold border-b pb-2">
                                Travelers ({booking.travelers.length})
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {booking.travelers.map((traveler, index) => (
                                    <div
                                        key={index}
                                        className="border rounded-lg p-4"
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="font-medium">
                                                {traveler.name}
                                                {traveler.is_primary && (
                                                    <Badge
                                                        variant="default"
                                                        className="ml-2"
                                                    >
                                                        Primary
                                                    </Badge>
                                                )}
                                            </div>
                                            <Badge variant="outline">
                                                {traveler.age} years
                                            </Badge>
                                        </div>
                                        <div className="text-sm text-gray-500 space-y-1">
                                            <div>Gender: {traveler.gender}</div>
                                            <div>Phone: {traveler.phone}</div>
                                            {traveler.email && (
                                                <div>
                                                    Email: {traveler.email}
                                                </div>
                                            )}
                                            {traveler.emergency_contact_phone && (
                                                <div>
                                                    Emergency:{" "}
                                                    {
                                                        traveler.emergency_contact_name
                                                    }{" "}
                                                    (
                                                    {
                                                        traveler.emergency_contact_phone
                                                    }
                                                    )
                                                </div>
                                            )}
                                            {traveler.medical_conditions && (
                                                <div>
                                                    Medical:{" "}
                                                    {
                                                        traveler.medical_conditions
                                                    }
                                                </div>
                                            )}
                                            {traveler.dietary_restrictions && (
                                                <div>
                                                    Dietary:{" "}
                                                    {
                                                        traveler.dietary_restrictions
                                                    }
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

// Update Status Dialog Component
const UpdateStatusDialog = ({ booking, isOpen, onOpenChange, onUpdate }) => {
    const [status, setStatus] = useState(booking.status);
    const [loading, setLoading] = useState(false);

    const handleUpdate = async () => {
        try {
            setLoading(true);
            await onUpdate(booking.id, status);
        } catch (error) {
            console.error("Error updating status:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Update Booking Status</DialogTitle>
                    <DialogDescription>
                        Update the status for booking #{booking.id}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="status">Status</Label>
                        <Select value={status} onValueChange={setStatus}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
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

                    {/* Booking Details */}
                    <div className="border-t pt-4">
                        <h3 className="text-lg font-semibold mb-3">
                            Booking Details
                        </h3>
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <span>Trek:</span>
                                <span>
                                    {booking.trek?.title ||
                                        booking.trek?.name ||
                                        "N/A"}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span>Customer:</span>
                                <span>
                                    {booking.user?.name ||
                                        booking.customer?.name ||
                                        "N/A"}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span>Total Amount:</span>
                                <span>
                                    ₹
                                    {(
                                        booking.final_amount ||
                                        booking.total_amount ||
                                        0
                                    ).toLocaleString()}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span>Current Status:</span>
                                <span className="font-medium">
                                    {booking.status}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={loading}
                    >
                        Cancel
                    </Button>
                    <Button onClick={handleUpdate} disabled={loading}>
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Updating...
                            </>
                        ) : (
                            "Update Status"
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

// Create Booking Dialog Component
const CreateBookingDialog = ({
    isOpen,
    onOpenChange,
    onSubmit,
    formData,
    onInputChange,
    treks,
    customers,
    treksLoading,
    customersLoading,
    existingTravelers,
    existingTravelersLoading,
    addTraveler,
    removeTraveler,
    updateTraveler,
    selectExistingTraveler,
}) => {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Create New Booking</DialogTitle>
                    <DialogDescription>
                        Add a new booking for a customer
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                    {/* Basic Booking Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="trekId">Trek *</Label>
                            <Select
                                value={formData.trekId.toString()}
                                onValueChange={(value) =>
                                    onInputChange({
                                        target: {
                                            name: "trekId",
                                            value: parseInt(value),
                                        },
                                    })
                                }
                                disabled={treksLoading}
                            >
                                <SelectTrigger>
                                    <SelectValue
                                        placeholder={
                                            treksLoading
                                                ? "Loading treks..."
                                                : "Select trek"
                                        }
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    {treks
                                        .filter(
                                            (trek) => trek.status === "active"
                                        )
                                        .map((trek) => (
                                            <SelectItem
                                                key={trek.id}
                                                value={trek.id.toString()}
                                            >
                                                {trek.name || trek.title} - ₹
                                                {trek.price || trek.base_price}
                                            </SelectItem>
                                        ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="customerId">Customer *</Label>
                            <Select
                                value={formData.customerId.toString()}
                                onValueChange={(value) =>
                                    onInputChange({
                                        target: {
                                            name: "customerId",
                                            value: parseInt(value),
                                        },
                                    })
                                }
                                disabled={customersLoading}
                            >
                                <SelectTrigger>
                                    <SelectValue
                                        placeholder={
                                            customersLoading
                                                ? "Loading customers..."
                                                : "Select customer"
                                        }
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    {customers.map((customer) => (
                                        <SelectItem
                                            key={customer.id}
                                            value={customer.id.toString()}
                                        >
                                            {customer.name} - {customer.email}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="status">Status</Label>
                            <Select
                                value={formData.status}
                                onValueChange={(value) =>
                                    onInputChange({
                                        target: { name: "status", value },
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
                        <div className="space-y-2">
                            <Label htmlFor="paymentStatus">
                                Payment Status
                            </Label>
                            <Select
                                value={formData.paymentStatus}
                                onValueChange={(value) =>
                                    onInputChange({
                                        target: {
                                            name: "paymentStatus",
                                            value,
                                        },
                                    })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select payment status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pending">
                                        Pending
                                    </SelectItem>
                                    <SelectItem value="completed">
                                        Completed
                                    </SelectItem>
                                    <SelectItem value="refunded">
                                        Refunded
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="specialRequests">
                                Special Requests
                            </Label>
                            <Input
                                name="specialRequests"
                                value={formData.specialRequests}
                                onChange={onInputChange}
                                placeholder="Any special requests or notes..."
                            />
                        </div>
                    </div>

                    {/* Travelers Section */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold">
                                Travelers ({formData.travelers.length})
                            </h3>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={addTraveler}
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Add Traveler
                            </Button>
                        </div>

                        {existingTravelers.length > 0 && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                <p className="text-sm text-blue-700">
                                    💡{" "}
                                    <strong>{existingTravelers.length}</strong>{" "}
                                    existing traveler
                                    {existingTravelers.length > 1
                                        ? "s"
                                        : ""}{" "}
                                    found for this customer. You can select from
                                    the dropdown above each traveler form to
                                    auto-fill their details.
                                </p>
                            </div>
                        )}

                        <div className="space-y-4">
                            {formData.travelers.map((traveler, index) => (
                                <div
                                    key={index}
                                    className="border rounded-lg p-4 space-y-4"
                                >
                                    <div className="flex justify-between items-center">
                                        <h4 className="font-medium">
                                            Traveler {index + 1}
                                        </h4>
                                        <div className="flex gap-2">
                                            {existingTravelers.length > 0 && (
                                                <Select
                                                    onValueChange={(
                                                        travelerId
                                                    ) => {
                                                        const selectedTraveler =
                                                            existingTravelers.find(
                                                                (t) =>
                                                                    t.id.toString() ===
                                                                    travelerId
                                                            );
                                                        if (selectedTraveler) {
                                                            selectExistingTraveler(
                                                                index,
                                                                selectedTraveler
                                                            );
                                                        }
                                                    }}
                                                    disabled={
                                                        existingTravelersLoading
                                                    }
                                                >
                                                    <SelectTrigger className="w-48">
                                                        <SelectValue placeholder="Select existing traveler" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {existingTravelers.map(
                                                            (traveler) => (
                                                                <SelectItem
                                                                    key={
                                                                        traveler.id
                                                                    }
                                                                    value={traveler.id.toString()}
                                                                >
                                                                    {
                                                                        traveler.name
                                                                    }{" "}
                                                                    (
                                                                    {
                                                                        traveler.age
                                                                    }{" "}
                                                                    years)
                                                                </SelectItem>
                                                            )
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            )}
                                            {formData.travelers.length > 1 && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        removeTraveler(index)
                                                    }
                                                >
                                                    Remove
                                                </Button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Name *</Label>
                                            <Input
                                                value={traveler.name}
                                                onChange={(e) =>
                                                    updateTraveler(
                                                        index,
                                                        "name",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Full name"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Age *</Label>
                                            <Input
                                                type="number"
                                                value={traveler.age}
                                                onChange={(e) =>
                                                    updateTraveler(
                                                        index,
                                                        "age",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Age"
                                                min="1"
                                                max="120"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Gender</Label>
                                            <Select
                                                value={traveler.gender}
                                                onValueChange={(value) =>
                                                    updateTraveler(
                                                        index,
                                                        "gender",
                                                        value
                                                    )
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="male">
                                                        Male
                                                    </SelectItem>
                                                    <SelectItem value="female">
                                                        Female
                                                    </SelectItem>
                                                    <SelectItem value="other">
                                                        Other
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Phone *</Label>
                                            <Input
                                                value={traveler.phone}
                                                onChange={(e) =>
                                                    updateTraveler(
                                                        index,
                                                        "phone",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Phone number"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Email</Label>
                                            <Input
                                                value={traveler.email}
                                                onChange={(e) =>
                                                    updateTraveler(
                                                        index,
                                                        "email",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Email address"
                                                type="email"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>
                                                Emergency Contact Name
                                            </Label>
                                            <Input
                                                value={
                                                    traveler.emergency_contact_name
                                                }
                                                onChange={(e) =>
                                                    updateTraveler(
                                                        index,
                                                        "emergency_contact_name",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Emergency contact name"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>
                                                Emergency Contact Phone
                                            </Label>
                                            <Input
                                                value={
                                                    traveler.emergency_contact_phone
                                                }
                                                onChange={(e) =>
                                                    updateTraveler(
                                                        index,
                                                        "emergency_contact_phone",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Emergency contact number"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>
                                                Emergency Contact Relation
                                            </Label>
                                            <Input
                                                value={
                                                    traveler.emergency_contact_relation
                                                }
                                                onChange={(e) =>
                                                    updateTraveler(
                                                        index,
                                                        "emergency_contact_relation",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="e.g., Spouse, Parent, Friend"
                                            />
                                        </div>
                                        <div className="space-y-2 md:col-span-2">
                                            <Label>Medical Conditions</Label>
                                            <Input
                                                value={
                                                    traveler.medical_conditions
                                                }
                                                onChange={(e) =>
                                                    updateTraveler(
                                                        index,
                                                        "medical_conditions",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Any medical conditions or allergies..."
                                            />
                                        </div>
                                        <div className="space-y-2 md:col-span-2">
                                            <Label>Dietary Restrictions</Label>
                                            <Input
                                                value={
                                                    traveler.dietary_restrictions
                                                }
                                                onChange={(e) =>
                                                    updateTraveler(
                                                        index,
                                                        "dietary_restrictions",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="e.g., Vegetarian, Vegan, Gluten-free..."
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={onSubmit}
                        className="flex items-center gap-2"
                    >
                        <CreditCard className="h-4 w-4" />
                        Pay & Create Booking
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default Bookings;
