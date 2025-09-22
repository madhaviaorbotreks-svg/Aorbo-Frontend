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
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Download,
    Search,
    Filter,
    Phone,
    Mail,
    CalendarIcon,
    Edit,
    Trash2,
    Eye,
    Users,
    MapPin,
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import {
    mockCustomers,
    mockTrekInstances,
    mockDisputes,
} from "@/lib/mock-data";
import {
    getCustomerOverview,
    getAllCustomers,
    getAvailableTreks,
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
                setError(null);
            } catch (err) {
                console.error("Error fetching customer data:", err);
                setError(err.message);
                // Fallback to mock data
                setCustomerOverview({
                    totalCustomers: mockCustomers.length,
                    fullPaidCount: mockCustomers.filter(
                        (c) => c.paymentStatus === "full"
                    ).length,
                    partialPaidCount: mockCustomers.filter(
                        (c) => c.paymentStatus === "partial"
                    ).length,
                    cancelledCount: mockCustomers.filter(
                        (c) => c.paymentStatus === "cancelled"
                    ).length,
                    totalRevenue: mockCustomers.reduce(
                        (sum, c) => sum + c.paidAmount,
                        0
                    ),
                });
                setCustomers(mockCustomers);
                setAvailableTreks(mockTrekInstances);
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
        const grouped = mockCustomers.reduce((acc, customer) => {
            if (!acc[customer.trekId]) {
                acc[customer.trekId] = [];
            }
            acc[customer.trekId].push(customer);
            return acc;
        }, {});
        return grouped;
    }, []);

    const uniqueTreks = mockTrekInstances.map((trek) => ({
        id: trek.id,
        name: trek.trekName,
        date: trek.date,
        captain: trek.captain,
        customerCount: customersByTrek[trek.id]?.length || 0,
    }));

    const filteredCustomers = useMemo(() => {
        return mockCustomers
            .filter((customer) => {
                const matchesSearch =
                    includesCI(customer.name, searchLower) ||
                    includesCI(customer.phone, searchLower) ||
                    includesCI(customer.email, searchLower) ||
                    includesCI(customer.id, searchLower) ||
                    includesCI(customer.trekName, searchLower);

                const matchesTrek =
                    trekFilter === "all" || customer.trekId === trekFilter;

                const matchesPayment =
                    paymentFilter === "all" ||
                    customer.paymentStatus === paymentFilter;

                const matchesDate =
                    dateFilter === "all" ||
                    (() => {
                        const bookingDate = new Date(
                            customer.bookingTime || ""
                        );
                        const now = new Date();

                        switch (dateFilter) {
                            case "this-week": {
                                const weekAgo = new Date(
                                    now.getTime() - 7 * 24 * 60 * 60 * 1000
                                );
                                return bookingDate >= weekAgo;
                            }
                            case "this-month": {
                                const monthStart = new Date(
                                    now.getFullYear(),
                                    now.getMonth(),
                                    1
                                );
                                return bookingDate >= monthStart;
                            }
                            case "custom": {
                                if (!customFromDate || !customToDate)
                                    return true;
                                return (
                                    bookingDate >= customFromDate &&
                                    bookingDate <= customToDate
                                );
                            }
                            default:
                                return true;
                        }
                    })();

                return (
                    matchesSearch &&
                    matchesTrek &&
                    matchesPayment &&
                    matchesDate
                );
            })
            .sort(
                (a, b) =>
                    new Date(b.bookingTime || "").getTime() -
                    new Date(a.bookingTime || "").getTime()
            );
    }, [
        searchLower,
        trekFilter,
        paymentFilter,
        dateFilter,
        customFromDate,
        customToDate,
    ]);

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

    const paginatedCustomers = useMemo(() => {
        const startIndex = (currentPage - 1) * recordsPerPage;
        return filteredCustomers.slice(startIndex, startIndex + recordsPerPage);
    }, [filteredCustomers, currentPage]);

    const totalPages = Math.ceil(filteredCustomers.length / recordsPerPage);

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

    const exportToCSV = () => {
        const headers = [
            "Customer ID",
            "Name",
            "Phone",
            "Email",
            "Trek ID",
            "Trek Name",
            "Trek Date",
            "Booking Time",
            "Payment Status",
            "Amount",
            "Paid Amount",
            "Captain",
            "Dispute Status",
        ];
        const csvData = filteredCustomers.map((customer) => {
            const disputeMeta = disputesByCustomer[customer.id] || {
                total: 0,
                active: 0,
                latestStatus: null,
            };
            const booking = customer.bookingTime
                ? new Date(customer.bookingTime).toLocaleString("en-IN")
                : "-";
            return [
                customer.id ?? "",
                customer.name ?? "",
                customer.phone ?? "",
                customer.email ?? "",
                customer.trekId ?? "",
                customer.trekName ?? "",
                customer.trekDate ?? "",
                booking,
                customer.paymentStatus ?? "",
                customer.amount ?? "",
                customer.paidAmount ?? "",
                customer.captain ?? "",
                disputeMeta.latestStatus || "—",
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

    const totalCustomers = customerOverview?.totalCustomers || customers.length;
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
        customers.reduce((sum, c) => sum + c.paidAmount, 0);

    const disputesByCustomer = useMemo(() => {
        const map = {};
        (mockDisputes || []).forEach((d) => {
            const id = d.customerId;
            if (!map[id]) map[id] = { total: 0, active: 0, latestStatus: null };
            map[id].total++;
            if (d.status !== "resolved" && d.status !== "closed")
                map[id].active++;
            map[id].latestStatus = d.status;
        });
        return map;
    }, []);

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
                        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <p className="text-yellow-700 text-sm">
                                Using demo data due to API connection issue:{" "}
                                {error}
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
                                {loading ? "..." : totalCustomers}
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
                                    : `₹${totalRevenue.toLocaleString()}`}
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
                                if (!trekInfo || customers.length === 0)
                                    return null;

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
                                    (sum, c) => sum + c.paidAmount,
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
                                                            {trekInfo.name}
                                                        </CardTitle>
                                                        <p className="text-sm text-muted-foreground">
                                                            {new Date(
                                                                trekInfo.date
                                                            ).toLocaleDateString(
                                                                "en-IN"
                                                            )}{" "}
                                                            • Captain:{" "}
                                                            {trekInfo.captain}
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
                                                            {totalRevenue.toLocaleString()}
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
                                                                Contact Info
                                                            </th>
                                                            <th className="text-left p-3 font-medium">
                                                                Booking Date
                                                            </th>
                                                            <th className="text-center p-3 font-medium">
                                                                Payment
                                                            </th>
                                                            <th className="text-center p-3 font-medium">
                                                                Dispute
                                                            </th>
                                                            <th className="text-right p-3 font-medium">
                                                                Amount
                                                            </th>
                                                            <th className="text-center p-3 font-medium">
                                                                Actions
                                                            </th>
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
                                                                            <div>
                                                                                <p className="font-medium text-foreground">
                                                                                    {
                                                                                        customer.name
                                                                                    }
                                                                                </p>
                                                                                <p className="text-sm text-muted-foreground">
                                                                                    ID:{" "}
                                                                                    {
                                                                                        customer.id
                                                                                    }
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
                                                                        <td className="p-3">
                                                                            <span className="text-sm">
                                                                                {customer.bookingTime
                                                                                    ? new Date(
                                                                                          customer.bookingTime
                                                                                      ).toLocaleDateString(
                                                                                          "en-IN"
                                                                                      )
                                                                                    : "-"}
                                                                            </span>
                                                                        </td>
                                                                        <td className="p-3 text-center">
                                                                            {getPaymentStatusBadge(
                                                                                customer.paymentStatus
                                                                            )}
                                                                        </td>
                                                                        <td className="p-3 text-center">
                                                                            {renderCustomerDisputeBadge(
                                                                                customer.id
                                                                            )}
                                                                        </td>
                                                                        <td className="p-3 text-right">
                                                                            <div>
                                                                                <p className="font-medium">
                                                                                    ₹
                                                                                    {customer.paidAmount.toLocaleString()}
                                                                                </p>
                                                                                <p className="text-sm text-muted-foreground">
                                                                                    /
                                                                                    ₹
                                                                                    {customer.amount.toLocaleString()}
                                                                                </p>
                                                                            </div>
                                                                        </td>
                                                                        <td className="p-3">
                                                                            <div className="flex gap-1 justify-center">
                                                                                <Link
                                                                                    to={`/vendor/bookings/${customer.trekId}`}
                                                                                >
                                                                                    <Button
                                                                                        size="sm"
                                                                                        variant="outline"
                                                                                    >
                                                                                        <Eye className="h-3 w-3" />
                                                                                    </Button>
                                                                                </Link>
                                                                                <Button
                                                                                    size="sm"
                                                                                    variant="outline"
                                                                                >
                                                                                    <Edit className="h-3 w-3" />
                                                                                </Button>
                                                                                <Button
                                                                                    size="sm"
                                                                                    variant="outline"
                                                                                >
                                                                                    <Trash2 className="h-3 w-3" />
                                                                                </Button>
                                                                            </div>
                                                                        </td>
                                                                    </tr>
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
                                                Contact Info
                                            </th>
                                            <th className="text-left p-4 font-medium">
                                                Trek Details
                                            </th>
                                            <th className="text-left p-4 font-medium">
                                                Booking Date
                                            </th>
                                            <th className="text-center p-4 font-medium">
                                                Payment
                                            </th>
                                            <th className="text-center p-4 font-medium">
                                                Dispute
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
                                        {loading ? (
                                            <tr>
                                                <td
                                                    colSpan="8"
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
                                                    <tr
                                                        key={customer.id}
                                                        className={`${
                                                            hasDispute
                                                                ? "bg-red-50 "
                                                                : ""
                                                        }border-b hover:bg-muted/30 transition-colors`}
                                                    >
                                                        <td className="p-4">
                                                            <div>
                                                                <p className="font-medium text-foreground">
                                                                    {
                                                                        customer.name
                                                                    }
                                                                </p>
                                                                <p className="text-sm text-muted-foreground">
                                                                    ID:{" "}
                                                                    {
                                                                        customer.id
                                                                    }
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
                                                                    {
                                                                        customer.trekId
                                                                    }{" "}
                                                                    •{" "}
                                                                    {customer.trekDate
                                                                        ? new Date(
                                                                              customer.trekDate
                                                                          ).toLocaleDateString(
                                                                              "en-IN"
                                                                          )
                                                                        : "-"}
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
                                                            <span className="text-sm">
                                                                {customer.bookingTime
                                                                    ? new Date(
                                                                          customer.bookingTime
                                                                      ).toLocaleDateString(
                                                                          "en-IN"
                                                                      )
                                                                    : "-"}
                                                            </span>
                                                        </td>
                                                        <td className="p-4 text-center">
                                                            {getPaymentStatusBadge(
                                                                customer.paymentStatus
                                                            )}
                                                        </td>
                                                        <td className="p-4 text-center">
                                                            {renderCustomerDisputeBadge(
                                                                customer.id
                                                            )}
                                                        </td>
                                                        <td className="p-4 text-right">
                                                            <div>
                                                                <p className="font-medium">
                                                                    ₹
                                                                    {customer.paidAmount.toLocaleString()}
                                                                </p>
                                                                <p className="text-sm text-muted-foreground">
                                                                    / ₹
                                                                    {customer.amount.toLocaleString()}
                                                                </p>
                                                            </div>
                                                        </td>
                                                        <td className="p-4">
                                                            <div className="flex gap-1 justify-center">
                                                                <Link
                                                                    to={`/vendor/bookings/${customer.trekId}`}
                                                                >
                                                                    <Button
                                                                        size="sm"
                                                                        variant="outline"
                                                                    >
                                                                        <Eye className="h-3 w-3" />
                                                                    </Button>
                                                                </Link>
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                >
                                                                    <Edit className="h-3 w-3" />
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                >
                                                                    <Trash2 className="h-3 w-3" />
                                                                </Button>
                                                            </div>
                                                        </td>
                                                    </tr>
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
                                            filteredCustomers.length
                                        )}{" "}
                                        of {filteredCustomers.length} customers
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
