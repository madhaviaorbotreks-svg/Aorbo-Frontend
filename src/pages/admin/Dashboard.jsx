import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    Users,
    Map,
    Calendar,
    BarChart,
    ArrowUp,
    Loader2,
} from "lucide-react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { apiAdmin } from "@/lib/api";
import { toast } from "sonner";

const AdminDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [summary, setSummary] = useState(null);
    const [vendorStats, setVendorStats] = useState(null);
    const [recentBookings, setRecentBookings] = useState([]);
    const [topVendors, setTopVendors] = useState([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const [summaryRes, vendorStatsRes, bookingsRes, vendorsRes] = await Promise.allSettled([
                apiAdmin.get("/api/admin/bookings/summary"),
                apiAdmin.get("/api/admin/vendors/statistics"),
                apiAdmin.get("/api/admin/bookings/active"),
                apiAdmin.get("/api/admin/vendors"),
            ]);

            if (summaryRes.status === "fulfilled") setSummary(summaryRes.value?.data);
            if (vendorStatsRes.status === "fulfilled") setVendorStats(vendorStatsRes.value?.data?.overview);
            if (bookingsRes.status === "fulfilled") {
                setRecentBookings((bookingsRes.value?.data || []).slice(0, 5));
            }
            if (vendorsRes.status === "fulfilled") {
                setTopVendors((vendorsRes.value?.data?.vendors || []).slice(0, 5));
            }
        } catch (e) {
            toast.error("Failed to load dashboard data");
        } finally {
            setLoading(false);
        }
    };

    const fmt = (n) => n != null ? Number(n).toLocaleString("en-IN") : "—";
    const fmtCurrency = (n) => n != null ? `₹${fmt(n)}` : "—";

    const statusClass = (s) => {
        s = (s || "").toLowerCase();
        if (s === "confirmed" || s === "active") return "bg-green-100 text-green-800";
        if (s === "pending") return "bg-yellow-100 text-yellow-800";
        return "bg-red-100 text-red-800";
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
        );
    }

    return (
        <div>
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                    <p className="text-gray-500">
                        Welcome back, Admin. Here's what's happening.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{fmt(summary?.totalBookings)}</div>
                        <p className="text-xs text-muted-foreground pt-1">
                            {fmt(summary?.confirmedBookings)} confirmed · {fmt(summary?.cancelledBookings)} cancelled
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <span className="text-lg font-semibold text-muted-foreground">₹</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{fmtCurrency(summary?.totalRevenue)}</div>
                        <p className="text-xs text-muted-foreground pt-1">
                            Collected: {fmtCurrency(summary?.totalCollected)}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Active Vendors</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{fmt(vendorStats?.active_vendors)}</div>
                        <p className="text-xs text-muted-foreground pt-1">
                            {fmt(vendorStats?.pending_vendors)} pending review
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Travelers</CardTitle>
                        <BarChart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{fmt(summary?.totalTravelers)}</div>
                        <p className="text-xs text-muted-foreground pt-1">
                            Platform fees: {fmtCurrency(summary?.totalPlatformFees)}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Bookings</CardTitle>
                        <CardDescription>Latest confirmed booking activities</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Trek</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentBookings.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-muted-foreground">
                                            No recent bookings
                                        </TableCell>
                                    </TableRow>
                                )}
                                {recentBookings.map((booking) => (
                                    <TableRow key={booking.id}>
                                        <TableCell className="font-medium">
                                            {booking.customer?.name || "—"}
                                        </TableCell>
                                        <TableCell>
                                            {booking.batch?.trek?.title || "—"}
                                        </TableCell>
                                        <TableCell>{fmtCurrency(booking.final_amount)}</TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 rounded-full text-xs ${statusClass(booking.status)}`}>
                                                {booking.status}
                                            </span>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <div className="mt-4">
                            <Button asChild variant="outline">
                                <Link to="/admin/bookings">View All Bookings</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Vendor Overview</CardTitle>
                        <CardDescription>Recent vendor accounts</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Vendor</TableHead>
                                    <TableHead>KYC</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {topVendors.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-muted-foreground">
                                            No vendors found
                                        </TableCell>
                                    </TableRow>
                                )}
                                {topVendors.map((vendor) => (
                                    <TableRow key={vendor.id}>
                                        <TableCell className="font-medium">
                                            {vendor.business_name || vendor.user?.name || "—"}
                                        </TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 rounded-full text-xs ${
                                                vendor.kyc_status === "completed"
                                                    ? "bg-green-100 text-green-800"
                                                    : vendor.kyc_status === "rejected"
                                                    ? "bg-red-100 text-red-800"
                                                    : "bg-yellow-100 text-yellow-800"
                                            }`}>
                                                {vendor.kyc_status || "pending"}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 rounded-full text-xs ${statusClass(vendor.status)}`}>
                                                {vendor.status || "—"}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <Button asChild variant="outline" size="sm">
                                                <Link to={`/admin/vendorManagement`}>View</Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <div className="mt-4">
                            <Button asChild variant="outline">
                                <Link to="/admin/vendorManagement">View All Vendors</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default AdminDashboard;
