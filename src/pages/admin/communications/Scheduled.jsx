import { useState } from "react";
import {
    Search,
    Filter,
    Plus,
    Clock,
    Calendar,
    Users,
    Edit,
    Trash2,
    Play,
    Pause,
    MoreHorizontal,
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

// Mock data for scheduled notifications
const scheduledNotificationsData = [
    {
        id: "SCH001",
        title: "Weekly Trek Digest",
        message: "Check out this week's featured treks and special offers!",
        audience: "customers",
        status: "active",
        frequency: "weekly",
        nextRun: "2025-05-26 09:00",
        lastRun: "2025-05-19 09:00",
        totalSent: 15,
        recipients: 1250,
    },
    {
        id: "SCH002",
        title: "Monthly Commission Report",
        message: "Your monthly commission report is ready for review.",
        audience: "vendors",
        status: "active",
        frequency: "monthly",
        nextRun: "2025-06-01 10:00",
        lastRun: "2025-05-01 10:00",
        totalSent: 3,
        recipients: 45,
    },
    {
        id: "SCH003",
        title: "Booking Reminder",
        message: "Don't forget about your upcoming trek in 3 days!",
        audience: "customers",
        status: "paused",
        frequency: "trigger-based",
        nextRun: "Trigger based",
        lastRun: "2025-05-20 14:30",
        totalSent: 89,
        recipients: 450,
    },
];

const AdminCommunicationScheduled = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [audienceFilter, setAudienceFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [newScheduled, setNewScheduled] = useState({
        title: "",
        message: "",
        audience: "customers",
        frequency: "weekly",
        scheduleTime: "",
        status: "active",
    });

    const filteredScheduled = scheduledNotificationsData.filter(
        (notification) => {
            const matchesSearch =
                notification.title
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()) ||
                notification.message
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase());
            const matchesAudience =
                audienceFilter === "all" ||
                notification.audience === audienceFilter;
            const matchesStatus =
                statusFilter === "all" || notification.status === statusFilter;
            return matchesSearch && matchesAudience && matchesStatus;
        }
    );

    const getStatusColor = (status) => {
        switch (status) {
            case "active":
                return "bg-green-100 text-green-800";
            case "paused":
                return "bg-yellow-100 text-yellow-800";
            case "completed":
                return "bg-blue-100 text-blue-800";
            case "failed":
                return "bg-red-100 text-red-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    const getAudienceColor = (audience) => {
        switch (audience) {
            case "customers":
                return "bg-purple-100 text-purple-800";
            case "vendors":
                return "bg-orange-100 text-orange-800";
            case "all":
                return "bg-blue-100 text-blue-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    const getFrequencyColor = (frequency) => {
        switch (frequency) {
            case "daily":
                return "bg-red-100 text-red-800";
            case "weekly":
                return "bg-blue-100 text-blue-800";
            case "monthly":
                return "bg-green-100 text-green-800";
            case "trigger-based":
                return "bg-purple-100 text-purple-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    return (
        <div>
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold">
                        Scheduled Notifications
                    </h1>
                    <p className="text-gray-500">
                        Manage automated recurring notifications for customers
                        and vendors
                    </p>
                </div>
                <div className="flex gap-2 mt-4 lg:mt-0">
                    <Button onClick={() => setIsCreateDialogOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        Schedule Notification
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Active Schedules
                        </CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">8</div>
                        <p className="text-xs text-muted-foreground">
                            Currently running
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Sent
                        </CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">2,450</div>
                        <p className="text-xs text-muted-foreground">
                            All time
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Next Delivery
                        </CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">2h 15m</div>
                        <p className="text-xs text-muted-foreground">
                            Weekly digest
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Success Rate
                        </CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">98.5%</div>
                        <p className="text-xs text-muted-foreground">
                            Delivery success
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Scheduled Notifications</CardTitle>
                    <CardDescription>
                        Manage automated notifications and recurring messages
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col lg:flex-row gap-4 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <Input
                                placeholder="Search scheduled notifications..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <Select
                            value={audienceFilter}
                            onValueChange={setAudienceFilter}
                        >
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="Audience" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    All Audiences
                                </SelectItem>
                                <SelectItem value="customers">
                                    Customers
                                </SelectItem>
                                <SelectItem value="vendors">Vendors</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select
                            value={statusFilter}
                            onValueChange={setStatusFilter}
                        >
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="paused">Paused</SelectItem>
                                <SelectItem value="completed">
                                    Completed
                                </SelectItem>
                            </SelectContent>
                        </Select>
                        <Button variant="outline">
                            <Filter className="mr-2 h-4 w-4" />
                            Filters
                        </Button>
                    </div>

                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Notification Details</TableHead>
                                    <TableHead>Audience</TableHead>
                                    <TableHead>Frequency</TableHead>
                                    <TableHead>Schedule Info</TableHead>
                                    <TableHead>Performance</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredScheduled.map((notification) => (
                                    <TableRow key={notification.id}>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">
                                                    {notification.title}
                                                </div>
                                                <div className="text-sm text-gray-500 max-w-xs">
                                                    {notification.message}
                                                </div>
                                                <div className="text-xs text-gray-400">
                                                    ID: {notification.id}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                className={getAudienceColor(
                                                    notification.audience
                                                )}
                                            >
                                                {notification.audience}
                                            </Badge>
                                            <div className="text-xs text-gray-500 mt-1">
                                                {notification.recipients.toLocaleString()}{" "}
                                                recipients
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                className={getFrequencyColor(
                                                    notification.frequency
                                                )}
                                            >
                                                {notification.frequency}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                <div className="text-sm font-medium">
                                                    Next: {notification.nextRun}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    Last: {notification.lastRun}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">
                                                    {notification.totalSent}{" "}
                                                    sent
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    Total deliveries
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                className={getStatusColor(
                                                    notification.status
                                                )}
                                            >
                                                {notification.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                    >
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>
                                                        Actions
                                                    </DropdownMenuLabel>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem>
                                                        <Edit className="mr-2 h-4 w-4" />
                                                        Edit Schedule
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem>
                                                        {notification.status ===
                                                        "active" ? (
                                                            <>
                                                                <Pause className="mr-2 h-4 w-4" />
                                                                Pause
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Play className="mr-2 h-4 w-4" />
                                                                Resume
                                                            </>
                                                        )}
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem className="text-red-600">
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            <Dialog
                open={isCreateDialogOpen}
                onOpenChange={setIsCreateDialogOpen}
            >
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Schedule Notification</DialogTitle>
                        <DialogDescription>
                            Create a recurring notification schedule
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div>
                            <Label htmlFor="title">Notification Title</Label>
                            <Input
                                id="title"
                                value={newScheduled.title}
                                onChange={(e) =>
                                    setNewScheduled({
                                        ...newScheduled,
                                        title: e.target.value,
                                    })
                                }
                                placeholder="Notification title"
                            />
                        </div>
                        <div>
                            <Label htmlFor="message">Message</Label>
                            <Textarea
                                id="message"
                                value={newScheduled.message}
                                onChange={(e) =>
                                    setNewScheduled({
                                        ...newScheduled,
                                        message: e.target.value,
                                    })
                                }
                                placeholder="Notification message"
                                rows={3}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="audience">Audience</Label>
                                <Select
                                    value={newScheduled.audience}
                                    onValueChange={(value) =>
                                        setNewScheduled({
                                            ...newScheduled,
                                            audience: value,
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="customers">
                                            Customers
                                        </SelectItem>
                                        <SelectItem value="vendors">
                                            Vendors
                                        </SelectItem>
                                        <SelectItem value="all">
                                            All Users
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="frequency">Frequency</Label>
                                <Select
                                    value={newScheduled.frequency}
                                    onValueChange={(value) =>
                                        setNewScheduled({
                                            ...newScheduled,
                                            frequency: value,
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="daily">
                                            Daily
                                        </SelectItem>
                                        <SelectItem value="weekly">
                                            Weekly
                                        </SelectItem>
                                        <SelectItem value="monthly">
                                            Monthly
                                        </SelectItem>
                                        <SelectItem value="trigger-based">
                                            Trigger Based
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="scheduleTime">Schedule Time</Label>
                            <Input
                                id="scheduleTime"
                                type="datetime-local"
                                value={newScheduled.scheduleTime}
                                onChange={(e) =>
                                    setNewScheduled({
                                        ...newScheduled,
                                        scheduleTime: e.target.value,
                                    })
                                }
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsCreateDialogOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button>
                            <Clock className="mr-2 h-4 w-4" />
                            Schedule Notification
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminCommunicationScheduled;
