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
import { Calendar, Download, Eye, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { mockTrekInstances } from "@/lib/mock-data";
import { parseDateSafe, formatDateSafe } from "@/lib/date-utils";
import { formatINR } from "@/lib/currency";
import { getTrekInstances } from "@/services/bookingService";

export default function Bookings() {
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [dateFilter, setDateFilter] = useState("all");
    const [trekInstances, setTrekInstances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchTrekInstances = async () => {
            try {
                setLoading(true);
                const filters = {
                    search: searchTerm,
                    status: statusFilter,
                    dateFilter: dateFilter,
                };

                const data = await getTrekInstances(filters);
                setTrekInstances(data);
                setError(null);
            } catch (err) {
                console.error("Error fetching trek instances:", err);
                setError(err.message);
                // Fallback to mock data
                setTrekInstances(mockTrekInstances);
            } finally {
                setLoading(false);
            }
        };

        fetchTrekInstances();
    }, [searchTerm, statusFilter, dateFilter]);

    const filteredTreks = useMemo(() => {
        // Since we're filtering on the server side, we can use the data directly
        return trekInstances;
    }, [trekInstances]);

    const getStatusBadge = (status) => {
        switch (status) {
            case "upcoming":
                return (
                    <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                        Upcoming
                    </Badge>
                );
            case "completed":
                return (
                    <Badge className="bg-green-100 text-green-800 border-green-200">
                        Completed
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
            "Trek ID",
            "Trek Name",
            "Date",
            "Captain",
            "Full Paid",
            "Partial Paid",
            "Cancelled",
            "Expected Earnings",
            "Actual Earnings",
            "Status",
        ];
        const csvData = filteredTreks.map((trek) => {
            return [
                trek.id,
                trek.trekName,
                trek.date,
                trek.captain,
                trek.customers.fullPaid,
                trek.customers.partialPaid,
                trek.customers.cancelled,
                trek.expectedEarnings,
                trek.actualEarnings,
                trek.status,
            ];
        });

        const csvContent = [headers, ...csvData]
            .map((row) => row.map((field) => `"${field}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "trek-bookings-export.csv";
        a.click();
        window.URL.revokeObjectURL(url);
    };

    return (
        <div className="min-h-screen bg-background">
            <main className="container mx-auto px-4 py-8">
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-foreground mb-2">
                        Trek Bookings Overview
                    </h2>
                    <p className="text-muted-foreground">
                        Manage all trek instances and customer bookings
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

                {/* Filters and Search */}
                <Card className="mb-6">
                    <CardContent className="pt-6">
                        <div className="flex flex-wrap gap-4 items-center">
                            <div className="flex items-center gap-2">
                                <Search className="h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search by Trek ID, Name, or Captain..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="w-64"
                                />
                            </div>

                            <Select
                                value={statusFilter}
                                onValueChange={setStatusFilter}
                            >
                                <SelectTrigger className="w-40">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Status
                                    </SelectItem>
                                    <SelectItem value="upcoming">
                                        Upcoming
                                    </SelectItem>
                                    <SelectItem value="completed">
                                        Completed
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
                                    <SelectItem value="this-month">
                                        This Month
                                    </SelectItem>
                                    <SelectItem value="upcoming">
                                        Upcoming
                                    </SelectItem>
                                    <SelectItem value="past">Past</SelectItem>
                                </SelectContent>
                            </Select>

                            <Button
                                variant="outline"
                                onClick={() => {
                                    setSearchTerm("");
                                    setStatusFilter("all");
                                    setDateFilter("all");
                                }}
                            >
                                <Search className="h-4 w-4 mr-2" />
                                Clear Filters
                            </Button>

                            <Button onClick={exportToCSV} variant="outline">
                                <Download className="h-4 w-4 mr-2" />
                                Export CSV
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Trek Instances Table */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                        <CardTitle className="text-lg font-semibold">
                            Trek Instances ({filteredTreks.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead className="sticky top-0 bg-muted/50">
                                    <tr className="border-b">
                                        <th className="text-left p-4 font-medium">
                                            Trek Details
                                        </th>
                                        <th className="text-left p-4 font-medium">
                                            Date & Captain
                                        </th>
                                        <th className="text-center p-4 font-medium">
                                            Customers
                                        </th>
                                        <th className="text-right p-4 font-medium">
                                            Earnings
                                        </th>
                                        <th className="text-center p-4 font-medium">
                                            Status
                                        </th>
                                        <th className="text-center p-4 font-medium">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredTreks.map((trek) => {
                                        return (
                                            <tr
                                                key={trek.id}
                                                className="border-b hover:bg-muted/30 transition-colors"
                                            >
                                                <td className="p-4">
                                                    <div>
                                                        <p className="font-medium text-foreground">
                                                            {trek.trekName}
                                                        </p>
                                                        <p className="text-sm text-muted-foreground">
                                                            ID: {trek.id}
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <div>
                                                        <p className="font-medium text-foreground">
                                                            {formatDateSafe(
                                                                trek.date,
                                                                "en-IN",
                                                                {
                                                                    day: "numeric",
                                                                    month: "short",
                                                                    year: "numeric",
                                                                }
                                                            )}
                                                        </p>
                                                        <p className="text-sm text-muted-foreground">
                                                            Captain:{" "}
                                                            {trek.captain}
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex flex-col items-center gap-1">
                                                        <div className="flex gap-2">
                                                            <Badge className="bg-green-100 text-green-800 border-green-200 text-xs">
                                                                {
                                                                    trek
                                                                        .customers
                                                                        .fullPaid
                                                                }{" "}
                                                                Full
                                                            </Badge>
                                                            <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 text-xs">
                                                                {
                                                                    trek
                                                                        .customers
                                                                        .partialPaid
                                                                }{" "}
                                                                Partial
                                                            </Badge>
                                                            <Badge className="bg-red-100 text-red-800 border-red-200 text-xs">
                                                                {
                                                                    trek
                                                                        .customers
                                                                        .cancelled
                                                                }{" "}
                                                                Cancelled
                                                            </Badge>
                                                        </div>
                                                        <p className="text-xs text-muted-foreground">
                                                            {trek.customers
                                                                .fullPaid +
                                                                trek.customers
                                                                    .partialPaid}
                                                            /{trek.totalSlots}{" "}
                                                            slots
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="p-4 text-right">
                                                    <div>
                                                        <p className="font-medium text-foreground">
                                                            {formatINR(
                                                                trek.actualEarnings
                                                            )}
                                                        </p>
                                                        <p className="text-sm text-muted-foreground">
                                                            /{" "}
                                                            {formatINR(
                                                                trek.expectedEarnings
                                                            )}
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="p-4 text-center">
                                                    {getStatusBadge(
                                                        trek.status
                                                    )}
                                                </td>
                                                <td className="p-4 text-center">
                                                    <Link
                                                        to={`/vendor/bookings/${trek.id}`}
                                                    >
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                        >
                                                            <Eye className="h-4 w-4 mr-1" />
                                                            View Details
                                                        </Button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {loading ? (
                            <div className="text-center py-8">
                                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-pulse" />
                                <p className="text-muted-foreground">
                                    Loading trek instances...
                                </p>
                            </div>
                        ) : filteredTreks.length === 0 ? (
                            <div className="text-center py-8">
                                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                <p className="text-muted-foreground">
                                    No trek instances found matching your
                                    filters.
                                </p>
                            </div>
                        ) : null}
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
