import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Search, Filter, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiAdmin } from "@/lib/api";

const AdminBookingCancellations = () => {
    const [refundSettings, setRefundSettings] = useState({
        sevenDays: 90,
        threeDays: 50,
        twentyFourHours: 10
    });
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [cancellationData, setCancellationData] = useState([]);
    const [cancellationLoading, setCancellationLoading] = useState(false);
    const [confirmDialog, setConfirmDialog] = useState({
        isOpen: false,
        cancellationId: null,
        newStatus: null,
        currentStatus: null
    });
    
    // Filter states
    const [filters, setFilters] = useState({
        customerName: '',
        trekName: '',
        amount: '',
        canId: '',
        status: 'all'
    });
    const [showFilters, setShowFilters] = useState(false);

    // Fetch refund settings from API
    const fetchRefundSettings = async () => {
        try {
            setLoading(true);
            const response = await apiAdmin.get("/api/admin/refund-settings");
            if (response.success) {
                setRefundSettings({
                    sevenDays: response.data.seven_days_percentage,
                    threeDays: response.data.three_days_percentage,
                    twentyFourHours: response.data.twenty_four_hours_percentage
                });
            }
        } catch (error) {
            console.error("Error fetching refund settings:", error);
            toast.error("Failed to fetch refund settings");
        } finally {
            setLoading(false);
        }
    };

    // Fetch cancellation bookings from API
    const fetchCancellationBookings = async () => {
        try {
            setCancellationLoading(true);
            
            // Build query parameters from filters
            const queryParams = new URLSearchParams();
            
            // Handle status filter
            if (filters.status && filters.status !== 'all') {
                queryParams.append('status', filters.status);
            }
            
            // Handle individual field filters
            if (filters.customerName) {
                queryParams.append('customerName', filters.customerName);
            }
            if (filters.trekName) {
                queryParams.append('trekName', filters.trekName);
            }
            if (filters.canId) {
                queryParams.append('canId', filters.canId);
            }
            
            // Handle amount filter
            if (filters.amount) {
                queryParams.append('amount', filters.amount);
            }
            
            const url = `/api/admin/cancellation-bookings${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
            console.log("API URL being called:", url);
            console.log("Query parameters:", queryParams.toString());
            const response = await apiAdmin.get(url);
            console.log("Cancellation API Response:", response);
            
            if (response.success) {
                setCancellationData(response.data);
            } else {
                console.error("Error fetching cancellations:", response.message);
                toast.error("Failed to fetch cancellation data");
            }
        } catch (error) {
            console.error("Error fetching cancellation bookings:", error);
            toast.error("Failed to fetch cancellation bookings");
        } finally {
            setCancellationLoading(false);
        }
    };

    // Handle status change with confirmation dialog
    const handleStatusChange = (cancellationId, newStatus, currentStatus) => {
        setConfirmDialog({
            isOpen: true,
            cancellationId: cancellationId,
            newStatus: newStatus,
            currentStatus: currentStatus
        });
    };

    // Update cancellation status after confirmation
    const updateCancellationStatus = async () => {
        try {
            const response = await apiAdmin.put(`/api/admin/cancellation-bookings/${confirmDialog.cancellationId}/status`, {
                status: confirmDialog.newStatus
            });
            
            if (response.success) {
                toast.success(`Status updated to ${confirmDialog.newStatus}`);
                // Refresh the data
                fetchCancellationBookings();
                // Close dialog
                setConfirmDialog({
                    isOpen: false,
                    cancellationId: null,
                    newStatus: null,
                    currentStatus: null
                });
            } else {
                toast.error("Failed to update status");
            }
        } catch (error) {
            console.error("Error updating status:", error);
            toast.error("Failed to update cancellation status");
        }
    };

    // Cancel status change
    const cancelStatusChange = () => {
        setConfirmDialog({
            isOpen: false,
            cancellationId: null,
            newStatus: null,
            currentStatus: null
        });
    };

    // Filter functions
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({
            ...prev,
            [key]: value
        }));
    };

    const clearFilters = () => {
        setFilters({
            customerName: '',
            trekName: '',
            amount: '',
            canId: '',
            status: 'all'
        });
    };

    const applyFilters = () => {
        fetchCancellationBookings();
    };

    // Apply filters when they change
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchCancellationBookings();
        }, 500); // Debounce for 500ms

        return () => clearTimeout(timeoutId);
    }, [filters]);

    // Load refund settings on component mount
    useEffect(() => {
        fetchRefundSettings();
        fetchCancellationBookings(); // Fetch cancellation data when component mounts
    }, []);

    const handleRefundChange = (field, value) => {
        const numValue = parseInt(value) || 0;
        if (numValue >= 0 && numValue <= 100) {
            setRefundSettings(prev => ({
                ...prev,
                [field]: numValue
            }));
        }
    };

    const handleSaveSettings = async () => {
        try {
            setSaving(true);
            console.log("Sending refund settings:", {
                seven_days_percentage: refundSettings.sevenDays,
                three_days_percentage: refundSettings.threeDays,
                twenty_four_hours_percentage: refundSettings.twentyFourHours
            });

            const response = await apiAdmin.put("/api/admin/refund-settings", {
                seven_days_percentage: refundSettings.sevenDays,
                three_days_percentage: refundSettings.threeDays,
                twenty_four_hours_percentage: refundSettings.twentyFourHours
            });

            console.log("API Response:", response);

            if (response.success) {
                console.log("Success! Showing toast...");
                toast.success("Refund chnages saved successfully!");
                console.log("Toast should be displayed now");
            } else {
                console.log("Response not successful:", response);
                throw new Error(response.message || "Failed to save settings");
            }
        } catch (error) {
            console.error("Error saving refund settings:", error);
            toast.error("Failed to save refund settings");
        } finally {
            setSaving(false);
        }
    };


    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            "confirmed": "bg-blue-100 text-blue-800",
            "processed": "bg-yellow-100 text-yellow-800", 
            "completed": "bg-green-100 text-green-800",
            "pending": "bg-red-100 text-red-800",
            // Legacy status values for backward compatibility
            "Refunded": "bg-green-100 text-green-800",
            "Processing": "bg-yellow-100 text-yellow-800",
            "Pending": "bg-red-100 text-red-800"
        };
        
        // Capitalize first letter for display
        const displayStatus = status.charAt(0).toUpperCase() + status.slice(1);
        
        return (
            <Badge className={statusConfig[status] || "bg-gray-100 text-gray-800"}>
                {displayStatus}
            </Badge>
        );
    };

    const getStatusTriggerStyle = (status) => {
        const statusConfig = {
            "confirmed": "bg-blue-500 hover:bg-blue-600 text-white border-blue-500",
            "processed": "bg-yellow-500 hover:bg-yellow-600 text-white border-yellow-500", 
            "completed": "bg-green-500 hover:bg-green-600 text-white border-green-500",
            "pending": "bg-red-500 hover:bg-red-600 text-white border-red-500"
        };
        
        return statusConfig[status] || "bg-gray-500 hover:bg-gray-600 text-white border-gray-500";
    };

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="space-y-2">
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold text-gray-900">Booking Cancellations</h1>
                </div>
                <p className="text-gray-600 text-base">Manage cancellation requests and refund processing</p>
            </div>
            
            <Tabs defaultValue="refund" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="refund">Refund</TabsTrigger>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                </TabsList>

                <TabsContent value="refund" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Refund Settings</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="sevenDays">7 Days Refund (%)</Label>
                                    <Input
                                        id="sevenDays"
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={refundSettings.sevenDays}
                                        onChange={(e) => handleRefundChange('sevenDays', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="threeDays">3 Days Refund (%)</Label>
                                    <Input
                                        id="threeDays"
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={refundSettings.threeDays}
                                        onChange={(e) => handleRefundChange('threeDays', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="twentyFourHours">24 Hours Refund (%)</Label>
                                    <Input
                                        id="twentyFourHours"
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={refundSettings.twentyFourHours}
                                        onChange={(e) => handleRefundChange('twentyFourHours', e.target.value)}
                                    />
                                </div>
                            </div>
                            <Button 
                                onClick={handleSaveSettings} 
                                disabled={saving || loading}
                                className="flex items-center gap-2"
                            >
                                {saving ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Save className="h-4 w-4" />
                                )}
                                {saving ? "Saving..." : "Save Settings"}
                            </Button>
                        </CardContent>
                    </Card>

                </TabsContent>

                <TabsContent value="overview" className="space-y-6">
                    {/* Filter Section */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="flex items-center gap-2">
                                    <Filter className="w-5 h-5" />
                                    Filters
                                </CardTitle>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setShowFilters(!showFilters)}
                                    >
                                        {showFilters ? <X className="w-4 h-4 mr-2" /> : <Filter className="w-4 h-4 mr-2" />}
                                        {showFilters ? 'Hide Filters' : 'Show Filters'}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={clearFilters}
                                    >
                                        Clear All
                                    </Button>
                                </div>
                            </div>
                        </CardHeader>
                        {showFilters && (
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="customerName">Customer Name</Label>
                                        <div className="relative">
                                            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                            <Input
                                                id="customerName"
                                                placeholder="Search customer..."
                                                value={filters.customerName}
                                                onChange={(e) => handleFilterChange('customerName', e.target.value)}
                                                className="pl-10"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="trekName">Trek Name</Label>
                                        <div className="relative">
                                            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                            <Input
                                                id="trekName"
                                                placeholder="Search trek..."
                                                value={filters.trekName}
                                                onChange={(e) => handleFilterChange('trekName', e.target.value)}
                                                className="pl-10"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="canId">CAN ID</Label>
                                        <Input
                                            id="canId"
                                            placeholder="123"
                                            value={filters.canId}
                                            onChange={(e) => handleFilterChange('canId', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="amount">Amount</Label>
                                        <Input
                                            id="amount"
                                            placeholder="₹5000"
                                            value={filters.amount}
                                            onChange={(e) => handleFilterChange('amount', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="status">Status</Label>
                                        <Select
                                            value={filters.status}
                                            onValueChange={(value) => handleFilterChange('status', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="All Status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Status</SelectItem>
                                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                                <SelectItem value="processed">Processed</SelectItem>
                                                <SelectItem value="completed">Completed</SelectItem>
                                                <SelectItem value="pending">Pending</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </CardContent>
                        )}
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Cancellation Payment Overview</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {cancellationLoading ? (
                                <div className="flex items-center justify-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin mr-2" />
                                    <span>Loading cancellation data...</span>
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>ID</TableHead>
                                            <TableHead>Booking ID</TableHead>
                                            <TableHead>Customer Name</TableHead>
                                            <TableHead>Trek Name</TableHead>
                                            <TableHead>Amount</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Date</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {cancellationData.length > 0 ? (
                                            cancellationData.map((item) => (
                                                <TableRow key={item.id}>
                                                    <TableCell className="font-medium">{item.id}</TableCell>
                                                    <TableCell>{item.booking_id}</TableCell>
                                                    <TableCell>{item.customer_name}</TableCell>
                                                    <TableCell>{item.trek_name}</TableCell>
                                                    <TableCell>{formatCurrency(item.refund_amount)}</TableCell>
                                                    <TableCell>
                                                        <Select 
                                                            value={item.status} 
                                                            onValueChange={(newStatus) => handleStatusChange(item.id, newStatus, item.status)}
                                                        >
                                                            <SelectTrigger className={`w-[120px] h-[32px] rounded-full ${getStatusTriggerStyle(item.status)} border-2 shadow-sm transition-all duration-200 hover:shadow-md flex items-center justify-center px-3`}>
                                                                <span className="font-medium text-sm">
                                                                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                                                                </span>
                                                            </SelectTrigger>
                                                            <SelectContent className="rounded-lg shadow-lg border-0">
                                                                <SelectItem value="confirmed">
                                                                    <div className="flex items-center gap-3 py-1">
                                                                        <div className="w-4 h-4 rounded-full bg-blue-500"></div>
                                                                        <span className="font-medium">Confirmed</span>
                                                                    </div>
                                                                </SelectItem>
                                                                <SelectItem value="processed">
                                                                    <div className="flex items-center gap-3 py-1">
                                                                        <div className="w-4 h-4 rounded-full bg-yellow-500"></div>
                                                                        <span className="font-medium">Processed</span>
                                                                    </div>
                                                                </SelectItem>
                                                                <SelectItem value="completed">
                                                                    <div className="flex items-center gap-3 py-1">
                                                                        <div className="w-4 h-4 rounded-full bg-green-500"></div>
                                                                        <span className="font-medium">Completed</span>
                                                                    </div>
                                                                </SelectItem>
                                                                <SelectItem value="pending">
                                                                    <div className="flex items-center gap-3 py-1">
                                                                        <div className="w-4 h-4 rounded-full bg-red-500"></div>
                                                                        <span className="font-medium">Pending</span>
                                                                    </div>
                                                                </SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </TableCell>
                                                    <TableCell>{new Date(item.created_date).toLocaleDateString()}</TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                                                    No cancellation data found
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Confirmation Dialog */}
            <Dialog open={confirmDialog.isOpen} onOpenChange={cancelStatusChange}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirm Status Change</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to change the status from 
                            <span className="font-semibold text-gray-700"> {confirmDialog.currentStatus} </span>
                            to 
                            <span className="font-semibold text-gray-700"> {confirmDialog.newStatus} </span>?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={cancelStatusChange}>
                            Cancel
                        </Button>
                        <Button onClick={updateCancellationStatus}>
                            Confirm Change
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminBookingCancellations;
