import { useState } from "react";
import { Link } from "react-router-dom";
import {
    Users,
    Map,
    Calendar,
    BarChart,
    ArrowUp,
    ArrowDown,
    DollarSign,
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

// Mock data
const vendorsData = [
    {
        id: 1,
        name: "Mountain Explorers",
        joinDate: "Jan 15, 2025",
        treks: 5,
        revenue: "₹145,000",
        status: "Active",
    },
    {
        id: 2,
        name: "Adventure Beyond",
        joinDate: "Feb 3, 2025",
        treks: 3,
        revenue: "₹87,500",
        status: "Active",
    },
    {
        id: 3,
        name: "Trails & Peaks",
        joinDate: "Mar 10, 2025",
        treks: 2,
        revenue: "₹62,000",
        status: "Pending",
    },
    {
        id: 4,
        name: "Himalayan Journeys",
        joinDate: "Mar 22, 2025",
        treks: 0,
        revenue: "₹0",
        status: "Under Review",
    },
];

const treksData = [
    {
        id: 1,
        name: "Dandeli Adventure Trek",
        vendor: "Mountain Explorers",
        bookings: 42,
        revenue: "₹126,000",
        rating: 4.8,
    },
    {
        id: 2,
        name: "Gokarna Beach Trek",
        vendor: "Adventure Beyond",
        bookings: 35,
        revenue: "₹105,000",
        rating: 4.5,
    },
    {
        id: 3,
        name: "Vibhuti Waterfalls Trek",
        vendor: "Mountain Explorers",
        bookings: 19,
        revenue: "₹38,000",
        rating: 4.7,
    },
    {
        id: 4,
        name: "Kudremukh Peak Trek",
        vendor: "Trails & Peaks",
        bookings: 28,
        revenue: "₹78,400",
        rating: 4.6,
    },
];

const bookingsData = [
    {
        id: "TBR5678",
        customer: "Rahul Sharma",
        trek: "Dandeli Adventure Trek",
        vendor: "Mountain Explorers",
        date: "May 25, 2025",
        amount: "₹6,000",
        status: "Confirmed",
    },
    {
        id: "TBR5679",
        customer: "Priya Patel",
        trek: "Gokarna Beach Trek",
        vendor: "Adventure Beyond",
        date: "Jun 10, 2025",
        amount: "₹9,000",
        status: "Confirmed",
    },
    {
        id: "TBR5680",
        customer: "Ankit Gupta",
        trek: "Vibhuti Waterfalls Trek",
        vendor: "Mountain Explorers",
        date: "Jun 18, 2025",
        amount: "₹3,000",
        status: "Pending",
    },
    {
        id: "TBR5681",
        customer: "Neha Singh",
        trek: "Kudremukh Peak Trek",
        vendor: "Trails & Peaks",
        date: "Jul 05, 2025",
        amount: "₹5,600",
        status: "Refund Requested",
    },
];

const AdminDashboard = () => {
    const [timeframe, setTimeframe] = useState("month");

    return (
        <div>
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                    <p className="text-gray-500">
                        Welcome back, Admin. Here's what's happening.
                    </p>
                </div>
                <div className="mt-4 lg:mt-0">
                    <Select value={timeframe} onValueChange={setTimeframe}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Select timeframe" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="week">Last 7 days</SelectItem>
                            <SelectItem value="month">Last 30 days</SelectItem>
                            <SelectItem value="quarter">
                                Last 90 days
                            </SelectItem>
                            <SelectItem value="year">Last 12 months</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Bookings
                        </CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">124</div>
                        <div className="flex items-center pt-1 text-sm">
                            <ArrowUp className="mr-1 h-4 w-4 text-green-600" />
                            <span className="text-green-600 mr-2">12%</span>
                            <span className="text-muted-foreground">
                                from last {timeframe}
                            </span>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Revenue
                        </CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">₹347,500</div>
                        <div className="flex items-center pt-1 text-sm">
                            <ArrowUp className="mr-1 h-4 w-4 text-green-600" />
                            <span className="text-green-600 mr-2">18%</span>
                            <span className="text-muted-foreground">
                                from last {timeframe}
                            </span>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Active Vendors
                        </CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">24</div>
                        <div className="flex items-center pt-1 text-sm">
                            <ArrowUp className="mr-1 h-4 w-4 text-green-600" />
                            <span className="text-green-600 mr-2">8%</span>
                            <span className="text-muted-foreground">
                                from last {timeframe}
                            </span>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Active Treks
                        </CardTitle>
                        <Map className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">156</div>
                        <div className="flex items-center pt-1 text-sm">
                            <ArrowDown className="mr-1 h-4 w-4 text-red-600" />
                            <span className="text-red-600 mr-2">3%</span>
                            <span className="text-muted-foreground">
                                from last {timeframe}
                            </span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Bookings</CardTitle>
                        <CardDescription>
                            Latest booking activities
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Booking ID</TableHead>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Trek</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {bookingsData.map((booking) => (
                                    <TableRow key={booking.id}>
                                        <TableCell className="font-medium">
                                            {booking.id}
                                        </TableCell>
                                        <TableCell>
                                            {booking.customer}
                                        </TableCell>
                                        <TableCell>{booking.trek}</TableCell>
                                        <TableCell>{booking.amount}</TableCell>
                                        <TableCell>
                                            <span
                                                className={`px-2 py-1 rounded-full text-xs ${
                                                    booking.status ===
                                                    "Confirmed"
                                                        ? "bg-green-100 text-green-800"
                                                        : booking.status ===
                                                          "Pending"
                                                        ? "bg-yellow-100 text-yellow-800"
                                                        : "bg-red-100 text-red-800"
                                                }`}
                                            >
                                                {booking.status}
                                            </span>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <div className="mt-4">
                            <Button asChild variant="outline">
                                <Link to="/admin/bookings">
                                    View All Bookings
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Top Performing Treks</CardTitle>
                        <CardDescription>
                            Treks with highest bookings and revenue
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Trek Name</TableHead>
                                    <TableHead>Vendor</TableHead>
                                    <TableHead>Bookings</TableHead>
                                    <TableHead>Revenue</TableHead>
                                    <TableHead>Rating</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {treksData.map((trek) => (
                                    <TableRow key={trek.id}>
                                        <TableCell className="font-medium">
                                            {trek.name}
                                        </TableCell>
                                        <TableCell>{trek.vendor}</TableCell>
                                        <TableCell>{trek.bookings}</TableCell>
                                        <TableCell>{trek.revenue}</TableCell>
                                        <TableCell>⭐ {trek.rating}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <div className="mt-4">
                            <Button asChild variant="outline">
                                <Link to="/admin/treks">View All Treks</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Vendor Performance</CardTitle>
                    <CardDescription>
                        Overview of vendor activities and revenue
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Vendor Name</TableHead>
                                <TableHead>Join Date</TableHead>
                                <TableHead>Active Treks</TableHead>
                                <TableHead>Revenue</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {vendorsData.map((vendor) => (
                                <TableRow key={vendor.id}>
                                    <TableCell className="font-medium">
                                        {vendor.name}
                                    </TableCell>
                                    <TableCell>{vendor.joinDate}</TableCell>
                                    <TableCell>{vendor.treks}</TableCell>
                                    <TableCell>{vendor.revenue}</TableCell>
                                    <TableCell>
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs ${
                                                vendor.status === "Active"
                                                    ? "bg-green-100 text-green-800"
                                                    : vendor.status ===
                                                      "Pending"
                                                    ? "bg-yellow-100 text-yellow-800"
                                                    : "bg-gray-100 text-gray-800"
                                            }`}
                                        >
                                            {vendor.status}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                        >
                                            <Link
                                                to={`/admin/vendors/${vendor.id}`}
                                            >
                                                View Details
                                            </Link>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    <div className="mt-4">
                        <Button asChild variant="outline">
                            <Link to="/admin/vendors">View All Vendors</Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminDashboard;
