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
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Wallet,
    CreditCard,
    Building2,
    Calendar,
    DollarSign,
    AlertCircle,
    CheckCircle,
    Clock,
    Loader2,
    Plus,
    Eye,
} from "lucide-react";
import { apiVendor } from "@/lib/api";

const Withdrawals = () => {
    const [withdrawals, setWithdrawals] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
    const [selectedWithdrawal, setSelectedWithdrawal] = useState(null);
    const [accountBalance, setAccountBalance] = useState(0);
    const [pendingAmount, setPendingAmount] = useState(0);

    // Form state for new withdrawal
    const [formData, setFormData] = useState({
        amount: "",
        payment_method: "bank_transfer",
        bank_name: "",
        account_number: "",
        ifsc_code: "",
        account_holder_name: "",
        upi_id: "",
        reason: "",
    });

    // Fetch withdrawals data
    const fetchWithdrawals = async () => {
        try {
            setIsLoading(true);
            setError(null);
            
            const response = await apiVendor.getWithdrawals();
            
            if (response.success) {
                setWithdrawals(response.data.withdrawals || []);
                setAccountBalance(response.data.account_balance || 0);
                setPendingAmount(response.data.pending_amount || 0);
            } else {
                throw new Error(response.message || "Failed to fetch withdrawals");
            }
        } catch (error) {
            console.error("Withdrawals fetch error:", error);
            setError(error.message);
            toast.error("Failed to load withdrawals");
        } finally {
            setIsLoading(false);
        }
    };

    // Create new withdrawal request
    const createWithdrawal = async () => {
        try {
            if (!formData.amount || parseFloat(formData.amount) <= 0) {
                toast.error("Please enter a valid amount");
                return;
            }

            if (parseFloat(formData.amount) > accountBalance) {
                toast.error("Amount cannot exceed available balance");
                return;
            }

            const response = await apiVendor.createWithdrawal(formData);
            
            if (response.success) {
                toast.success("Withdrawal request submitted successfully");
                setIsCreateDialogOpen(false);
                setFormData({
                    amount: "",
                    payment_method: "bank_transfer",
                    bank_name: "",
                    account_number: "",
                    ifsc_code: "",
                    account_holder_name: "",
                    upi_id: "",
                    reason: "",
                });
                fetchWithdrawals(); // Refresh data
            } else {
                throw new Error(response.message || "Failed to create withdrawal");
            }
        } catch (error) {
            console.error("Create withdrawal error:", error);
            toast.error("Failed to create withdrawal request");
        }
    };

    // Load data on component mount
    useEffect(() => {
        fetchWithdrawals();
    }, []);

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

    // Get status badge variant
    const getStatusBadgeVariant = (status) => {
        switch (status) {
            case "pending":
                return "secondary";
            case "approved":
                return "default";
            case "rejected":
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
            case "bank_transfer":
                return <Building2 className="h-4 w-4" />;
            case "upi":
                return <CreditCard className="h-4 w-4" />;
            default:
                return <Wallet className="h-4 w-4" />;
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
                    <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Error Loading Withdrawals</h3>
                    <p className="text-gray-500 mb-4">{error}</p>
                    <Button onClick={fetchWithdrawals}>Try Again</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">Withdrawals</h1>
                    <p className="text-gray-500">Manage your withdrawal requests</p>
                </div>
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            New Withdrawal
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Request Withdrawal</DialogTitle>
                            <DialogDescription>
                                Submit a new withdrawal request from your earnings
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="amount">Amount (₹)</Label>
                                <Input
                                    id="amount"
                                    type="number"
                                    placeholder="Enter amount"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                    max={accountBalance}
                                />
                                <p className="text-sm text-gray-500 mt-1">
                                    Available balance: {formatCurrency(accountBalance)}
                                </p>
                            </div>

                            <div>
                                <Label htmlFor="payment_method">Payment Method</Label>
                                <Select
                                    value={formData.payment_method}
                                    onValueChange={(value) => setFormData({ ...formData, payment_method: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                                        <SelectItem value="upi">UPI</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {formData.payment_method === "bank_transfer" && (
                                <>
                                    <div>
                                        <Label htmlFor="bank_name">Bank Name</Label>
                                        <Input
                                            id="bank_name"
                                            placeholder="Enter bank name"
                                            value={formData.bank_name}
                                            onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="account_number">Account Number</Label>
                                        <Input
                                            id="account_number"
                                            placeholder="Enter account number"
                                            value={formData.account_number}
                                            onChange={(e) => setFormData({ ...formData, account_number: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="ifsc_code">IFSC Code</Label>
                                        <Input
                                            id="ifsc_code"
                                            placeholder="Enter IFSC code"
                                            value={formData.ifsc_code}
                                            onChange={(e) => setFormData({ ...formData, ifsc_code: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="account_holder_name">Account Holder Name</Label>
                                        <Input
                                            id="account_holder_name"
                                            placeholder="Enter account holder name"
                                            value={formData.account_holder_name}
                                            onChange={(e) => setFormData({ ...formData, account_holder_name: e.target.value })}
                                        />
                                    </div>
                                </>
                            )}

                            {formData.payment_method === "upi" && (
                                <div>
                                    <Label htmlFor="upi_id">UPI ID</Label>
                                    <Input
                                        id="upi_id"
                                        placeholder="Enter UPI ID"
                                        value={formData.upi_id}
                                        onChange={(e) => setFormData({ ...formData, upi_id: e.target.value })}
                                    />
                                </div>
                            )}

                            <div>
                                <Label htmlFor="reason">Reason (Optional)</Label>
                                <Textarea
                                    id="reason"
                                    placeholder="Enter reason for withdrawal"
                                    value={formData.reason}
                                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button onClick={createWithdrawal}>
                                Submit Request
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Account Balance Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Available Balance</CardTitle>
                        <Wallet className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(accountBalance)}</div>
                        <p className="text-xs text-muted-foreground">
                            Ready for withdrawal
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(pendingAmount)}</div>
                        <p className="text-xs text-muted-foreground">
                            In processing
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Withdrawals</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(withdrawals.reduce((sum, w) => sum + parseFloat(w.amount), 0))}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            All time
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Withdrawals Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Withdrawal History</CardTitle>
                    <CardDescription>
                        Track all your withdrawal requests and their status
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {withdrawals.length === 0 ? (
                        <div className="text-center py-8">
                            <Wallet className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold mb-2">No Withdrawals Yet</h3>
                            <p className="text-gray-500 mb-4">
                                You haven't made any withdrawal requests yet.
                            </p>
                            <Button onClick={() => setIsCreateDialogOpen(true)}>
                                <Plus className="mr-2 h-4 w-4" />
                                Request Withdrawal
                            </Button>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Request ID</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Payment Method</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Requested Date</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {withdrawals.map((withdrawal) => (
                                    <TableRow key={withdrawal.id}>
                                        <TableCell className="font-medium">
                                            #{withdrawal.id}
                                        </TableCell>
                                        <TableCell className="font-semibold">
                                            {formatCurrency(withdrawal.amount)}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                {getPaymentMethodIcon(withdrawal.payment_method)}
                                                <span className="capitalize">
                                                    {withdrawal.payment_method.replace("_", " ")}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusBadgeVariant(withdrawal.status)}>
                                                {withdrawal.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-4 w-4 text-gray-500" />
                                                {formatDate(withdrawal.created_at)}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => {
                                                    setSelectedWithdrawal(withdrawal);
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

            {/* View Withdrawal Details Dialog */}
            <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Withdrawal Details</DialogTitle>
                        <DialogDescription>
                            View detailed information about this withdrawal request
                        </DialogDescription>
                    </DialogHeader>
                    {selectedWithdrawal && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-sm font-medium">Request ID</Label>
                                    <p className="text-sm text-gray-600">#{selectedWithdrawal.id}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Amount</Label>
                                    <p className="text-sm font-semibold">
                                        {formatCurrency(selectedWithdrawal.amount)}
                                    </p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Status</Label>
                                    <Badge variant={getStatusBadgeVariant(selectedWithdrawal.status)}>
                                        {selectedWithdrawal.status}
                                    </Badge>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Payment Method</Label>
                                    <p className="text-sm text-gray-600 capitalize">
                                        {selectedWithdrawal.payment_method.replace("_", " ")}
                                    </p>
                                </div>
                            </div>

                            {selectedWithdrawal.reason && (
                                <div>
                                    <Label className="text-sm font-medium">Reason</Label>
                                    <p className="text-sm text-gray-600">{selectedWithdrawal.reason}</p>
                                </div>
                            )}

                            {selectedWithdrawal.admin_notes && (
                                <div>
                                    <Label className="text-sm font-medium">Admin Notes</Label>
                                    <p className="text-sm text-gray-600">{selectedWithdrawal.admin_notes}</p>
                                </div>
                            )}

                            <div>
                                <Label className="text-sm font-medium">Requested Date</Label>
                                <p className="text-sm text-gray-600">
                                    {formatDate(selectedWithdrawal.created_at)}
                                </p>
                            </div>

                            {selectedWithdrawal.processed_at && (
                                <div>
                                    <Label className="text-sm font-medium">Processed Date</Label>
                                    <p className="text-sm text-gray-600">
                                        {formatDate(selectedWithdrawal.processed_at)}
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

export default Withdrawals;
