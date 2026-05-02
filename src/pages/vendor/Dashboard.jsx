import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
    Plus,
    Map,
    Users,
    TrendingUp,
    BarChart,
    Calendar,
    Star,
    AlertCircle,
    CheckCircle,
    Clock,
    Eye,
    Loader2,
    RefreshCw,
    User,
} from "lucide-react";
import { apiVendor } from "@/lib/api";
import { safeFormatDate } from "@/utils/dateUtils";

const VendorDashboard = () => {
    // State for dashboard data
    const [dashboardData, setDashboardData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState("overview");

    // Fetch dashboard data
    const fetchDashboardData = async () => {
        try {
            setIsLoading(true);
            setError(null);

            const response = await apiVendor.getDashboardAnalytics();

            if (response.success) {
                console.log("Dashboard data received:", response.data);
                
                // Debug upcoming treks dates
                if (response.data.upcoming_treks) {
                    console.log("Upcoming treks dates debug:");
                    response.data.upcoming_treks.forEach((trek, index) => {
                        console.log(`Trek ${index + 1}:`, {
                            title: trek.title,
                            start_date: trek.start_date,
                            start_date_type: typeof trek.start_date,
                            formatted: formatDateIndian(trek.start_date)
                        });
                    });
                }
                
                setDashboardData(response.data);
            } else {
                throw new Error(
                    response.message || "Failed to fetch dashboard data"
                );
            }
        } catch (error) {
            console.error("Dashboard data fetch error:", error);
            setError(error.message);
            toast.error("Failed to load dashboard data");
        } finally {
            setIsLoading(false);
        }
    };

    // Load data on component mount
    useEffect(() => {
        fetchDashboardData();
    }, []);

    // Function to render star rating
    const renderRating = (rating) => {
        const stars = [];
        for (let i = 0; i < 5; i++) {
            stars.push(
                <span
                    key={i}
                    className={i < rating ? "text-yellow-500" : "text-gray-300"}
                >
                    ★
                </span>
            );
        }
        return stars;
    };

    // Function to calculate progress percentage
    const calculateProgress = (booked, total) => {
        return (booked / total) * 100;
    };

    // Function to format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 0,
        }).format(amount);
    };

    // Function to format date using safe date utilities with Indian locale
    const formatDate = (dateString) => {
        return safeFormatDate(dateString, 'date', 'TBD');
    };

    // Enhanced date formatter with Indian locale
    const formatDateIndian = (dateString) => {
        if (!dateString) return "TBD";
        
        try {
            const date = new Date(dateString);
            
            // Check if the date is valid
            if (isNaN(date.getTime())) {
                return "TBD";
            }
            
            return date.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
            });
        } catch (error) {
            console.error("Date formatting error:", error, "for date:", dateString);
            return "TBD";
        }
    };

    // Loading state
    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="flex flex-col items-center space-y-4">
                    <Loader2 className="h-8 w-8 animate-spin text-aorbo-teal" />
                    <p className="text-muted-foreground">
                        Loading dashboard...
                    </p>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="flex flex-col items-center space-y-4">
                    <AlertCircle className="h-8 w-8 text-red-500" />
                    <p className="text-red-500">{error}</p>
                    <Button onClick={fetchDashboardData} variant="outline">
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Retry
                    </Button>
                </div>
            </div>
        );
    }

    // If no data
    if (!dashboardData) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <p className="text-muted-foreground">
                    No dashboard data available
                </p>
            </div>
        );
    }

    const {
        overview,
        trends,
        upcoming_treks,
        recent_bookings,
        recent_reviews,
    } = dashboardData;

    return (
        <div>
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
                <h1 className="text-2xl font-bold">
                    Welcome to your Vendor Dashboard
                </h1>
                <div className="flex space-x-2 mt-4 md:mt-0">
                    <Button
                        onClick={fetchDashboardData}
                        variant="outline"
                        disabled={isLoading}
                    >
                        <RefreshCw
                            className={`mr-2 h-4 w-4 ${
                                isLoading ? "animate-spin" : ""
                            }`}
                        />
                        Refresh
                    </Button>
                    {/* 
                    <Link to="/vendor/registration">
                        <Button
                            variant="outline"
                            className="bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                        >
                            <User className="mr-2 h-4 w-4" />
                            Register as Vendor
                        </Button>
                    </Link>
                    <Link to="/vendor/create-trek">
                        <Button className="bg-aorbo-teal hover:bg-aorbo-teal/90">
                            <Plus className="mr-2 h-4 w-4" />
                            Add New Trek
                        </Button>
                    </Link>
                     */}
                </div>
            </div>

            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Active Treks
                        </CardTitle>
                        <Map className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {overview.active_treks}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Currently active
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Bookings
                        </CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {overview.total_bookings}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            This month
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Monthly Revenue
                        </CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(overview.monthly_revenue)}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {trends.revenue_growth >= 0 ? "+" : ""}
                            {trends.revenue_growth}% from last month
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Average Rating
                        </CardTitle>
                        <BarChart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {overview.average_rating}/5
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Based on {overview.total_reviews} reviews
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Dashboard Tabs */}
            <Tabs
                defaultValue="overview"
                className="mb-8"
                onValueChange={setActiveTab}
            >
                <TabsList className="grid w-full grid-cols-4 mb-4">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="bookings">Bookings</TabsTrigger>
                    <TabsTrigger value="reviews">Reviews</TabsTrigger>
                    <TabsTrigger value="alerts">Alerts</TabsTrigger>
                </TabsList>

                <TabsContent value="overview">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Upcoming Trek Batches</CardTitle>
                                    <CardDescription>
                                        Overview of your upcoming scheduled trek
                                        batches
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {upcoming_treks &&
                                    upcoming_treks.length > 0 ? (
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>
                                                        Trek & Batch
                                                    </TableHead>
                                                    <TableHead>
                                                        Start Date
                                                    </TableHead>
                                                    <TableHead className="hidden md:table-cell">
                                                        Slots
                                                    </TableHead>
                                                    <TableHead className="text-right">
                                                        Progress
                                                    </TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {upcoming_treks.map((trek) => (
                                                    <TableRow key={trek.id}>
                                                        <TableCell className="font-medium">
                                                            {trek.title}
                                                        </TableCell>
                                                        <TableCell>
                                                            {formatDateIndian(
                                                                trek.start_date
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="hidden md:table-cell">
                                                            {trek.booked_slots}/
                                                            {trek.total_slots}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <div className="flex items-center justify-end space-x-2">
                                                                <div className="w-16 bg-gray-200 rounded-full h-2">
                                                                    <div
                                                                        className="bg-aorbo-teal h-2 rounded-full"
                                                                        style={{
                                                                            width: `${calculateProgress(
                                                                                trek.booked_slots,
                                                                                trek.total_slots
                                                                            )}%`,
                                                                        }}
                                                                    ></div>
                                                                </div>
                                                                <span className="text-sm text-muted-foreground">
                                                                    {Math.round(
                                                                        calculateProgress(
                                                                            trek.booked_slots,
                                                                            trek.total_slots
                                                                        )
                                                                    )}
                                                                    %
                                                                </span>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    ) : (
                                        <div className="text-center py-8 text-muted-foreground">
                                            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                            <p>No upcoming treks scheduled</p>
                                            <Link to="/vendor/create-trek">
                                                <Button
                                                    variant="outline"
                                                    className="mt-4"
                                                >
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Create New Trek
                                                </Button>
                                            </Link>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        <div className="space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Quick Stats</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-muted-foreground">
                                            Revenue Growth
                                        </span>
                                        <span
                                            className={`text-sm font-medium ${
                                                trends.revenue_growth >= 0
                                                    ? "text-green-600"
                                                    : "text-red-600"
                                            }`}
                                        >
                                            {trends.revenue_growth >= 0
                                                ? "+"
                                                : ""}
                                            {trends.revenue_growth}%
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-muted-foreground">
                                            Booking Growth
                                        </span>
                                        <span
                                            className={`text-sm font-medium ${
                                                trends.booking_growth >= 0
                                                    ? "text-green-600"
                                                    : "text-red-600"
                                            }`}
                                        >
                                            {trends.booking_growth >= 0
                                                ? "+"
                                                : ""}
                                            {trends.booking_growth}%
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-muted-foreground">
                                            Rating Trend
                                        </span>
                                        <span className="text-sm font-medium">
                                            {trends.rating_trend}/5
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="bookings">
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Bookings</CardTitle>
                            <CardDescription>
                                Latest bookings and their status
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {recent_bookings && recent_bookings.length > 0 ? (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Booking ID</TableHead>
                                            <TableHead>Customer</TableHead>
                                            <TableHead>Trek</TableHead>
                                            <TableHead>Amount</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Date</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {recent_bookings.map((booking) => (
                                            <TableRow key={booking.id}>
                                                <TableCell className="font-medium">
                                                    {booking.booking_id}
                                                </TableCell>
                                                <TableCell>
                                                    {booking.customer_name}
                                                </TableCell>
                                                <TableCell>
                                                    {booking.trek_title}
                                                </TableCell>
                                                <TableCell>
                                                    {formatCurrency(
                                                        booking.amount
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={
                                                            booking.status ===
                                                            "confirmed"
                                                                ? "default"
                                                                : booking.status ===
                                                                  "pending"
                                                                ? "secondary"
                                                                : "destructive"
                                                        }
                                                    >
                                                        {booking.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {formatDateIndian(
                                                        booking.created_at
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                    <p>No recent bookings</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="reviews">
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Reviews</CardTitle>
                            <CardDescription>
                                Latest customer feedback and ratings
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {recent_reviews && recent_reviews.length > 0 ? (
                                <div className="space-y-4">
                                    {recent_reviews.map((review) => (
                                        <div
                                            key={review.id}
                                            className="border rounded-lg p-4"
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center space-x-2 mb-2">
                                                        <span className="font-medium">
                                                            {
                                                                review.customer_name
                                                            }
                                                        </span>
                                                        <span className="text-sm text-muted-foreground">
                                                            on{" "}
                                                            {review.trek_title}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center space-x-2 mb-2">
                                                        <div className="flex">
                                                            {renderRating(
                                                                review.rating
                                                            )}
                                                        </div>
                                                        <span className="text-sm text-muted-foreground">
                                                            {formatDateIndian(
                                                                review.created_at
                                                            )}
                                                        </span>
                                                    </div>
                                                    {review.comment && (
                                                        <p className="text-sm text-muted-foreground">
                                                            "{review.comment}"
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    <Star className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                    <p>No recent reviews</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="alerts">
                    <Card>
                        <CardHeader>
                            <CardTitle>System Alerts</CardTitle>
                            <CardDescription>
                                Important notifications and alerts
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {overview.total_bookings === 0 && (
                                    <div className="flex items-center space-x-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                                        <AlertCircle className="h-5 w-5 text-yellow-600" />
                                        <div>
                                            <p className="text-sm font-medium text-yellow-800">
                                                No bookings this month
                                            </p>
                                            <p className="text-xs text-yellow-600">
                                                Consider promoting your treks or
                                                adjusting pricing
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {overview.active_treks === 0 && (
                                    <div className="flex items-center space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                        <Map className="h-5 w-5 text-blue-600" />
                                        <div>
                                            <p className="text-sm font-medium text-blue-800">
                                                No active treks
                                            </p>
                                            <p className="text-xs text-blue-600">
                                                Create new treks to start
                                                earning
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {overview.average_rating < 4.0 &&
                                    overview.total_reviews > 0 && (
                                        <div className="flex items-center space-x-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                                            <Star className="h-5 w-5 text-orange-600" />
                                            <div>
                                                <p className="text-sm font-medium text-orange-800">
                                                    Low average rating
                                                </p>
                                                <p className="text-xs text-orange-600">
                                                    Consider improving your trek
                                                    experiences
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                {overview.total_reviews === 0 && (
                                    <div className="flex items-center space-x-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                                        <Clock className="h-5 w-5 text-gray-600" />
                                        <div>
                                            <p className="text-sm font-medium text-gray-800">
                                                No reviews yet
                                            </p>
                                            <p className="text-xs text-gray-600">
                                                Encourage customers to leave
                                                reviews
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {overview.total_reviews > 0 &&
                                    overview.average_rating >= 4.5 && (
                                        <div className="flex items-center space-x-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                                            <CheckCircle className="h-5 w-5 text-green-600" />
                                            <div>
                                                <p className="text-sm font-medium text-green-800">
                                                    Excellent ratings!
                                                </p>
                                                <p className="text-xs text-green-600">
                                                    Keep up the great work
                                                </p>
                                            </div>
                                        </div>
                                    )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default VendorDashboard;
