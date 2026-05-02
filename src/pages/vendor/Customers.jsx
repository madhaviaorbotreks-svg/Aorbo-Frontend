import React, { useState, useMemo, useEffect } from "react";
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
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
    Download,
    Search,
    Filter,
    Phone,
    Mail,
    CalendarIcon,
    Users,
    MapPin,
    ChevronDown,
    ChevronRight,
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import {
    getCustomerOverview,
    getAllCustomers,
    getAvailableTreks,
    getBookingTravelers,
} from "@/services/bookingService";

export default function Customers() {
    const [searchTerm, setSearchTerm] = useState("");
    const [trekFilter, setTrekFilter] = useState("all");
    const [paymentFilter, setPaymentFilter] = useState("all");
    const [dateFilter, setDateFilter] = useState("all");
    const [customFromDate, setCustomFromDate] = useState(undefined);
    const [customToDate, setCustomToDate] = useState(undefined);
    const [currentPage, setCurrentPage] = useState(1);
    const [viewMode, setViewMode] = useState("list");
    const recordsPerPage = 20;

    // Dynamic data state
    const [customers, setCustomers] = useState([]);
    const [customerOverview, setCustomerOverview] = useState(null);
    const [availableTreks, setAvailableTreks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalCount: 0,
        limit: 20,
    });

    // Dropdown state
    const [expandedRows, setExpandedRows] = useState(new Set());
    const [travelerData, setTravelerData] = useState({});
    const [loadingTravelers, setLoadingTravelers] = useState(new Set());

    // Fetch dynamic data
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                // Fetch data in parallel
                const [overviewData, customersData, treksData] =
                    await Promise.all([
                        getCustomerOverview(),
                        getAllCustomers(
                            {
                                search: searchTerm,
                                trekFilter,
                                paymentFilter,
                                dateFilter,
                                customFromDate,
                                customToDate,
                                viewMode,
                            },
                            {
                                page: currentPage,
                                limit: recordsPerPage,
                            }
                        ),
                        getAvailableTreks(),
                    ]);

                setCustomerOverview(overviewData);
                setCustomers(customersData.customers);
                setAvailableTreks(treksData);
                // Set pagination data from API response
                if (customersData.pagination) {
                    setPagination(customersData.pagination);
                }
                setError(null);
            } catch (err) {
                console.error("Error fetching customer data:", err);
                setError(err.message);
                setCustomerOverview({
                    totalCustomers: 0,
                    fullPaidCount: 0,
                    partialPaidCount: 0,
                    cancelledCount: 0,
                    totalRevenue: 0,
                });
                setCustomers([]);
                setAvailableTreks([]);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [
        searchTerm,
        trekFilter,
        paymentFilter,
        dateFilter,
        customFromDate,
        customToDate,
        currentPage,
    ]);

    const searchLower = (searchTerm || "").toLowerCase().trim();
    const safeLower = (v) => (typeof v === "string" ? v.toLowerCase() : "");
    const includesCI = (source, queryLower) => {
        // if no query, always match
        if (!queryLower) return true;
        return safeLower(source ?? "").includes(queryLower);
    };

    const customersByTrek = useMemo(() => {
        const grouped = customers.reduce((acc, customer) => {
            if (!acc[customer.trekId]) {
                acc[customer.trekId] = [];
            }
            acc[customer.trekId].push(customer);
            return acc;
        }, {});
        return grouped;
    }, [customers]);

    const uniqueTreks = availableTreks.map((trek) => ({
        id: trek.id,
        name: trek.title || trek.name,
        date: trek.batches?.[0]?.start_date || null,
        captain: trek.captain?.name || "Not Available",
        customerCount: customersByTrek[trek.id]?.length || 0,
    }));

    // Since filtering is now done server-side, we just use customers directly
    const filteredCustomers = useMemo(() => {
        return customers.sort(
            (a, b) =>
                new Date(b.bookingTime || "").getTime() -
                new Date(a.bookingTime || "").getTime()
        );
    }, [customers]);

    const filteredCustomersByTrek = useMemo(() => {
        const grouped = filteredCustomers.reduce((acc, customer) => {
            if (!acc[customer.trekId]) {
                acc[customer.trekId] = [];
            }
            acc[customer.trekId].push(customer);
            return acc;
        }, {});
        return grouped;
    }, [filteredCustomers]);

    // Use server-side pagination data instead of calculating locally
    const totalPages = pagination.totalPages;
    const totalCustomers = pagination.totalCount;

    const getPaymentStatusBadge = (status) => {
        switch (status) {
            case "full":
                return (
                    <Badge className="bg-green-100 text-green-800 border-green-200">
                        Full Paid
                    </Badge>
                );
            case "partial":
                return (
                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                        Partial Paid
                    </Badge>
                );
            case "cancelled":
                return (
                    <Badge className="bg-red-100 text-red-800 border-red-200">
                        Cancelled
                    </Badge>
                );
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    const exportToCSV = async () => {
        try {
            // Fetch travelers for all bookings
            const customersWithTravelers = await Promise.all(
                customers.map(async (customer) => {
                    try {
                        const travelersData = await getBookingTravelers(customer.bookingId);
                        return {
                            ...customer,
                            travelers: travelersData?.travelers || []
                        };
                    } catch (error) {
                        console.error(`Error fetching travelers for booking ${customer.bookingId}:`, error);
                        return {
                            ...customer,
                            travelers: []
                        };
                    }
                })
            );

            const headers = [
                "Booking ID",
                "Trek Name",
                "TBR ID",
                "Trek Date",
                "Booking Date",
                "Booking Time",
                "Slots Booked",
                "Payment Status",
                "Amount",
                "Customer ID",
                "Customer Name",
                "Customer Phone",
                "Customer Email",
                "Captain",
                "Traveler Details"
            ];

            const csvData = customersWithTravelers.map((customer) => {
                const bookingDate = customer.bookingTime ? new Date(customer.bookingTime) : null;
                const dateStr = bookingDate ? bookingDate.toLocaleDateString("en-IN") : "-";
                const timeStr = bookingDate ? bookingDate.toLocaleTimeString("en-IN", {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                }) : "-";

                // Format traveler details as a single string
                let travelerDetails = "No travelers";
                if (customer.travelers && customer.travelers.length > 0) {
                    travelerDetails = customer.travelers.map((traveler, index) =>
                        `${index + 1}. ${traveler.name || 'N/A'} (Age: ${traveler.age || 'N/A'}, Gender: ${traveler.gender || 'N/A'})`
                    ).join('; ');
                }

                return [
                    customer.bookingId ?? "N/A",
                    customer.trekName ?? "",
                    customer.tbrId || customer.trekId || "N/A",
                    customer.trekDate ?? "",
                    dateStr,
                    timeStr,
                    customer.totalTravelers || customer.slotsBooked || "N/A",
                    customer.paymentStatus ?? "",
                    customer.amount ?? "",
                    customer.id ?? "",
                    customer.name ?? "",
                    customer.phone ?? "",
                    customer.email ?? "",
                    customer.captain ?? "",
                    travelerDetails
                ];
            });

            const csvContent = [headers, ...csvData]
                .map((row) => row.map((field) => `"${field}"`).join(","))
                .join("\n");

            const blob = new Blob([csvContent], { type: "text/csv" });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "all-customers-export.csv";
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Error exporting customers:", error);
            alert("Failed to export data. Please try again.");
        }
    };

    const clearAllFilters = () => {
        setSearchTerm("");
        setTrekFilter("all");
        setPaymentFilter("all");
        setDateFilter("all");
        setCustomFromDate(undefined);
        setCustomToDate(undefined);
        setCurrentPage(1);
    };

    const overviewTotalCustomers = customerOverview?.uniqueCustomers || customerOverview?.totalCustomers || pagination.totalCount;
    const fullPaidCount =
        customerOverview?.fullPaidCount ||
        customers.filter((c) => c.paymentStatus === "full").length;
    const partialPaidCount =
        customerOverview?.partialPaidCount ||
        customers.filter((c) => c.paymentStatus === "partial").length;
    const cancelledCount =
        customerOverview?.cancelledCount ||
        customers.filter((c) => c.paymentStatus === "cancelled").length;
    const totalRevenue =
        customerOverview?.totalRevenue ||
        customers.reduce((sum, c) => sum + (c.amount || 0), 0);

    const disputesByCustomer = useMemo(() => {
        // For now, return empty disputes map as we'll implement disputes API later
        return {};
    }, []);

    // Handle dropdown toggle
    const handleDropdownToggle = async (customerId, bookingId) => {
        // Use bookingId as the unique key since it's unique per booking
        const uniqueKey = `${customerId}-${bookingId}`;
        const isExpanded = expandedRows.has(uniqueKey);
        
        if (isExpanded) {
            // Collapse
            setExpandedRows(prev => {
                const newSet = new Set(prev);
                newSet.delete(uniqueKey);
                return newSet;
            });
        } else {
            // Expand and fetch traveler data
            setExpandedRows(prev => new Set(prev).add(uniqueKey));
            
            if (!travelerData[bookingId] && !loadingTravelers.has(bookingId)) {
                setLoadingTravelers(prev => new Set(prev).add(bookingId));
                
                try {
                    const data = await getBookingTravelers(bookingId);
                    setTravelerData(prev => ({
                        ...prev,
                        [bookingId]: data?.travelers || []
                    }));
                } catch (error) {
                    console.error("Error fetching travelers:", error);
                    setTravelerData(prev => ({
                        ...prev,
                        [bookingId]: []
                    }));
                } finally {
                    setLoadingTravelers(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(bookingId);
                        return newSet;
                    });
                }
            }
        }
    };

    const renderCustomerDisputeBadge = (customerId) => {
        const meta = disputesByCustomer[customerId];
        if (!meta)
            return <span className="text-xs text-muted-foreground">—</span>;
        const hasActive = meta.active > 0;
        return (
            <Link to={`/vendor/disputes?customerId=${customerId}`}>
                <Badge
                    className={
                        hasActive
                            ? "bg-red-100 text-red-800 border-red-200"
                            : "bg-green-100 text-green-800 border-green-200"
                    }
                >
                    {hasActive ? `Active ${meta.active}` : "Resolved"}
                </Badge>
            </Link>
        );
    };

    return (
        <div className="min-h-screen bg-background">
            <main className="container mx-auto px-4 py-8">
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-foreground mb-2">
                        Customer Management
                    </h2>
                    <p className="text-muted-foreground">
                        Global view of all customers across all treks
                    </p>
                    {error && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-red-700 text-sm">
                                Error loading data: {error}
                            </p>
                        </div>
                    )}
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 mb-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Customers
                            </CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {loading ? "..." : overviewTotalCustomers}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Full Paid
                            </CardTitle>
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">
                                {loading ? "..." : fullPaidCount}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Partial Paid
                            </CardTitle>
                            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-yellow-600">
                                {loading ? "..." : partialPaidCount}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Cancelled
                            </CardTitle>
                            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">
                                {loading ? "..." : cancelledCount}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Revenue
                            </CardTitle>
                            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-lg font-bold">
                                {loading
                                    ? "..."
                                    : `₹${totalRevenue.toLocaleString('en-IN')}`}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card className="mb-6">
                    <CardContent className="pt-6">
                        <div className="flex flex-wrap gap-4 items-center mb-4">
                            <div className="flex items-center gap-2">
                                <Search className="h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search customers, phone, email, trek..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="w-80"
                                />
                            </div>

                            <Select
                                value={trekFilter}
                                onValueChange={setTrekFilter}
                            >
                                <SelectTrigger className="w-48">
                                    <SelectValue placeholder="Select Trek" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Treks
                                    </SelectItem>
                                    {availableTreks.map((trek) => (
                                        <SelectItem
                                            key={trek.id}
                                            value={trek.id}
                                        >
                                            {trek.title || trek.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={paymentFilter}
                                onValueChange={setPaymentFilter}
                            >
                                <SelectTrigger className="w-40">
                                    <SelectValue placeholder="Payment Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Status
                                    </SelectItem>
                                    <SelectItem value="full">
                                        Full Paid
                                    </SelectItem>
                                    <SelectItem value="partial">
                                        Partial Paid
                                    </SelectItem>
                                    <SelectItem value="cancelled">
                                        Cancelled
                                    </SelectItem>
                                </SelectContent>
                            </Select>

                            <Select
                                value={dateFilter}
                                onValueChange={setDateFilter}
                            >
                                <SelectTrigger className="w-40">
                                    <SelectValue placeholder="Date Range" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Dates
                                    </SelectItem>
                                    <SelectItem value="this-week">
                                        This Week
                                    </SelectItem>
                                    <SelectItem value="this-month">
                                        This Month
                                    </SelectItem>
                                    <SelectItem value="custom">
                                        Custom Range
                                    </SelectItem>
                                </SelectContent>
                            </Select>

                            <Select
                                value={viewMode}
                                onValueChange={(value) => setViewMode(value)}
                            >
                                <SelectTrigger className="w-32">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="grouped">
                                        By Trek
                                    </SelectItem>
                                    <SelectItem value="list">
                                        List View
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {dateFilter === "custom" && (
                            <div className="flex items-center gap-4 mb-4">
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            className="w-40 justify-start text-left font-normal bg-transparent"
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {customFromDate
                                                ? format(customFromDate, "PPP")
                                                : "From date"}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent
                                        className="w-auto p-0"
                                        align="start"
                                    >
                                        <Calendar
                                            mode="single"
                                            selected={customFromDate}
                                            onSelect={setCustomFromDate}
                                            initialFocus
                                        />
                                    </PopoverContent>
                                </Popover>

                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            className="w-40 justify-start text-left font-normal bg-transparent"
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {customToDate
                                                ? format(customToDate, "PPP")
                                                : "To date"}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent
                                        className="w-auto p-0"
                                        align="start"
                                    >
                                        <Calendar
                                            mode="single"
                                            selected={customToDate}
                                            onSelect={setCustomToDate}
                                            initialFocus
                                        />
                                    </PopoverContent>
                                </Popover>
                            </div>
                        )}

                        <div className="flex gap-2">
                            <Button variant="outline" onClick={clearAllFilters}>
                                <Filter className="h-4 w-4 mr-2" />
                                Clear All Filters
                            </Button>

                            <Button onClick={exportToCSV} variant="outline">
                                <Download className="h-4 w-4 mr-2" />
                                Export CSV
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {viewMode === "grouped" ? (
                    <div className="space-y-6">
                        {Object.entries(filteredCustomersByTrek).map(
                            ([trekId, customers]) => {
                                const trekInfo = uniqueTreks.find(
                                    (t) => t.id === trekId
                                );
                                if (customers.length === 0)
                                    return null;
                                
                                // If trek not found in availableTreks, create a basic trekInfo
                                const displayTrekInfo = trekInfo || {
                                    id: trekId,
                                    name: customers[0]?.trekName || `Trek ID: ${trekId}`,
                                    date: customers[0]?.trekDate || null,
                                    captain: customers[0]?.captain || "Not Available",
                                    customerCount: customers.length
                                };

                                const fullPaid = customers.filter(
                                    (c) => c.paymentStatus === "full"
                                ).length;
                                const partialPaid = customers.filter(
                                    (c) => c.paymentStatus === "partial"
                                ).length;
                                const cancelled = customers.filter(
                                    (c) => c.paymentStatus === "cancelled"
                                ).length;
                                const totalRevenue = customers.reduce(
                                    (sum, c) => sum + (c.amount || 0),
                                    0
                                );

                                return (
                                    <Card key={trekId}>
                                        <CardHeader className="pb-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <MapPin className="h-5 w-5 text-primary" />
                                                    <div>
                                                        <CardTitle className="text-lg">
                                                            {displayTrekInfo.name}
                                                        </CardTitle>
                                                        <p className="text-sm text-muted-foreground">
                                                            {displayTrekInfo.date ? new Date(
                                                                displayTrekInfo.date
                                                            ).toLocaleDateString(
                                                                "en-IN"
                                                            ) : "Date not set"}{" "}
                                                            • Captain:{" "}
                                                            {displayTrekInfo.captain}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex gap-4 text-sm">
                                                    <div className="text-center">
                                                        <div className="font-semibold text-green-600">
                                                            {fullPaid}
                                                        </div>
                                                        <div className="text-muted-foreground">
                                                            Full Paid
                                                        </div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="font-semibold text-yellow-600">
                                                            {partialPaid}
                                                        </div>
                                                        <div className="text-muted-foreground">
                                                            Partial
                                                        </div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="font-semibold text-red-600">
                                                            {cancelled}
                                                        </div>
                                                        <div className="text-muted-foreground">
                                                            Cancelled
                                                        </div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="font-semibold">
                                                            ₹
                                                            {totalRevenue.toLocaleString('en-IN')}
                                                        </div>
                                                        <div className="text-muted-foreground">
                                                            Revenue
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="overflow-x-auto">
                                                <table className="w-full border-collapse">
                                                    <thead className="bg-muted/30">
                                                        <tr className="border-b">
                                                            <th className="text-left p-3 font-medium">
                                                                Customer Details
                                                            </th>
                                                            <th className="text-left p-3 font-medium">
                                                                Booking Details
                                                            </th>
                                                            <th className="text-left p-3 font-medium">
                                                                Contact Info
                                                            </th>
                                                            <th className="text-center p-3 font-medium">
                                                                Payment
                                                            </th>
                                                            <th className="text-right p-3 font-medium">
                                                                Amount
                                                            </th>
{/* Actions column header - Hidden as per user request */}
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {customers.map(
                                                            (customer) => {
                                                                const meta =
                                                                    disputesByCustomer[
                                                                        customer
                                                                            .id
                                                                    ];
                                                                const hasDispute =
                                                                    !!meta &&
                                                                    meta.total >
                                                                        0;
                                                                return (
                                                                    <>
                                                                        <tr
                                                                            key={
                                                                                customer.id
                                                                            }
                                                                            className={`${
                                                                                hasDispute
                                                                                    ? "bg-red-50 "
                                                                                    : ""
                                                                            }border-b hover:bg-muted/20 transition-colors`}
                                                                        >
                                                                        <td className="p-3">
                                                                            <div className="flex items-center gap-2">
                                                                                <div className="flex-1">
                                                                                    <p className="font-medium text-foreground">
                                                                                        {customer.name}
                                                                                    </p>
                                                                                    <p className="text-sm text-muted-foreground">
                                                                                        ID: {customer.id}
                                                                                    </p>
                                                                                </div>
                                                                                <Button
                                                                                    variant="ghost"
                                                                                    size="sm"
                                                                                    onClick={() => handleDropdownToggle(customer.id, customer.bookingId)}
                                                                                    className="h-8 w-8 p-0 hover:bg-muted/50"
                                                                                >
                                                                                    {expandedRows.has(`${customer.id}-${customer.bookingId}`) ? (
                                                                                        <ChevronDown className="h-4 w-4" />
                                                                                    ) : (
                                                                                        <ChevronRight className="h-4 w-4" />
                                                                                    )}
                                                                                </Button>
                                                                            </div>
                                                                        </td>
                                                                        <td className="p-3">
                                                                            <div>
                                                                                <p className="text-sm font-medium">
                                                                                    {customer.bookingTime
                                                                                        ? new Date(
                                                                                              customer.bookingTime
                                                                                          ).toLocaleDateString(
                                                                                              "en-IN"
                                                                                          )
                                                                                        : "-"}
                                                                                </p>
                                                                                <p className="text-xs text-muted-foreground">
                                                                                    {customer.bookingTime
                                                                                        ? new Date(customer.bookingTime).toLocaleTimeString('en-IN', {
                                                                                            hour: '2-digit',
                                                                                            minute: '2-digit',
                                                                                            hour12: true
                                                                                        })
                                                                                        : "-"}
                                                                                </p>
                                                                                <p className="text-xs text-muted-foreground">
                                                                                    Booking ID: {customer.bookingId || "N/A"}
                                                                                </p>
                                                                                <p className="text-xs text-muted-foreground">
                                                                                    Slots: {customer.totalTravelers || customer.slotsBooked || "N/A"}
                                                                                </p>
                                                                            </div>
                                                                        </td>
                                                                        <td className="p-3">
                                                                            <div className="space-y-1">
                                                                                <div className="flex items-center gap-2">
                                                                                    <Phone className="h-3 w-3 text-muted-foreground" />
                                                                                    <span className="text-sm">
                                                                                        {
                                                                                            customer.phone
                                                                                        }
                                                                                    </span>
                                                                                </div>
                                                                                <div className="flex items-center gap-2">
                                                                                    <Mail className="h-3 w-3 text-muted-foreground" />
                                                                                    <span className="text-sm">
                                                                                        {
                                                                                            customer.email
                                                                                        }
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                        </td>
                                                                        <td className="p-3 text-center">
                                                                            {getPaymentStatusBadge(
                                                                                customer.paymentStatus
                                                                            )}
                                                                        </td>
                                                                        <td className="p-3 text-right">
                                                                            <div>
                                                                                <p className="font-medium">
                                                                                    ₹{customer.amount?.toLocaleString('en-IN') || '0'}
                                                                                </p>
                                                                            </div>
                                                                        </td>
{/* Actions column - Hidden as per user request */}
                                                                    </tr>
                                                                    
                                                                    {/* Collapsible traveler details row for grouped view */}
                                                                    {expandedRows.has(`${customer.id}-${customer.bookingId}`) && (
                                                                        <tr className="bg-muted/20">
                                                                            <td colSpan="5" className="p-4">
                                                                                <div className="bg-white rounded-lg border p-4 space-y-4">
                                                                                    
                                                                                    {/* Primary Customer Details */}
                                                                                    <div className="border-b pb-3">
                                                                                        <h4 className="font-semibold text-sm mb-3 text-primary flex items-center gap-2">
                                                                                            <Users className="h-4 w-4" />
                                                                                            Primary Customer
                                                                                        </h4>
                                                                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                                                            <div>
                                                                                                <p className="text-xs text-muted-foreground">Name</p>
                                                                                                <p className="font-medium text-sm">{customer.name}</p>
                                                                                            </div>
                                                                                            <div>
                                                                                                <p className="text-xs text-muted-foreground">Contact</p>
                                                                                                <p className="font-medium text-sm">{customer.phone}</p>
                                                                                                <p className="text-xs text-muted-foreground">{customer.email}</p>
                                                                                            </div>
                                                                                            <div>
                                                                                                <p className="text-xs text-muted-foreground">Age</p>
                                                                                                <p className="font-medium text-sm">{travelerData[customer.bookingId]?.[0]?.age || 'N/A'}</p>
                                                                                            </div>
                                                                                            <div>
                                                                                                <p className="text-xs text-muted-foreground">Gender</p>
                                                                                                <p className="font-medium text-sm">{travelerData[customer.bookingId]?.[0]?.gender || 'N/A'}</p>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>

                                                                                    {/* Sub-Travelers */}
                                                                                    {loadingTravelers.has(customer.bookingId) ? (
                                                                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                                                                                            Loading travelers...
                                                                                        </div>
                                                                                    ) : travelerData[customer.bookingId]?.length > 1 ? (
                                                                                        <div className="border-b pb-3">
                                                                                            <h4 className="font-semibold text-sm mb-3 text-primary">
                                                                                                Sub-Travelers ({travelerData[customer.bookingId].length - 1})
                                                                                            </h4>
                                                                                            <div className="space-y-2">
                                                                                                {travelerData[customer.bookingId].slice(1).map((traveler, index) => (
                                                                                                    <div key={`sub-traveler-${customer.bookingId}-${traveler.id || index}`} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                                                                                                        <span className="font-medium text-sm">{traveler.name}</span>
                                                                                                        <div className="flex gap-4 text-sm text-muted-foreground">
                                                                                                            <span>Age: {traveler.age || 'N/A'}</span>
                                                                                                            <span>Gender: {traveler.gender || 'N/A'}</span>
                                                                                                        </div>
                                                                                                    </div>
                                                                                                ))}
                                                                                            </div>
                                                                                        </div>
                                                                                    ) : null}

                                                                                    {/* Booking Details */}
                                                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                                                        <div>
                                                                                            <p className="text-xs text-muted-foreground">Total Slots</p>
                                                                                            <p className="font-medium text-sm">{customer.totalTravelers || customer.slotsBooked}</p>
                                                                                        </div>
                                                                                        
                                                                                        {/* Coupon Details */}
                                                                                        {customer.coupon ? (
                                                                                            <>
                                                                                                <div>
                                                                                                    <p className="text-xs text-muted-foreground">Coupon Code</p>
                                                                                                    <p className="font-medium text-sm text-orange-600">{customer.coupon.code}</p>
                                                                                                </div>
                                                                                                <div>
                                                                                                    <p className="text-xs text-muted-foreground">Discount</p>
                                                                                                    <p className="font-medium text-sm text-green-600">
                                                                                                        ₹{customer.coupon.discountValue?.toLocaleString('en-IN')}
                                                                                                    </p>
                                                                                                </div>
                                                                                            </>
                                                                                        ) : (
                                                                                            <div>
                                                                                                <p className="text-xs text-muted-foreground">Coupon</p>
                                                                                                <p className="font-medium text-sm text-muted-foreground">No coupon applied</p>
                                                                                            </div>
                                                                                        )}
                                                                                        
                                                                                        {/* Vendor Share */}
                                                                                        <div>
                                                                                            <p className="text-xs text-muted-foreground">Vendor Share</p>
                                                                                            <p className="font-medium text-sm text-blue-600">
                                                                                                ₹{customer.vendorShare?.toLocaleString('en-IN') || '0'}
                                                                                            </p>
                                                                                        </div>
                                                                                    </div>
                                                                                </div>
                                                                            </td>
                                                                        </tr>
                                                                    )}
                                                                    </>
                                                                );
                                                            }
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </CardContent>
                                    </Card>
                                );
                            }
                        )}
                        {!loading && Object.keys(filteredCustomersByTrek).length === 0 && (
                            <div className="text-center py-8">
                                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                <p className="text-muted-foreground">
                                    No customers found matching your filters.
                                </p>
                            </div>
                        )}
                    </div>
                ) : (
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                            <CardTitle className="text-lg font-semibold">
                                All Customers (
                                {loading ? "..." : customers.length})
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse">
                                    <thead className="sticky top-0 bg-muted/50">
                                        <tr className="border-b">
                                            <th className="text-left p-4 font-medium">
                                                Customer Details
                                            </th>
                                            <th className="text-left p-4 font-medium">
                                                Booking Details
                                            </th>
                                            <th className="text-left p-4 font-medium">
                                                Contact Info
                                            </th>
                                            <th className="text-left p-4 font-medium">
                                                Trek Details
                                            </th>
                                            <th className="text-left p-4 font-medium">
                                                Cancellation Details
                                            </th>
                                            <th className="text-right p-4 font-medium">
                                                Amounts
                                            </th>
{/* Actions column header - Hidden as per user request */}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading ? (
                                            <tr>
                                                <td
                                                    colSpan="6"
                                                    className="text-center py-8"
                                                >
                                                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-pulse" />
                                                    <p className="text-muted-foreground">
                                                        Loading customers...
                                                    </p>
                                                </td>
                                            </tr>
                                        ) : (
                                            customers.map((customer) => {
                                                const meta =
                                                    disputesByCustomer[
                                                        customer.id
                                                    ];
                                                const hasDispute =
                                                    !!meta && meta.total > 0;
                                                return (
                                                    <React.Fragment key={`${customer.id}-${customer.bookingId}`}>
                                                        <tr
                                                            className={`${
                                                                hasDispute
                                                                    ? "bg-red-50 "
                                                                    : ""
                                                            }border-b hover:bg-muted/30 transition-colors cursor-pointer`}
                                                            onClick={() => handleDropdownToggle(customer.id, customer.bookingId)}
                                                        >
                                                        <td className="p-4">
                                                            <div className="flex items-center gap-2">
                                                                <div className="flex-1">
                                                                    <p className="font-medium text-foreground">
                                                                        {customer.name}
                                                                    </p>
                                                                    <p className="text-sm text-muted-foreground">
                                                                        ID: {customer.id}
                                                                    </p>
                                                                    {/* Display Age and Gender from first traveler */}
                                                                    {travelerData[customer.bookingId]?.[0] && (
                                                                        <p className="text-xs text-primary font-medium mt-1">
                                                                            {travelerData[customer.bookingId][0].gender === 'Male' ? 'M' : 
                                                                             travelerData[customer.bookingId][0].gender === 'Female' ? 'F' : 
                                                                             travelerData[customer.bookingId][0].gender || 'N/A'}, {travelerData[customer.bookingId][0].age || 'N/A'}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                                <div className="h-8 w-8 flex items-center justify-center">
                                                                    {expandedRows.has(`${customer.id}-${customer.bookingId}`) ? (
                                                                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                                                    ) : (
                                                                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="p-4">
                                                            <div>
                                                                <p className="text-sm font-medium">
                                                                    {customer.bookingTime
                                                                        ? new Date(
                                                                              customer.bookingTime
                                                                          ).toLocaleDateString(
                                                                              "en-IN"
                                                                          )
                                                                        : "-"}
                                                                </p>
                                                                <p className="text-xs text-muted-foreground">
                                                                    {customer.bookingTime
                                                                        ? new Date(customer.bookingTime).toLocaleTimeString('en-IN', {
                                                                            hour: '2-digit',
                                                                            minute: '2-digit',
                                                                            hour12: true
                                                                        })
                                                                        : "-"}
                                                                </p>
                                                                <p className="text-xs text-muted-foreground">
                                                                    Booking ID: {customer.bookingId || "N/A"}
                                                                </p>
                                                                <p className="text-xs text-muted-foreground">
                                                                    Slots: {customer.totalTravelers || customer.slotsBooked || "N/A"}
                                                                </p>
                                                            </div>
                                                        </td>
                                                        <td className="p-4">
                                                            <div className="space-y-1">
                                                                <div className="flex items-center gap-2">
                                                                    <Phone className="h-3 w-3 text-muted-foreground" />
                                                                    <span className="text-sm">
                                                                        {
                                                                            customer.phone
                                                                        }
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                    <Mail className="h-3 w-3 text-muted-foreground" />
                                                                    <span className="text-sm">
                                                                        {
                                                                            customer.email
                                                                        }
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="p-4">
                                                            <div>
                                                                <p className="font-medium text-sm">
                                                                    {
                                                                        customer.trekName
                                                                    }
                                                                </p>
                                                                <p className="text-xs text-muted-foreground">
                                                                    TBR ID: {customer.tbrId || customer.trekId} • Trek ID: {
                                                                        customer.trekId
                                                                    }
                                                                </p>
                                                                <p className="text-xs text-muted-foreground">
                                                                    Captain:{" "}
                                                                    {
                                                                        customer.captain
                                                                    }
                                                                </p>
                                                            </div>
                                                        </td>
                                                        <td className="p-4">
                                                            {customer.cancellationDate ? (
                                                                <div>
                                                                    <p className="text-sm font-medium text-red-700">
                                                                        {new Date(customer.cancellationDate).toLocaleString(
                                                                            "en-IN",
                                                                            {
                                                                                year: 'numeric',
                                                                                month: 'short',
                                                                                day: 'numeric',
                                                                                hour: '2-digit',
                                                                                minute: '2-digit'
                                                                            }
                                                                        )}
                                                                    </p>
                                                                    {customer.cancellationReason && (
                                                                        <p className="text-xs text-red-600 mt-1">
                                                                            Reason: {customer.cancellationReason}
                                                                        </p>
                                                                    )}
                                                                    {customer.refundAmount && (
                                                                        <p className="text-xs text-green-600 mt-1">
                                                                            Refund: ₹{customer.refundAmount.toLocaleString('en-IN')}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <span className="text-sm text-gray-500">—</span>
                                                            )}
                                                        </td>
                                                        <td className="p-4 text-right">
                                                            <div>
                                                                <p className="text-base font-semibold">
                                                                    Total: ₹{(customer.amount ?? 0).toLocaleString('en-IN')}
                                                                </p>
                                                                <p className="text-[10px] text-muted-foreground">
                                                                    Base Price: ₹{(customer.basePrice ?? 0).toLocaleString('en-IN')}
                                                                </p>
                                                                <p className="text-[10px] text-muted-foreground">
                                                                    Vendor Discount: ₹{(customer.vendorDiscount ?? 0).toLocaleString('en-IN')}
                                                                </p>
                                                                {typeof customer.couponDiscount === "number" && (
                                                                    <p className="text-[10px] text-muted-foreground">
                                                                        Coupon Discount: ₹{customer.couponDiscount.toLocaleString('en-IN')}
                                                                    </p>
                                                                )}
                                                                {/* Vendor Share - prominently displayed */}
                                                                <p className="text-sm font-semibold text-blue-600 mt-2 pt-2 border-t">
                                                                    Your Share: ₹{(customer.vendorShare ?? 0).toLocaleString('en-IN')}
                                                                </p>
                                                            </div>
                                                        </td>
{/* Actions column - Hidden as per user request */}
                                                    </tr>
                                                    
                                                    {/* Collapsible traveler details row */}
                                                    {expandedRows.has(`${customer.id}-${customer.bookingId}`) && (
                                                        <tr className="bg-muted/20">
                                                            <td colSpan="6" className="p-4">
                                                                <div className="bg-white rounded-lg border p-4 space-y-4">
                                                                    
                                                                    {/* Primary Customer Details */}
                                                                    <div className="border-b pb-3">
                                                                        <h4 className="font-semibold text-sm mb-3 text-primary flex items-center gap-2">
                                                                            <Users className="h-4 w-4" />
                                                                            Primary Customer
                                                                        </h4>
                                                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                                            <div>
                                                                                <p className="text-xs text-muted-foreground">Name</p>
                                                                                <p className="font-medium text-sm">{customer.name}</p>
                                                                            </div>
                                                                            <div>
                                                                                <p className="text-xs text-muted-foreground">Contact</p>
                                                                                <p className="font-medium text-sm">{customer.phone}</p>
                                                                                <p className="text-xs text-muted-foreground">{customer.email}</p>
                                                                            </div>
                                                                            <div>
                                                                                <p className="text-xs text-muted-foreground">Age</p>
                                                                                <p className="font-medium text-sm">{travelerData[customer.bookingId]?.[0]?.age || 'N/A'}</p>
                                                                            </div>
                                                                            <div>
                                                                                <p className="text-xs text-muted-foreground">Gender</p>
                                                                                <p className="font-medium text-sm">{travelerData[customer.bookingId]?.[0]?.gender || 'N/A'}</p>
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    {/* Sub-Travelers */}
                                                                    {loadingTravelers.has(customer.bookingId) ? (
                                                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                                                                            Loading travelers...
                                                                        </div>
                                                                    ) : (
                                                                        <div className="border-b pb-3">
                                                                            <h4 className="font-semibold text-sm mb-3 text-primary">
                                                                                Sub-Travelers ({travelerData[customer.bookingId]?.length > 1 ? travelerData[customer.bookingId].length - 1 : 0})
                                                                            </h4>
                                                                            {travelerData[customer.bookingId]?.length > 1 ? (
                                                                                <div className="space-y-2">
                                                                                    {travelerData[customer.bookingId].slice(1).map((traveler, index) => (
                                                                                        <div key={`sub-traveler-${customer.bookingId}-${traveler.id || index}`} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                                                                                            <span className="font-medium text-sm">{traveler.name}</span>
                                                                                            <div className="flex gap-4 text-sm text-muted-foreground">
                                                                                                <span>Age: {traveler.age || 'N/A'}</span>
                                                                                                <span>Gender: {traveler.gender || 'N/A'}</span>
                                                                                            </div>
                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                            ) : (
                                                                                <p className="text-sm text-muted-foreground">
                                                                                    No additional travelers
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    )}

                                                                    {/* Booking Details */}
                                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                                        <div>
                                                                            <p className="text-xs text-muted-foreground">Total Slots</p>
                                                                            <p className="font-medium text-sm">{customer.totalTravelers || customer.slotsBooked}</p>
                                                                        </div>
                                                                        
                                                                        {/* Coupon Details */}
                                                                        {customer.coupon ? (
                                                                            <>
                                                                                <div>
                                                                                    <p className="text-xs text-muted-foreground">Coupon Code</p>
                                                                                    <p className="font-medium text-sm text-orange-600">{customer.coupon.code}</p>
                                                                                </div>
                                                                                <div>
                                                                                    <p className="text-xs text-muted-foreground">Discount</p>
                                                                                    <p className="font-medium text-sm text-green-600">
                                                                                        ₹{customer.coupon.discountValue?.toLocaleString('en-IN')}
                                                                                    </p>
                                                                                </div>
                                                                            </>
                                                                        ) : (
                                                                            <div>
                                                                                <p className="text-xs text-muted-foreground">Coupon</p>
                                                                                <p className="font-medium text-sm text-muted-foreground">No coupon applied</p>
                                                                            </div>
                                                                        )}
                                                                        
                                                                        {/* Vendor Share */}
                                                                        <div>
                                                                            <p className="text-xs text-muted-foreground">Vendor Share</p>
                                                                            <p className="font-medium text-sm text-blue-600">
                                                                                ₹{customer.vendorShare?.toLocaleString('en-IN') || '0'}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </React.Fragment>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {totalPages > 1 && (
                                <div className="flex items-center justify-between mt-6">
                                    <p className="text-sm text-muted-foreground">
                                        Showing{" "}
                                        {(currentPage - 1) * recordsPerPage + 1}{" "}
                                        to{" "}
                                        {Math.min(
                                            currentPage * recordsPerPage,
                                            totalCustomers
                                        )}{" "}
                                        of {totalCustomers} customers
                                    </p>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                setCurrentPage((prev) =>
                                                    Math.max(1, prev - 1)
                                                )
                                            }
                                            disabled={currentPage === 1}
                                        >
                                            Previous
                                        </Button>
                                        <span className="flex items-center px-3 text-sm">
                                            Page {currentPage} of {totalPages}
                                        </span>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                setCurrentPage((prev) =>
                                                    Math.min(
                                                        totalPages,
                                                        prev + 1
                                                    )
                                                )
                                            }
                                            disabled={
                                                currentPage === totalPages
                                            }
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {!loading && customers.length === 0 && (
                                <div className="text-center py-8">
                                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground">
                                        No customers found matching your
                                        filters.
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}
            </main>
        </div>
    );
}
