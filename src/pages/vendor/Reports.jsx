import React, { useState, useEffect } from "react";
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    Area,
    AreaChart,
} from "recharts";
import {
    FileText,
    Download,
    Calendar,
    TrendingUp,
    TrendingDown,
    DollarSign,
    Users,
    MapPin,
    Star,
    Loader2,
    Filter,
    BarChart3,
    PieChart as PieChartIcon,
    LineChart as LineChartIcon,
} from "lucide-react";
import { apiVendor } from "@/lib/api";

const Reports = () => {
    const [reports, setReports] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedReport, setSelectedReport] = useState("earnings");
    const [dateRange, setDateRange] = useState("30");
    const [chartType, setChartType] = useState("bar");

    // Report data states
    const [earningsData, setEarningsData] = useState([]);
    const [bookingsData, setBookingsData] = useState([]);
    const [customerData, setCustomerData] = useState([]);
    const [trekPerformanceData, setTrekPerformanceData] = useState([]);
    const [locationData, setLocationData] = useState([]);
    const [ratingData, setRatingData] = useState([]);

    // Fetch reports data
    const fetchReports = async () => {
        try {
            setIsLoading(true);
            setError(null);
            
            const response = await apiVendor.getReports({ 
                report_type: selectedReport,
                date_range: dateRange 
            });
            
            if (response.success) {
                setReports(response.data.reports || []);
                
                // Set specific data based on report type
                switch (selectedReport) {
                    case "earnings":
                        setEarningsData(response.data.chart_data || []);
                        break;
                    case "bookings":
                        setBookingsData(response.data.chart_data || []);
                        break;
                    case "customers":
                        setCustomerData(response.data.chart_data || []);
                        break;
                    case "trek_performance":
                        setTrekPerformanceData(response.data.chart_data || []);
                        break;
                    case "locations":
                        setLocationData(response.data.chart_data || []);
                        break;
                    case "ratings":
                        setRatingData(response.data.chart_data || []);
                        break;
                    default:
                        break;
                }
            } else {
                throw new Error(response.message || "Failed to fetch reports");
            }
        } catch (error) {
            console.error("Reports fetch error:", error);
            setError(error.message);
            toast.error("Failed to load reports");
        } finally {
            setIsLoading(false);
        }
    };

    // Export report
    const exportReport = async () => {
        try {
            const response = await apiVendor.exportReport({ 
                report_type: selectedReport,
                date_range: dateRange,
                format: "csv"
            });
            
            if (response.success) {
                // Create and download CSV file
                const blob = new Blob([response.data.csv], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${selectedReport}_report_${new Date().toISOString().split('T')[0]}.csv`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
                
                toast.success("Report exported successfully");
            } else {
                throw new Error(response.message || "Failed to export report");
            }
        } catch (error) {
            console.error("Export error:", error);
            toast.error("Failed to export report");
        }
    };

    // Load data on component mount and when filters change
    useEffect(() => {
        fetchReports();
    }, [selectedReport, dateRange]);

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
        }).format(amount);
    };

    // Get chart colors
    const getChartColors = () => {
        return [
            "#3b82f6", // blue
            "#10b981", // green
            "#f59e0b", // yellow
            "#ef4444", // red
            "#8b5cf6", // purple
            "#06b6d4", // cyan
        ];
    };

    // Render chart based on data and type
    const renderChart = () => {
        const colors = getChartColors();
        let data = [];
        let xKey = "name";
        let yKey = "value";

        switch (selectedReport) {
            case "earnings":
                data = earningsData;
                yKey = "earnings";
                break;
            case "bookings":
                data = bookingsData;
                yKey = "bookings";
                break;
            case "customers":
                data = customerData;
                yKey = "customers";
                break;
            case "trek_performance":
                data = trekPerformanceData;
                yKey = "bookings";
                break;
            case "locations":
                data = locationData;
                yKey = "bookings";
                break;
            case "ratings":
                data = ratingData;
                yKey = "rating";
                break;
            default:
                data = [];
        }

        if (data.length === 0) {
            return (
                <div className="flex items-center justify-center h-64">
                    <p className="text-gray-500">No data available for this report</p>
                </div>
            );
        }

        switch (chartType) {
            case "bar":
                return (
                    <ResponsiveContainer width="100%" height={400}>
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey={xKey} />
                            <YAxis />
                            <Tooltip 
                                formatter={(value, name) => [
                                    selectedReport === "earnings" ? formatCurrency(value) : value,
                                    name
                                ]}
                            />
                            <Legend />
                            <Bar dataKey={yKey} fill={colors[0]} />
                        </BarChart>
                    </ResponsiveContainer>
                );
            case "line":
                return (
                    <ResponsiveContainer width="100%" height={400}>
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey={xKey} />
                            <YAxis />
                            <Tooltip 
                                formatter={(value, name) => [
                                    selectedReport === "earnings" ? formatCurrency(value) : value,
                                    name
                                ]}
                            />
                            <Legend />
                            <Line 
                                type="monotone" 
                                dataKey={yKey} 
                                stroke={colors[0]} 
                                strokeWidth={2}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                );
            case "area":
                return (
                    <ResponsiveContainer width="100%" height={400}>
                        <AreaChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey={xKey} />
                            <YAxis />
                            <Tooltip 
                                formatter={(value, name) => [
                                    selectedReport === "earnings" ? formatCurrency(value) : value,
                                    name
                                ]}
                            />
                            <Legend />
                            <Area 
                                type="monotone" 
                                dataKey={yKey} 
                                stroke={colors[0]} 
                                fill={colors[0]}
                                fillOpacity={0.3}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                );
            case "pie":
                return (
                    <ResponsiveContainer width="100%" height={400}>
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey={yKey}
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                                ))}
                            </Pie>
                            <Tooltip 
                                formatter={(value, name) => [
                                    selectedReport === "earnings" ? formatCurrency(value) : value,
                                    name
                                ]}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                );
            default:
                return null;
        }
    };

    // Get report title and description
    const getReportInfo = () => {
        switch (selectedReport) {
            case "earnings":
                return {
                    title: "Earnings Report",
                    description: "Track your revenue and earnings over time",
                    icon: <DollarSign className="h-5 w-5" />
                };
            case "bookings":
                return {
                    title: "Bookings Report",
                    description: "Analyze booking patterns and trends",
                    icon: <Users className="h-5 w-5" />
                };
            case "customers":
                return {
                    title: "Customer Report",
                    description: "Understand your customer demographics and behavior",
                    icon: <Users className="h-5 w-5" />
                };
            case "trek_performance":
                return {
                    title: "Trek Performance Report",
                    description: "Compare performance across different treks",
                    icon: <MapPin className="h-5 w-5" />
                };
            case "locations":
                return {
                    title: "Location Report",
                    description: "Analyze bookings by location and region",
                    icon: <MapPin className="h-5 w-5" />
                };
            case "ratings":
                return {
                    title: "Ratings Report",
                    description: "Track customer satisfaction and ratings",
                    icon: <Star className="h-5 w-5" />
                };
            default:
                return {
                    title: "Report",
                    description: "View detailed analytics and insights",
                    icon: <BarChart3 className="h-5 w-5" />
                };
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <BarChart3 className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Error Loading Reports</h3>
                    <p className="text-gray-500 mb-4">{error}</p>
                    <Button onClick={fetchReports}>Try Again</Button>
                </div>
            </div>
        );
    }

    const reportInfo = getReportInfo();

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">Reports & Analytics</h1>
                    <p className="text-gray-500">Generate insights and analyze your performance</p>
                </div>
                <Button onClick={exportReport}>
                    <Download className="mr-2 h-4 w-4" />
                    Export Report
                </Button>
            </div>

            {/* Report Controls */}
            <Card>
                <CardHeader>
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <Filter className="h-4 w-4" />
                                <Label htmlFor="report-type">Report Type</Label>
                                <Select value={selectedReport} onValueChange={setSelectedReport}>
                                    <SelectTrigger className="w-48">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="earnings">Earnings Report</SelectItem>
                                        <SelectItem value="bookings">Bookings Report</SelectItem>
                                        <SelectItem value="customers">Customer Report</SelectItem>
                                        <SelectItem value="trek_performance">Trek Performance</SelectItem>
                                        <SelectItem value="locations">Location Report</SelectItem>
                                        <SelectItem value="ratings">Ratings Report</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                <Label htmlFor="date-range">Date Range</Label>
                                <Select value={dateRange} onValueChange={setDateRange}>
                                    <SelectTrigger className="w-32">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="7">Last 7 days</SelectItem>
                                        <SelectItem value="30">Last 30 days</SelectItem>
                                        <SelectItem value="90">Last 90 days</SelectItem>
                                        <SelectItem value="365">Last year</SelectItem>
                                        <SelectItem value="all">All time</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-center gap-2">
                                <BarChart3 className="h-4 w-4" />
                                <Label htmlFor="chart-type">Chart Type</Label>
                                <Select value={chartType} onValueChange={setChartType}>
                                    <SelectTrigger className="w-32">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="bar">Bar Chart</SelectItem>
                                        <SelectItem value="line">Line Chart</SelectItem>
                                        <SelectItem value="area">Area Chart</SelectItem>
                                        <SelectItem value="pie">Pie Chart</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            {/* Report Content */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        {reportInfo.icon}
                        <div>
                            <CardTitle>{reportInfo.title}</CardTitle>
                            <CardDescription>{reportInfo.description}</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {renderChart()}
                </CardContent>
            </Card>

            {/* Report Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Value</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {selectedReport === "earnings" 
                                ? formatCurrency(reports.total_value || 0)
                                : reports.total_value || 0
                            }
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {selectedReport === "earnings" ? "Total earnings" : "Total count"}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Average</CardTitle>
                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {selectedReport === "earnings" 
                                ? formatCurrency(reports.average_value || 0)
                                : reports.average_value || 0
                            }
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Per {selectedReport === "earnings" ? "transaction" : "item"}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Growth</CardTitle>
                        {reports.growth_percentage >= 0 ? (
                            <TrendingUp className="h-4 w-4 text-green-500" />
                        ) : (
                            <TrendingDown className="h-4 w-4 text-red-500" />
                        )}
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${
                            reports.growth_percentage >= 0 ? "text-green-600" : "text-red-600"
                        }`}>
                            {reports.growth_percentage >= 0 ? "+" : ""}{reports.growth_percentage || 0}%
                        </div>
                        <p className="text-xs text-muted-foreground">
                            From previous period
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Reports;
