import { useState } from "react";
import {
    Search,
    Filter,
    Plus,
    AlertTriangle,
    Info,
    CheckCircle,
    XCircle,
    Bell,
    Users,
    Clock,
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

// Mock data for system alerts
const systemAlertsData = [
    {
        id: "ALT001",
        title: "Payment Gateway Maintenance",
        message:
            "Payment processing will be temporarily unavailable from 2-4 AM.",
        type: "warning",
        audience: "all",
        status: "active",
        createdDate: "2025-05-22",
        expiryDate: "2025-05-26",
        priority: "high",
        views: 1250,
        dismissed: 890,
    },
    {
        id: "ALT002",
        title: "New Feature Release",
        message:
            "Check out our new trek filtering feature in the customer portal!",
        type: "info",
        audience: "customers",
        status: "active",
        createdDate: "2025-05-20",
        expiryDate: "2025-06-20",
        priority: "medium",
        views: 856,
        dismissed: 234,
    },
    {
        id: "ALT003",
        title: "Commission Structure Update",
        message:
            "Important updates to vendor commission rates effective next month.",
        type: "error",
        audience: "vendors",
        status: "expired",
        createdDate: "2025-05-15",
        expiryDate: "2025-05-22",
        priority: "high",
        views: 45,
        dismissed: 45,
    },
];

const AdminCommunicationAlerts = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [newAlert, setNewAlert] = useState({
        title: "",
        message: "",
        type: "info",
        audience: "all",
        priority: "medium",
        expiryDate: "",
    });

    const filteredAlerts = systemAlertsData.filter((alert) => {
        const matchesSearch =
            alert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            alert.message.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesType = typeFilter === "all" || alert.type === typeFilter;
        const matchesStatus =
            statusFilter === "all" || alert.status === statusFilter;
        return matchesSearch && matchesType && matchesStatus;
    });

    const getTypeColor = (type) => {
        switch (type) {
            case "info":
                return "bg-blue-100 text-blue-800";
            case "warning":
                return "bg-yellow-100 text-yellow-800";
            case "error":
                return "bg-red-100 text-red-800";
            case "success":
                return "bg-green-100 text-green-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    const getTypeIcon = (type) => {
        switch (type) {
            case "info":
                return <Info className="h-4 w-4" />;
            case "warning":
                return <AlertTriangle className="h-4 w-4" />;
            case "error":
                return <XCircle className="h-4 w-4" />;
            case "success":
                return <CheckCircle className="h-4 w-4" />;
            default:
                return <Bell className="h-4 w-4" />;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "active":
                return "bg-green-100 text-green-800";
            case "expired":
                return "bg-red-100 text-red-800";
            case "scheduled":
                return "bg-blue-100 text-blue-800";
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

    const getPriorityColor = (priority) => {
        switch (priority) {
            case "high":
                return "bg-red-100 text-red-800";
            case "medium":
                return "bg-yellow-100 text-yellow-800";
            case "low":
                return "bg-green-100 text-green-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    return (
        <div>
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold">System Alerts</h1>
                    <p className="text-gray-500">
                        Manage system-wide alerts and notifications displayed on
                        user dashboards
                    </p>
                </div>
                <div className="flex gap-2 mt-4 lg:mt-0">
                    <Button onClick={() => setIsCreateDialogOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        Create Alert
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Active Alerts
                        </CardTitle>
                        <Bell className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">5</div>
                        <p className="text-xs text-muted-foreground">
                            Currently showing
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Views
                        </CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">2,151</div>
                        <p className="text-xs text-muted-foreground">
                            All alerts
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Dismissal Rate
                        </CardTitle>
                        <XCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">52.4%</div>
                        <p className="text-xs text-muted-foreground">
                            Average rate
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            High Priority
                        </CardTitle>
                        <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">2</div>
                        <p className="text-xs text-muted-foreground">
                            Urgent alerts
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>System Alerts</CardTitle>
                    <CardDescription>
                        Manage and monitor system-wide alerts and notifications
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col lg:flex-row gap-4 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <Input
                                placeholder="Search alerts..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <Select
                            value={typeFilter}
                            onValueChange={setTypeFilter}
                        >
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="info">Info</SelectItem>
                                <SelectItem value="warning">Warning</SelectItem>
                                <SelectItem value="error">Error</SelectItem>
                                <SelectItem value="success">Success</SelectItem>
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
                                <SelectItem value="expired">Expired</SelectItem>
                                <SelectItem value="scheduled">
                                    Scheduled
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
                                    <TableHead>Alert Details</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Audience</TableHead>
                                    <TableHead>Priority</TableHead>
                                    <TableHead>Performance</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredAlerts.map((alert) => (
                                    <TableRow key={alert.id}>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">
                                                    {alert.title}
                                                </div>
                                                <div className="text-sm text-gray-500 max-w-xs">
                                                    {alert.message}
                                                </div>
                                                <div className="text-xs text-gray-400">
                                                    Created: {alert.createdDate}{" "}
                                                    • Expires:{" "}
                                                    {alert.expiryDate}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                className={getTypeColor(
                                                    alert.type
                                                )}
                                            >
                                                <div className="flex items-center gap-1">
                                                    {getTypeIcon(alert.type)}
                                                    {alert.type}
                                                </div>
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                className={getAudienceColor(
                                                    alert.audience
                                                )}
                                            >
                                                {alert.audience}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                className={getPriorityColor(
                                                    alert.priority
                                                )}
                                            >
                                                {alert.priority}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">
                                                    {alert.views} views
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {alert.dismissed} dismissed
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                className={getStatusColor(
                                                    alert.status
                                                )}
                                            >
                                                {alert.status}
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
                                                        <Bell className="mr-2 h-4 w-4" />
                                                        View Details
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem>
                                                        <Clock className="mr-2 h-4 w-4" />
                                                        Extend Expiry
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem className="text-red-600">
                                                        <XCircle className="mr-2 h-4 w-4" />
                                                        Dismiss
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
                        <DialogTitle>Create System Alert</DialogTitle>
                        <DialogDescription>
                            Create a new system-wide alert notification
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div>
                            <Label htmlFor="title">Alert Title</Label>
                            <Input
                                id="title"
                                value={newAlert.title}
                                onChange={(e) =>
                                    setNewAlert({
                                        ...newAlert,
                                        title: e.target.value,
                                    })
                                }
                                placeholder="Alert title"
                            />
                        </div>
                        <div>
                            <Label htmlFor="message">Message</Label>
                            <Textarea
                                id="message"
                                value={newAlert.message}
                                onChange={(e) =>
                                    setNewAlert({
                                        ...newAlert,
                                        message: e.target.value,
                                    })
                                }
                                placeholder="Alert message"
                                rows={3}
                            />
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="type">Alert Type</Label>
                                <Select
                                    value={newAlert.type}
                                    onValueChange={(value) =>
                                        setNewAlert({
                                            ...newAlert,
                                            type: value,
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="info">
                                            Info
                                        </SelectItem>
                                        <SelectItem value="warning">
                                            Warning
                                        </SelectItem>
                                        <SelectItem value="error">
                                            Error
                                        </SelectItem>
                                        <SelectItem value="success">
                                            Success
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="audience">Audience</Label>
                                <Select
                                    value={newAlert.audience}
                                    onValueChange={(value) =>
                                        setNewAlert({
                                            ...newAlert,
                                            audience: value,
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All Users
                                        </SelectItem>
                                        <SelectItem value="customers">
                                            Customers
                                        </SelectItem>
                                        <SelectItem value="vendors">
                                            Vendors
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="priority">Priority</Label>
                                <Select
                                    value={newAlert.priority}
                                    onValueChange={(value) =>
                                        setNewAlert({
                                            ...newAlert,
                                            priority: value,
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="high">
                                            High
                                        </SelectItem>
                                        <SelectItem value="medium">
                                            Medium
                                        </SelectItem>
                                        <SelectItem value="low">Low</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="expiryDate">Expiry Date</Label>
                            <Input
                                id="expiryDate"
                                type="datetime-local"
                                value={newAlert.expiryDate}
                                onChange={(e) =>
                                    setNewAlert({
                                        ...newAlert,
                                        expiryDate: e.target.value,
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
                            <Plus className="mr-2 h-4 w-4" />
                            Create Alert
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminCommunicationAlerts;
