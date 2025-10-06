import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Mountain,
    Users,
    Calendar,
    DollarSign,
    TrendingUp,
    AlertTriangle,
    User,
} from "lucide-react";
import { formatINR } from "@/lib/currency";
import { formatDateSafe } from "@/lib/date-utils";
import {
    getDashboardOverview,
    getTrekInstances,
    checkApiHealth,
    isAuthenticated,
} from "@/services/bookingService";

export default function Overview() {
    const [dashboardStats, setDashboardStats] = useState(null);
    const [upcomingTreks, setUpcomingTreks] = useState([]);
    const [allUpcomingTreks, setAllUpcomingTreks] = useState([]);
    const [showAllTreks, setShowAllTreks] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                // Check if user is authenticated first
                if (!isAuthenticated()) {
                    throw new Error("Please log in to view dashboard data");
                }

                // First, check API health
                try {
                    await checkApiHealth();
                    console.log("API is healthy, proceeding with data fetch");
                } catch (healthError) {
                    console.warn(
                        "API health check failed, but continuing with data fetch:",
                        healthError
                    );
                }

                // Fetch dashboard overview and upcoming treks in parallel
                const [overviewData, trekResponse] = await Promise.all([
                    getDashboardOverview(),
                    getTrekInstances({ status: "upcoming" }),
                ]);

                setDashboardStats(overviewData);
                // Ensure trekData is an array before calling slice
                const trekData = Array.isArray(trekResponse)
                    ? trekResponse
                    : trekResponse?.data || [];
                console.log("Fetched upcoming treks:", trekData.length, trekData);
                setAllUpcomingTreks(trekData); // Store all treks
                setUpcomingTreks(trekData.slice(0, 3)); // Show only first 3
            } catch (err) {
                console.error("Error fetching overview data:", err);
                setError(err.message);

                // Set empty data instead of fallback to mock data
                setDashboardStats({
                    totalTreks: 0,
                    totalCustomers: 0,
                    totalEarnings: 0,
                    pendingBookings: 0,
                    completedTreks: 0,
                    activeDisputes: 0,
                });
                setUpcomingTreks([]);
                setAllUpcomingTreks([]);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    return (
        <div className="min-h-screen bg-background">
            <main className="container mx-auto px-4 py-8">
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-foreground mb-2">
                        Overview
                    </h2>
                    <p className="text-muted-foreground">
                        Welcome to your trek booking & Customers management
                    </p>

                    {error && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-red-700 text-sm">
                                Error loading data: {error}
                            </p>
                        </div>
                    )}
                </div>

                {/* Stats Cards */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Treks
                            </CardTitle>
                            <Mountain className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {loading
                                    ? "..."
                                    : dashboardStats?.totalTreks || 0}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Active trek instances
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Customers
                            </CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {loading
                                    ? "..."
                                    : dashboardStats?.totalCustomers || 0}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Registered customers
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Earnings
                            </CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {loading
                                    ? "..."
                                    : formatINR(
                                          dashboardStats?.totalEarnings || 0
                                      )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Revenue collected
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Pending Bookings
                            </CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {loading
                                    ? "..."
                                    : dashboardStats?.pendingBookings || 0}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Awaiting confirmation
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Completed Treks
                            </CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {loading
                                    ? "..."
                                    : dashboardStats?.completedTreks || 0}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Successfully completed
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Active Disputes
                            </CardTitle>
                            <AlertTriangle className="h-4 w-4 text-destructive" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-destructive">
                                {loading
                                    ? "..."
                                    : dashboardStats?.activeDisputes || 0}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Require attention
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Actions */}
                <div className="grid gap-6 md:grid-cols-2">
                    <Card className="self-start">
                        <CardHeader>
                            <CardTitle>Recent Activity</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">
                                            New booking confirmed
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Trek ID: TRK001 - 2 customers
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">
                                            Payment pending
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Customer ID: CUST045 - ₹5,000
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">
                                            Cancellation request
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Trek ID: TRK003 - Refund pending
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Upcoming Treks</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {loading ? (
                                    <div className="text-center py-4">
                                        <p className="text-sm text-muted-foreground">
                                            Loading upcoming treks...
                                        </p>
                                    </div>
                                ) : (showAllTreks ? allUpcomingTreks : upcomingTreks).length > 0 ? (
                                    <>
                                        {(showAllTreks ? allUpcomingTreks : upcomingTreks).map((trek) => (
                                            <div
                                                key={trek.id}
                                                className="border-b pb-3 mb-3 last:border-b-0  hover:bg-gray-50 transition-colors duration-150 ease-in-out px-2 py-2 rounded-sm"
                                            >
                                                {/* Main Info */}
                                                <div className="flex justify-between items-center mb-2">
                                                    <div className="flex-1">
                                                        <p className="text-sm font-medium text-gray-900">
                                                            {trek.trekName}
                                                        </p>

                                                        {trek.captain && trek.captain !== "Not Assigned" && (
                                                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                                                                <User className="h-3 w-3" />
                                                                <span>Captain: {trek.captain}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-sm font-medium text-gray-900">
                                                            {formatINR(parseFloat(trek.basePrice) || 0)}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Stats Row */}
                                                <div className="flex justify-between items-center text-xs text-muted-foreground">
                                                    <div className="flex items-center gap-3">
                                                        <span>
                                                            📅 {formatDateSafe(
                                                                trek.date,
                                                                "en-IN",
                                                                {
                                                                    day: "numeric",
                                                                    month: "short",
                                                                    year: "numeric",
                                                                }
                                                            )}
                                                        </span>
                                                        <span>⏱️ {trek.duration}</span>
                                                        <span>🎯 {trek.difficulty}</span>
                                                    </div>
                                                    <div className="text-right">
                                                        <span>
                                                            {trek.bookedSlots || 0}/{trek.capacity || trek.totalSlots} slots
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        {allUpcomingTreks.length > 3 && (
                                            <div className="text-center pt-4">
                                                <button
                                                    className="text-sm text-blue-600 hover:text-blue-800 font-medium underline"
                                                    onClick={() => setShowAllTreks(!showAllTreks)}
                                                >
                                                    {showAllTreks ? "Show Less" : `View More (${allUpcomingTreks.length - 3} more)`}
                                                </button>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div className="text-center py-4">
                                        <p className="text-sm text-muted-foreground">
                                            No upcoming treks found
                                        </p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
