import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
    LineChart,
    TrendingUp,
    TrendingDown,
    Percent,
    Eye,
    Users,
    Calendar,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { apiCall } from "@/lib/api";
import { toast } from "sonner";

// Mock Data for Performance Insights (will be replaced with API data)
const mockInsights = {
    bookingTrends: [
        { month: "Jan", bookings: 120 },
        { month: "Feb", bookings: 150 },
        { month: "Mar", bookings: 130 },
        { month: "Apr", bookings: 180 },
        { month: "May", bookings: 200 },
    ],
    mostPopularTreks: [
        { name: "Everest Base Camp", bookings: 1200 },
        { name: "Annapurna Circuit", bookings: 950 },
        { name: "Roopkund Lake", bookings: 750 },
    ],
    cancellationRate: 8.5, // in percent
    peakActivity: {
        time: "Saturday, 10 AM - 1 PM",
        bookings: 50,
    },
    conversionRate: 3.2, // views to bookings in percent
    revenue: {
        current: 45050,
        previous: 38000,
        growth: 18.4,
    },
    customers: {
        total: 1250,
        new: 45,
        returning: 180,
    },
};

const Performance = () => {
    const [insights, setInsights] = useState(mockInsights);
    const [loading, setLoading] = useState(true);

    // Load performance data from API
    const loadPerformanceData = async () => {
        try {
            setLoading(true);
            const response = await apiCall("/api/vendor/stats/dashboard");
            
            if (response?.data) {
                const apiData = response.data;
                // Map API data to the format expected by the component
                const mappedInsights = {
                    bookingTrends: [
                         { month: "Current", bookings: apiData.overview.total_bookings || 0 }
                    ],
                    mostPopularTreks: apiData.upcoming_treks.map(t => ({
                        name: t.title,
                        bookings: t.booked_slots || 0
                        // Since most_popular_treks is absent in dashboard summary right now, upcoming treks substitutes for it.
                    })).slice(0, 3) || [],
                    cancellationRate: apiData.summary?.cancelled_bookings ? ((apiData.summary.cancelled_bookings / apiData.summary.total_bookings) * 100).toFixed(1) : 0, 
                    peakActivity: {
                        time: "Data not available", // Placeholder, since it's not provided by API
                        bookings: 0,
                    },
                    conversionRate: "N/A", // From getBookingAnalytics if needed, defaulting to N/A
                    revenue: {
                        current: parseFloat(apiData.overview.monthly_revenue || 0),
                        previous: 0, // Need to implement tracking later
                        growth: parseFloat(apiData.trends.revenue_growth || 0),
                    },
                    customers: {
                        total: 0, // Detailed customers not in dashboard API
                        new: 0,
                        returning: 0,
                    },
                };
                setInsights(mappedInsights);
            } else {
                setInsights(mockInsights);
            }
        } catch (error) {
            console.error("Error loading performance data:", error);
            toast.error("Failed to load performance data. Please try again.");
            setInsights(mockInsights);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPerformanceData();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-center space-y-2">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <div className="text-lg text-muted-foreground">
                        Loading performance insights...
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Performance Insights
                    </h1>
                    <p className="text-muted-foreground">
                        Track your business performance and growth metrics.
                    </p>
                </div>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {/* Revenue Card */}
                <Card className="shadow-md">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Revenue
                        </CardTitle>
                        <span className="text-lg font-semibold text-primary">₹</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-foreground">
                            ₹{insights.revenue.current.toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {insights.revenue.growth > 0 ? (
                                <span className="text-green-600 flex items-center font-medium">
                                    <TrendingUp className="h-3 w-3 mr-1" /> +
                                    {insights.revenue.growth}% from last month
                                </span>
                            ) : (
                                <span className="text-red-600 flex items-center font-medium">
                                    <TrendingDown className="h-3 w-3 mr-1" />{" "}
                                    {insights.revenue.growth}% from last month
                                </span>
                            )}
                        </p>
                    </CardContent>
                </Card>

                {/* Bookings Card */}
                <Card className="shadow-md">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Bookings
                        </CardTitle>
                        <Calendar className="h-5 w-5 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-foreground">
                            {insights.bookingTrends[insights.bookingTrends.length - 1].bookings}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {insights.bookingTrends.length >= 2 ? (
                                insights.bookingTrends[insights.bookingTrends.length - 1].bookings >
                                insights.bookingTrends[insights.bookingTrends.length - 2].bookings ? (
                                    <span className="text-green-600 flex items-center font-medium">
                                        <TrendingUp className="h-3 w-3 mr-1" /> Up
                                        from last month
                                    </span>
                                ) : (
                                    <span className="text-red-600 flex items-center font-medium">
                                        <TrendingDown className="h-3 w-3 mr-1" />{" "}
                                        Down from last month
                                    </span>
                                )
                            ) : (
                                <span className="text-muted-foreground">Current period</span>
                            )}
                        </p>
                    </CardContent>
                </Card>

                {/* Customers Card */}
                <Card className="shadow-md">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Customers
                        </CardTitle>
                        <Users className="h-5 w-5 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-foreground">
                            {insights.customers.total.toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            +{insights.customers.new} new this month
                        </p>
                    </CardContent>
                </Card>

                {/* Conversion Rate Card */}
                <Card className="shadow-md">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Conversion Rate
                        </CardTitle>
                        <Eye className="h-5 w-5 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-foreground">
                            {insights.conversionRate}%
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Views to Bookings
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Detailed Metrics */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {/* Booking Trends */}
                <Card className="shadow-md">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Booking Trends (Last 5 Months)
                        </CardTitle>
                        <LineChart className="h-5 w-5 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-foreground">
                            {insights.bookingTrends[insights.bookingTrends.length - 1].bookings}{" "}
                            bookings
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {insights.bookingTrends.length >= 2 ? (
                                insights.bookingTrends[insights.bookingTrends.length - 1].bookings >
                                insights.bookingTrends[insights.bookingTrends.length - 2].bookings ? (
                                    <span className="text-green-600 flex items-center font-medium">
                                        <TrendingUp className="h-3 w-3 mr-1" /> Up from last month
                                    </span>
                                ) : (
                                    <span className="text-red-600 flex items-center font-medium">
                                        <TrendingDown className="h-3 w-3 mr-1" /> Down from last month
                                    </span>
                                )
                            ) : (
                                <span className="text-muted-foreground">Current period data</span>
                            )}
                        </p>
                        <div className="mt-4 h-[100px] w-full bg-muted/50 rounded-md flex items-center justify-center text-sm text-muted-foreground border border-dashed">
                            Chart Placeholder
                        </div>
                    </CardContent>
                </Card>

                {/* Cancellation Rate */}
                <Card className="shadow-md">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Cancellation Rate
                        </CardTitle>
                        <Percent className="h-5 w-5 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-foreground">
                            {insights.cancellationRate}%
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Target below 5%
                        </p>
                        <div className="mt-2">
                            <Badge
                                variant={
                                    insights.cancellationRate > 5
                                        ? "destructive"
                                        : "default"
                                }
                            >
                                {insights.cancellationRate > 5
                                    ? "Above Target"
                                    : "On Target"}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>

                {/* Peak Activity */}
                <Card className="shadow-md">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Peak Activity Time
                        </CardTitle>
                        <Calendar className="h-5 w-5 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-lg font-bold text-foreground">
                            {insights.peakActivity.time}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {insights.peakActivity.bookings} bookings during
                            peak
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Most Popular Treks */}
            <Card className="shadow-md">
                <CardHeader>
                    <CardTitle className="text-lg font-semibold">
                        Most Popular Treks
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-3">
                        {insights.mostPopularTreks.map((trek, index) => (
                            <li
                                key={index}
                                className="flex items-center justify-between text-base"
                            >
                                <span className="font-medium text-foreground">
                                    {trek.name}
                                </span>
                                <Badge
                                    variant="secondary"
                                    className="font-medium"
                                >
                                    {trek.bookings} Bookings
                                </Badge>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>

            {/* Customer Insights */}
            <div className="grid gap-4 md:grid-cols-2">
                <Card className="shadow-md">
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">
                            Customer Insights
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    New Customers
                                </span>
                                <span className="font-semibold">
                                    {insights.customers.new}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Returning Customers
                                </span>
                                <span className="font-semibold">
                                    {insights.customers.returning}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Total Customers
                                </span>
                                <span className="font-semibold">
                                    {insights.customers.total}
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="shadow-md">
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">
                            Revenue Breakdown
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Current Month
                                </span>
                                <span className="font-semibold">
                                    ₹{insights.revenue.current.toLocaleString()}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Previous Month
                                </span>
                                <span className="font-semibold">
                                    ₹
                                    {insights.revenue.previous.toLocaleString()}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Growth
                                </span>
                                <span
                                    className={`font-semibold ${
                                        insights.revenue.growth > 0
                                            ? "text-green-600"
                                            : "text-red-600"
                                    }`}
                                >
                                    {insights.revenue.growth > 0 ? "+" : ""}
                                    {insights.revenue.growth}%
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Future Enhancements Placeholder */}
            <Card className="shadow-md">
                <CardHeader>
                    <CardTitle className="text-lg font-semibold">
                        Advanced Analytics
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="rounded-lg border bg-muted/50 p-8 text-center">
                        <h3 className="text-lg font-medium">
                            Advanced Analytics Coming Soon
                        </h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                            More detailed analytics including customer
                            demographics, seasonal trends, and predictive
                            insights will be available soon.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default Performance;
