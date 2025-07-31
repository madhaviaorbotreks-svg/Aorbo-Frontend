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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    CreditCard,
    DollarSign,
    TrendingUp,
    TrendingDown,
    Calendar,
    AlertCircle,
    CheckCircle,
    Clock,
    Loader2,
    Eye,
    Download,
    Filter,
    Search,
    BarChart3,
    Wallet,
    Building2,
    User,
} from "lucide-react";
import { apiVendor } from "@/lib/api";

const Payments = () => {
    const [payments, setPayments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [filter, setFilter] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [dateRange, setDateRange] = useState("30");

    // Payment statistics
    const [stats, setStats] = useState({
        totalEarnings: 0,
        pendingAmount: 0,
        thisMonthEarnings: 0,
        lastMonthEarnings: 0,
        totalTransactions: 0,
        averageTransaction: 0,
    });

    // Fetch payments data
    const fetchPayments = async () => {
        try {
            setIsLoading(true);
            setError(null);
            
            const response = await apiVendor.getPayments({ 
                filter, 
                search: searchTerm,
                date_range: dateRange 
            });
            
            if (response.success) {
                setPayments(response.data.payments || []);
                setStats(response.data.stats || {
                    totalEarnings: 0,
                    pendingAmount: 0,
                    thisMonthEarnings: 0,
                    lastMonthEarnings: 0,
                    totalTransactions: 0,
                    averageTransaction: 0,
                });
            } else {
                throw new Error(response.message || "Failed to fetch payments");
            }
        } catch (error) {
            console.error("Payments fetch error:", error);
            setError(error.message);
            toast.error("Failed to load payments");
        } finally {
            setIsLoading(false);
        }
    };

    // Export payments data
    const exportPayments = async () => {
        try {
            const response = await apiVendor.exportPayments({ 
                filter, 
                date_range: dateRange 
            });
            
            if (response.success) {
                // Create and download CSV file
                const blob = new Blob([response.data.csv], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `payments_${new Date().toISOString().split('T')[0]}.csv`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
                
                toast.success("Payments exported successfully");
            } else {
                throw new Error(response.message || "Failed to export payments");
            }
        } catch (error) {
            console.error("Export error:", error);
            toast.error("Failed to export payments");
        }
    };

    // Load data on component mount
    useEffect(() => {
        fetchPayments();
    }, [filter, searchTerm, dateRange]);

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
        }).format(amount);
    };

    // Format date
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("en-IN", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    // Get payment status badge variant
    const getStatusBadgeVariant = (status) => {
        switch (status) {
            case "completed":
                return "default";
            case "pending":
                return "secondary";
            case "failed":
                return "destructive";
            case "processing":
                return "outline";
            default:
                return "secondary";
        }
    };

    // Get payment method icon
    const getPaymentMethodIcon = (method) => {
        switch (method) {
            case "razorpay":
                return <CreditCard className="h-4 w-4" />;
            case "bank_transfer":
                return <Building2 className="h-4 w-4" />;
            case "upi":
                return <CreditCard className="h-4 w-4" />;
            default:
                return <Wallet className="h-4 w-4" />;
        }
    };

    // Calculate growth percentage
    const calculateGrowth = (current, previous) => {
        if (previous === 0) return 0;
        return ((current - previous) / previous) * 100;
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
                    <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Error Loading Payments</h3>
                    <p className="text-gray-500 mb-4">{error}</p>
                    <Button onClick={fetchPayments}>Try Again</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">Payment Management</h1>
                    <p className="text-gray-500">Track your earnings and payment history</p>
                </div>
                <Button onClick={exportPayments}>
                    <Download className="mr-2 h-4 w-4" />
                    Export Data
                </Button>
            </div>

            {/* Payment Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(stats.totalEarnings)}</div>
                        <p className="text-xs text-muted-foreground">
                            All time earnings
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">This Month</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(stats.thisMonthEarnings)}</div>
                        <div className="flex items-center text-xs text-muted-foreground">
                            {calculateGrowth(stats.thisMonthEarnings, stats.lastMonthEarnings) > 0 ? (
                                <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                            ) : (
                                <TrendingDown className="h-3 w-3 text-red-500 mr-1" />
                            )}
                            {Math.abs(calculateGrowth(stats.thisMonthEarnings, stats.lastMonthEarnings)).toFixed(1)}% from last month
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">{formatCurrency(stats.pendingAmount)}</div>
                        <p className="text-xs text-muted-foreground">
                            Awaiting settlement
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalTransactions}</div>
                        <p className="text-xs text-muted-foreground">
                            Avg: {formatCurrency(stats.averageTransaction)}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters and Search */}
            <Card>
                <CardHeader>
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <Filter className="h-4 w-4" />
                                <Select value={filter} onValueChange={setFilter}>
                                    <SelectTrigger className="w-32">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="failed">Failed</SelectItem>
                                        <SelectItem value="processing">Processing</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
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
                        </div>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search payments..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 w-64"
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {payments.length === 0 ? (
                        <div className="text-center py-8">
                            <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold mb-2">No Payments Found</h3>
                            <p className="text-gray-500 mb-4">
                                {searchTerm ? "No payments match your search." : "You don't have any payment records yet."}
                            </p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Transaction ID</TableHead>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Payment Method</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {payments.map((payment) => (
                                    <TableRow key={payment.id}>
                                        <TableCell className="font-medium">
                                            #{payment.transaction_id}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <User className="h-4 w-4 text-gray-500" />
                                                <span>{payment.customer_name}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-semibold">
                                            {formatCurrency(payment.amount)}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                {getPaymentMethodIcon(payment.payment_method)}
                                                <span className="capitalize">
                                                    {payment.payment_method.replace("_", " ")}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusBadgeVariant(payment.status)}>
                                                {payment.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-4 w-4 text-gray-500" />
                                                {formatDate(payment.created_at)}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => {
                                                    setSelectedPayment(payment);
                                                    setIsViewDialogOpen(true);
                                                }}
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* View Payment Details Dialog */}
            <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Payment Details</DialogTitle>
                        <DialogDescription>
                            View detailed information about this payment
                        </DialogDescription>
                    </DialogHeader>
                    {selectedPayment && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-sm font-medium">Transaction ID</Label>
                                    <p className="text-sm text-gray-600">#{selectedPayment.transaction_id}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Amount</Label>
                                    <p className="text-sm font-semibold">
                                        {formatCurrency(selectedPayment.amount)}
                                    </p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Status</Label>
                                    <Badge variant={getStatusBadgeVariant(selectedPayment.status)}>
                                        {selectedPayment.status}
                                    </Badge>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Payment Method</Label>
                                    <p className="text-sm text-gray-600 capitalize">
                                        {selectedPayment.payment_method.replace("_", " ")}
                                    </p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Customer</Label>
                                    <p className="text-sm text-gray-600">{selectedPayment.customer_name}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Booking ID</Label>
                                    <p className="text-sm text-gray-600">#{selectedPayment.booking_id}</p>
                                </div>
                            </div>

                            {selectedPayment.payment_gateway_response && (
                                <div>
                                    <Label className="text-sm font-medium">Gateway Response</Label>
                                    <p className="text-sm text-gray-600">{selectedPayment.payment_gateway_response}</p>
                                </div>
                            )}

                            {selectedPayment.failure_reason && (
                                <div>
                                    <Label className="text-sm font-medium">Failure Reason</Label>
                                    <p className="text-sm text-red-600">{selectedPayment.failure_reason}</p>
                                </div>
                            )}

                            <div>
                                <Label className="text-sm font-medium">Payment Date</Label>
                                <p className="text-sm text-gray-600">
                                    {formatDate(selectedPayment.created_at)}
                                </p>
                            </div>

                            {selectedPayment.processed_at && (
                                <div>
                                    <Label className="text-sm font-medium">Processed Date</Label>
                                    <p className="text-sm text-gray-600">
                                        {formatDate(selectedPayment.processed_at)}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                    <DialogFooter>
                        <Button onClick={() => setIsViewDialogOpen(false)}>Close</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default Payments;
