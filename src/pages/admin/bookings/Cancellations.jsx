import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Search, Filter, X, Settings, History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Save, Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { apiAdmin } from "@/lib/api";

const AdminBookingCancellations = () => {
    
    // New state for configurable policy settings
    const [policySettings, setPolicySettings] = useState({
        flexible: {
            advance_non_refundable: true,
            full_payment_24h_deduction: 100
        },
        standard: {
            standard_72h_plus_deduction: 20,
            standard_48_72h_deduction: 50,
            standard_24_48h_deduction: 70,
            standard_under_24h_deduction: 100
        }
    });
    const [policyLoading, setPolicyLoading] = useState(false);
    const [policySaving, setPolicySaving] = useState(false);
    const [policyHistory, setPolicyHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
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


    // Fetch policy settings from API
    const fetchPolicySettings = async () => {
        try {
            setPolicyLoading(true);
            const [flexibleResponse, standardResponse] = await Promise.all([
                apiAdmin.get("/api/admin/cancellation-policy-settings/flexible"),
                apiAdmin.get("/api/admin/cancellation-policy-settings/standard")
            ]);

            if (flexibleResponse.success && standardResponse.success) {
                setPolicySettings({
                    flexible: {
                        advance_non_refundable: flexibleResponse.data.flexible_advance_non_refundable,
                        full_payment_24h_deduction: flexibleResponse.data.flexible_full_payment_24h_deduction
                    },
                    standard: {
                        standard_72h_plus_deduction: standardResponse.data.standard_72h_plus_deduction,
                        standard_48_72h_deduction: standardResponse.data.standard_48_72h_deduction,
                        standard_24_48h_deduction: standardResponse.data.standard_24_48h_deduction,
                        standard_under_24h_deduction: standardResponse.data.standard_under_24h_deduction
                    }
                });
            }
        } catch (error) {
            console.error("Error fetching policy settings:", error);
            toast.error("Failed to fetch policy settings");
        } finally {
            setPolicyLoading(false);
        }
    };

    // Fetch policy settings history
    const fetchPolicyHistory = async () => {
        try {
            setHistoryLoading(true);
            const response = await apiAdmin.get("/api/admin/cancellation-policy-settings/history/records");
            if (response.success) {
                setPolicyHistory(response.data);
            }
        } catch (error) {
            console.error("Error fetching policy history:", error);
            toast.error("Failed to fetch policy history");
        } finally {
            setHistoryLoading(false);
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

    // Load settings on component mount
    useEffect(() => {
        fetchPolicySettings();
        fetchPolicyHistory();
        fetchCancellationBookings(); // Fetch cancellation data when component mounts
    }, []);


    // Save policy settings
    const handleSavePolicySettings = async (policyType) => {
        try {
            setPolicySaving(true);
            const settings = policySettings[policyType];
            
            const response = await apiAdmin.put(`/api/admin/cancellation-policy-settings/${policyType}`, settings);
            
            if (response.success) {
                toast.success(`${policyType} policy settings saved successfully!`);
                // Refresh settings to get the latest data
                fetchPolicySettings();
                // Refresh history
                fetchPolicyHistory();
            } else {
                throw new Error(response.message || "Failed to save policy settings");
            }
        } catch (error) {
            console.error("Error saving policy settings:", error);
            toast.error(`Failed to save ${policyType} policy settings`);
        } finally {
            setPolicySaving(false);
        }
    };

    // Handle policy setting changes
    const handlePolicySettingChange = (policyType, field, value) => {
        setPolicySettings(prev => ({
            ...prev,
            [policyType]: {
                ...prev[policyType],
                [field]: value
            }
        }));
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
                <p className="text-gray-600 text-base">Manage cancellation policies and refund processing</p>
            </div>
            
            <Tabs defaultValue="policy-settings" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="policy-settings">Policy Settings</TabsTrigger>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                </TabsList>


                <TabsContent value="policy-settings" className="space-y-6">
                    {/* Flexible Policy Settings */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Settings className="h-5 w-5" />
                                Flexible Policy Settings
                            </CardTitle>
                            <p className="text-sm text-gray-600">
                                Configure refund rules for flexible cancellation policy
                            </p>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div className="flex items-center space-x-2">
                                        <Switch
                                            id="advance-non-refundable"
                                            checked={policySettings.flexible.advance_non_refundable}
                                            onCheckedChange={(checked) => 
                                                handlePolicySettingChange('flexible', 'advance_non_refundable', checked)
                                            }
                                        />
                                        <Label htmlFor="advance-non-refundable">
                                            Advance payment is non-refundable
                                        </Label>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="flexible-24h-deduction">
                                        24h Deduction Percentage (%)
                                    </Label>
                                    <Input
                                        id="flexible-24h-deduction"
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={policySettings.flexible.full_payment_24h_deduction}
                                        onChange={(e) => 
                                            handlePolicySettingChange('flexible', 'full_payment_24h_deduction', parseInt(e.target.value) || 0)
                                        }
                                    />
                                </div>
                            </div>
                            <Button 
                                onClick={() => handleSavePolicySettings('flexible')}
                                disabled={policySaving || policyLoading}
                                className="flex items-center gap-2"
                            >
                                {policySaving ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Save className="h-4 w-4" />
                                )}
                                {policySaving ? "Saving..." : "Save Flexible Policy"}
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Standard Policy Settings */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Settings className="h-5 w-5" />
                                Standard Policy Settings
                            </CardTitle>
                            <p className="text-sm text-gray-600">
                                Configure time-based deduction percentages for standard cancellation policy
                            </p>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="standard-72h-plus">72h+ Deduction (%)</Label>
                                    <Input
                                        id="standard-72h-plus"
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={policySettings.standard.standard_72h_plus_deduction}
                                        onChange={(e) => 
                                            handlePolicySettingChange('standard', 'standard_72h_plus_deduction', parseInt(e.target.value) || 0)
                                        }
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="standard-48-72h">48-72h Deduction (%)</Label>
                                    <Input
                                        id="standard-48-72h"
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={policySettings.standard.standard_48_72h_deduction}
                                        onChange={(e) => 
                                            handlePolicySettingChange('standard', 'standard_48_72h_deduction', parseInt(e.target.value) || 0)
                                        }
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="standard-24-48h">24-48h Deduction (%)</Label>
                                    <Input
                                        id="standard-24-48h"
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={policySettings.standard.standard_24_48h_deduction}
                                        onChange={(e) => 
                                            handlePolicySettingChange('standard', 'standard_24_48h_deduction', parseInt(e.target.value) || 0)
                                        }
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="standard-under-24h">Under 24h Deduction (%)</Label>
                                    <Input
                                        id="standard-under-24h"
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={policySettings.standard.standard_under_24h_deduction}
                                        onChange={(e) => 
                                            handlePolicySettingChange('standard', 'standard_under_24h_deduction', parseInt(e.target.value) || 0)
                                        }
                                    />
                                </div>
                            </div>
                            <Button 
                                onClick={() => handleSavePolicySettings('standard')}
                                disabled={policySaving || policyLoading}
                                className="flex items-center gap-2"
                            >
                                {policySaving ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Save className="h-4 w-4" />
                                )}
                                {policySaving ? "Saving..." : "Save Standard Policy"}
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Policy History */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <History className="h-5 w-5" />
                                Policy Settings History
                            </CardTitle>
                            <p className="text-sm text-gray-600">
                                View recent changes to policy settings
                            </p>
                        </CardHeader>
                        <CardContent>
                            {historyLoading ? (
                                <div className="flex items-center justify-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin mr-2" />
                                    <span>Loading policy history...</span>
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Policy Type</TableHead>
                                            <TableHead>Settings</TableHead>
                                            <TableHead>Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {policyHistory.length > 0 ? (
                                            policyHistory.slice(0, 10).map((record, index) => (
                                                <TableRow key={index}>
                                                    <TableCell>
                                                        {new Date(record.created_at).toLocaleDateString()}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline">
                                                            {record.policy_type}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-sm">
                                                        {record.policy_type === 'flexible' ? (
                                                            <>
                                                                Advance: {record.flexible_advance_non_refundable ? 'Non-refundable' : 'Refundable'}<br/>
                                                                24h Deduction: {record.flexible_full_payment_24h_deduction}%
                                                            </>
                                                        ) : (
                                                            <>
                                                                72h+: {record.standard_72h_plus_deduction}%<br/>
                                                                48-72h: {record.standard_48_72h_deduction}%<br/>
                                                                24-48h: {record.standard_24_48h_deduction}%<br/>
                                                                &lt;24h: {record.standard_under_24h_deduction}%
                                                            </>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge 
                                                            className={record.is_active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}
                                                        >
                                                            {record.is_active ? "Active" : "Inactive"}
                                                        </Badge>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                                                    No policy history found
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            )}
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
