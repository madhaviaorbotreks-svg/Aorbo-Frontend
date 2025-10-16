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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
    Wallet,
    Lock,
    RefreshCw,
    TrendingUp,
    TrendingDown,
    DollarSign,
    Calendar,
    CheckCircle2,
    Clock,
    XCircle,
    AlertCircle,
    ChevronDown,
    ChevronUp,
    Download,
    Search,
    ChevronLeft,
    ChevronRight,
    Eye,
    Loader2,
    Upload,
    MessageSquare,
} from "lucide-react";
import { apiVendor } from "@/lib/api";
import { cn } from "@/lib/utils";

const Wallets = () => {
    // State for wallet balance
    const [walletBalance, setWalletBalance] = useState(null);
    const [lockedBalanceDetails, setLockedBalanceDetails] = useState(null);
    const [withdrawals, setWithdrawals] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // State for withdrawal form
    const [withdrawalAmount, setWithdrawalAmount] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [withdrawalError, setWithdrawalError] = useState(null);
    const [withdrawalSuccess, setWithdrawalSuccess] = useState(null);

    // State for transaction filters
    const [searchTerm, setSearchTerm] = useState("");
    const [filterType, setFilterType] = useState("all");
    const [filterStatus, setFilterStatus] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // State for TBR breakdown
    const [expandedTbr, setExpandedTbr] = useState(null);

    // State for analytics
    const [timeRange, setTimeRange] = useState("7days");
    const [analyticsData, setAnalyticsData] = useState(null);
    const [analyticsLoading, setAnalyticsLoading] = useState(false);
    const [analyticsError, setAnalyticsError] = useState(null);

    // State for disputes
    const [disputesData, setDisputesData] = useState(null);
    const [disputesLoading, setDisputesLoading] = useState(false);
    const [disputesError, setDisputesError] = useState(null);

    // State for TBR breakdown
    const [tbrBreakdownData, setTbrBreakdownData] = useState(null);
    const [tbrBreakdownLoading, setTbrBreakdownLoading] = useState(false);
    const [tbrBreakdownError, setTbrBreakdownError] = useState(null);
    const [tbrCurrentPage, setTbrCurrentPage] = useState(1);

    // State for withdrawal history
    const [withdrawalHistoryData, setWithdrawalHistoryData] = useState(null);
    const [withdrawalHistoryLoading, setWithdrawalHistoryLoading] = useState(false);
    const [withdrawalHistoryError, setWithdrawalHistoryError] = useState(null);
    const [withdrawalHistoryCurrentPage, setWithdrawalHistoryCurrentPage] = useState(1);

    // Mock data for demonstration (replace with actual API calls)
    const mockWalletBalance = {
        availableBalance: 61199.10,
        lockedBalance: 0.00,
        pendingRefunds: 9000.00,
        totalEarnings: 67999.00,
    };

    const mockWithdrawals = [
        {
            id: "WD-2025-001",
            amount: 25000,
            status: "Completed",
            createdAt: "2025-03-07T10:00:00Z",
            tbrBreakdown: [
                {
                    tbrId: "TBR-2025-H01",
                    trekName: "Himalayan Trek",
                    grossAmount: 15000,
                    refundsDeducted: 1000,
                    commissionsDeducted: 1500,
                    netAmount: 13500,
                    totalBookings: 5,
                    totalCancellations: 1,
                    bookings: [
                        { bookingId: "BK-001", amount: 3000, netAmount: 2700, paymentType: "Full Pay" },
                        { bookingId: "BK-002", amount: 4000, netAmount: 3600, paymentType: "Standard" },
                    ]
                },
                {
                    tbrId: "TBR-2025-V01",
                    trekName: "Valley Adventure",
                    grossAmount: 1000,
                    refundsDeducted: 100,
                    commissionsDeducted: 90,
                    netAmount: 899.1,
                    totalBookings: 2,
                    totalCancellations: 0,
                    bookings: [
                        { bookingId: "BK-003", amount: 1000, netAmount: 899.1, paymentType: "Full Pay" },
                    ]
                }
            ],
            failureReason: null,
        }
    ];

    const mockTransactions = [
        {
            id: "TXN-001",
            bookingId: "BK-2025-005",
            tbrId: "TBR-2025-V02",
            amount: 1400,
            isCredit: false,
            type: "Commission",
            status: "Success",
            description: "10% commission on full payment",
            createdAt: "2025-02-05T10:16:00Z",
        },
        {
            id: "TXN-002",
            bookingId: "BK-2025-005",
            tbrId: "TBR-2025-V02",
            amount: 14000,
            isCredit: true,
            type: "BookingPayment",
            status: "Success",
            description: "Full payment received for Valley Adventure II",
            createdAt: "2025-02-05T10:15:00Z",
        },
        {
            id: "TXN-003",
            bookingId: "BK-2025-004",
            tbrId: "TBR-2025-H01",
            amount: 2500,
            isCredit: true,
            type: "PartialPayment",
            status: "Success",
            description: "Partial payment received for Himalayan Trek",
            createdAt: "2025-02-04T14:30:00Z",
        },
        {
            id: "TXN-004",
            bookingId: "BK-2025-003",
            tbrId: "TBR-2025-H01",
            amount: 1200,
            isCredit: false,
            type: "Refund",
            status: "Processing",
            description: "Customer cancellation - 50% refund slab",
            createdAt: "2025-02-03T09:20:00Z",
        }
    ];

    // Function to fetch wallet transactions
    const fetchWalletTransactions = async (page = 1, limit = 20, search = "", type = "all", status = "all") => {
        try {
            const params = {
                page,
                limit,
                search,
                type,
                status
            };
            
            const response = await apiVendor.getWalletTransactions(params);
            
            if (!response.success) {
                throw new Error(response.message || "Failed to fetch wallet transactions");
            }
            
            console.log("API Response:", response);
            console.log("First transaction:", response.data[0]);
            console.log("All transaction fields:", Object.keys(response.data[0] || {}));
            
            // Transform API response to match frontend format and filter out commission transactions
            const transformedTransactions = response.data
                .filter(transaction => transaction.type !== 'Commission') // Remove commission transactions
                .map(transaction => ({
                    id: transaction.id,
                    bookingId: transaction.booking_id,
                    tbrId: transaction.tbr_id,
                    amount: Math.abs(parseFloat(transaction.amount)),
                    isCredit: parseFloat(transaction.amount) > 0,
                    type: transaction.type,
                    status: transaction.status,
                    description: transaction.description,
                    createdAt: transaction.booking_date || transaction.created_at,
                    updatedAt: transaction.updated_at,
                    bookingDate: transaction.booking_date,
                    trekName: transaction.trek_name,
                    trekId: transaction.trek_id,
                    paymentStatus: transaction.payment_status
                }));
            
            setTransactions(transformedTransactions);
            
        } catch (error) {
            console.error("Wallet transactions fetch error:", error);
            toast.error("Failed to load wallet transactions");
        }
    };

    // Function to fetch all withdrawal history for calculation (no pagination)
    const fetchAllWithdrawalsForCalculation = async () => {
        try {
            const response = await apiVendor.getWithdrawalHistoryNew(1, 1000); // Fetch large number to get all records
            
            if (!response.success) {
                throw new Error(response.message || "Failed to fetch withdrawal history");
            }
            
            return response.data.withdrawals || [];
            
        } catch (error) {
            console.error("Error fetching all withdrawals for calculation:", error);
            return [];
        }
    };

    // Function to fetch withdrawal history (with pagination for display)
    const fetchWithdrawalHistory = async (page = 1) => {
        try {
            setWithdrawalHistoryLoading(true);
            setWithdrawalHistoryError(null);
            
            const response = await apiVendor.getWithdrawalHistoryNew(page, 10);
            
            if (!response.success) {
                throw new Error(response.message || "Failed to fetch withdrawal history");
            }
            
            setWithdrawalHistoryData({
                withdrawals: response.data.withdrawals,
                pagination: response.pagination
            });
            setWithdrawalHistoryCurrentPage(page);
            
        } catch (error) {
            console.error("Withdrawal history fetch error:", error);
            setWithdrawalHistoryError(error.message);
            toast.error("Failed to load withdrawal history");
        } finally {
            setWithdrawalHistoryLoading(false);
        }
    };

    // Function to fetch TBR breakdown data
    const fetchTbrBreakdownData = async (page = 1) => {
        try {
            setTbrBreakdownLoading(true);
            setTbrBreakdownError(null);
            
            const response = await apiVendor.getTbrBreakdownDetailed(page, 10);
            
            if (!response.success) {
                throw new Error(response.message || "Failed to fetch TBR breakdown data");
            }
            
            console.log("TBR Breakdown API Response:", response.data);
            setTbrBreakdownData(response.data);
            setTbrCurrentPage(page);
            
        } catch (error) {
            console.error("TBR breakdown fetch error:", error);
            setTbrBreakdownError(error.message);
            toast.error("Failed to load TBR breakdown data");
        } finally {
            setTbrBreakdownLoading(false);
        }
    };

    // Function to fetch disputes data
    const fetchDisputesData = async () => {
        try {
            setDisputesLoading(true);
            setDisputesError(null);
            
            const response = await apiVendor.getDisputesData();
            
            if (!response.success) {
                throw new Error(response.message || "Failed to fetch disputes data");
            }
            
            console.log("Disputes API Response:", response.data);
            setDisputesData(response.data);
            
        } catch (error) {
            console.error("Disputes fetch error:", error);
            setDisputesError(error.message);
            toast.error("Failed to load disputes data");
        } finally {
            setDisputesLoading(false);
        }
    };

    // Function to fetch analytics data
    const fetchAnalyticsData = async (timeRangeValue) => {
        try {
            setAnalyticsLoading(true);
            setAnalyticsError(null);
            
            // Fetch both analytics data and total earnings data in parallel
            const [analyticsResponse, totalEarningsResponse] = await Promise.all([
                // Analytics data (refunds and cancellations)
                (async () => {
                    let response;
                    switch (timeRangeValue) {
                        case "7days":
                            response = await apiVendor.getAnalytics7Days();
                            break;
                        case "30days":
                            response = await apiVendor.getAnalytics30Days();
                            break;
                        case "yearly":
                            response = await apiVendor.getAnalyticsYearly();
                            break;
                        default:
                            response = await apiVendor.getAnalytics7Days();
                    }
                    return response;
                })(),
                // Total earnings data
                (async () => {
                    let response;
                    switch (timeRangeValue) {
                        case "7days":
                            response = await apiVendor.getTotalEarnings7Days();
                            break;
                        case "30days":
                            response = await apiVendor.getTotalEarnings30Days();
                            break;
                        case "yearly":
                            response = await apiVendor.getTotalEarningsYearly();
                            break;
                        default:
                            response = await apiVendor.getTotalEarnings7Days();
                    }
                    return response;
                })()
            ]);
            
            if (!analyticsResponse.success) {
                throw new Error(analyticsResponse.message || "Failed to fetch analytics data");
            }
            
            if (!totalEarningsResponse.success) {
                throw new Error(totalEarningsResponse.message || "Failed to fetch total earnings data");
            }
            
            console.log("Analytics API Response:", analyticsResponse.data);
            console.log("Total Earnings API Response:", totalEarningsResponse.data);
            
            // Combine both responses
            const combinedData = {
                ...analyticsResponse.data,
                totalEarnings: totalEarningsResponse.data.totalEarnings
            };
            
            setAnalyticsData(combinedData);
            
        } catch (error) {
            console.error("Analytics fetch error:", error);
            setAnalyticsError(error.message);
            toast.error("Failed to load analytics data");
        } finally {
            setAnalyticsLoading(false);
        }
    };

    // Mock disputes data
    const mockDisputes = [
        {
            id: "dispute-001",
            bookingId: "BK-2025-004",
            amount: 5000,
            reason: "Customer claims service was not as described. Requesting full refund due to poor accommodation quality.",
            status: "UnderReview",
            slaDeadline: new Date(Date.now() + 25 * 60 * 60 * 1000), // 25 hours from now
            resolution: null,
            resolvedAt: null,
        },
        {
            id: "dispute-002",
            bookingId: "BK-2025-005",
            amount: 3500,
            reason: "Weather cancellation covered by terms",
            status: "Resolved",
            slaDeadline: new Date(Date.now() - 24 * 60 * 60 * 1000), // 24 hours ago
            resolution: "Resolved in vendor favor - weather cancellation covered by terms",
            resolvedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        },
    ];

    // Load data on component mount
    useEffect(() => {
        const loadInitialData = async () => {
            // Fetch wallet data (which now fetches withdrawal data internally)
            await fetchWalletData();
            // Fetch other data
            fetchAnalyticsData(timeRange);
            fetchTbrBreakdownData();
            fetchWithdrawalHistory(); // For display (paginated)
            fetchWalletTransactions(); // Fetch real transaction data
            fetchDisputesData(); // Fetch disputes data
        };
        
        loadInitialData();
    }, []);

    // Fetch analytics when timeRange changes
    useEffect(() => {
        if (timeRange) {
            fetchAnalyticsData(timeRange);
        }
    }, [timeRange]);

    // Fetch transactions when filters change
    useEffect(() => {
        fetchWalletTransactions(currentPage, itemsPerPage, searchTerm, filterType, filterStatus);
    }, [searchTerm, filterType, filterStatus, currentPage]);

    const fetchWalletData = async () => {
        try {
            setIsLoading(true);
            setError(null);
            
            // Fetch balances from APIs
            const [lockedBalanceResponse, availableBalanceResponse, totalEarningsResponse, pendingRefundsResponse] = await Promise.all([
                apiVendor.getLockedBalanceDetails(),
                apiVendor.getAvailableBalanceDetails(),
                apiVendor.getTotalEarningsDetails(),
                apiVendor.getPendingRefundsDetails(),
            ]);
            
            console.log("API Responses:", {
                lockedBalance: lockedBalanceResponse,
                availableBalance: availableBalanceResponse,
                totalEarnings: totalEarningsResponse,
                pendingRefunds: pendingRefundsResponse
            });
            
            if (!lockedBalanceResponse.success) throw new Error("Failed to fetch locked balance details");
            if (!availableBalanceResponse.success) throw new Error("Failed to fetch available balance details");
            if (!totalEarningsResponse.success) throw new Error("Failed to fetch total earnings details");
            if (!pendingRefundsResponse.success) throw new Error("Failed to fetch pending refunds details");

            setLockedBalanceDetails(lockedBalanceResponse.data);

            // Fetch all withdrawals for calculation (not just paginated data)
            const allWithdrawals = await fetchAllWithdrawalsForCalculation();

            // Calculate completed withdrawals total from all withdrawal history
            let completedWithdrawalsTotal = 0;
            if (allWithdrawals && allWithdrawals.length > 0) {
                completedWithdrawalsTotal = allWithdrawals
                    .filter(withdrawal => withdrawal.status === 'completed')
                    .reduce((total, withdrawal) => total + parseFloat(withdrawal.amount || 0), 0);
            }

            // Calculate adjusted available balance: totalAvailableAmount - completed withdrawals
            const originalAvailableAmount = parseFloat(availableBalanceResponse.data.totalAvailableAmount || 0);
            const adjustedAvailableBalance = Math.max(0, originalAvailableAmount - completedWithdrawalsTotal); // Ensure it's never negative

            console.log("Available Balance Calculation:", {
                originalAvailableAmount,
                completedWithdrawalsTotal,
                adjustedAvailableBalance,
                allWithdrawalsCount: allWithdrawals.length,
                completedWithdrawalsCount: allWithdrawals.filter(w => w.status === 'completed').length,
                completedWithdrawalsDetails: allWithdrawals.filter(w => w.status === 'completed').map(w => ({
                    id: w.id,
                    amount: w.amount,
                    status: w.status
                }))
            });

            // Update wallet balance with real locked, available, total earnings & pending refunds amounts
            const updatedWalletBalance = {
                ...mockWalletBalance,
                lockedBalance: lockedBalanceResponse.data.totalLockedAmount,
                availableBalance: adjustedAvailableBalance, // Adjusted balance minus completed withdrawals
                totalEarnings: totalEarningsResponse.data.totalEarningsAmount,
                pendingRefunds: pendingRefundsResponse.data.totalPendingRefunds,
            };
            
            console.log("Updated Wallet Balance:", updatedWalletBalance);
            console.log("Pending Refunds Data:", pendingRefundsResponse.data);
            
            setWalletBalance(updatedWalletBalance);
            
            // Keep mock data for other sections for now
            setWithdrawals(mockWithdrawals);
            
        } catch (error) {
            console.error("Wallet data fetch error:", error);
            setError(error.message);
            toast.error("Failed to load wallet data");
            
            // Fallback to mock data on error
            setWalletBalance(mockWalletBalance);
            setWithdrawals(mockWithdrawals);
            setTransactions(mockTransactions);
        } finally {
            setIsLoading(false);
        }
    };

    const calculateNextWithdrawalDate = () => {
        if (withdrawals.length === 0) {
            return new Date(); // Can withdraw immediately
        }

        const lastWithdrawal = withdrawals[0];
        const lastDate = new Date(lastWithdrawal.createdAt);

        // Get the end of the week when last withdrawal was made
        const lastWeekEnd = new Date(lastDate);
        lastWeekEnd.setDate(lastDate.getDate() + (6 - lastDate.getDay())); // Saturday
        lastWeekEnd.setHours(23, 59, 59, 999);

        // Next withdrawal available from next Sunday
        const nextAvailableDate = new Date(lastWeekEnd);
        nextAvailableDate.setDate(lastWeekEnd.getDate() + 1);
        nextAvailableDate.setHours(0, 0, 0, 0);

        return nextAvailableDate;
    };

    const nextWithdrawalDate = calculateNextWithdrawalDate();
    const canWithdrawNow = new Date() >= nextWithdrawalDate;

    const handleWithdraw = async () => {
        if (!walletBalance) return;

        setWithdrawalError(null);
        setWithdrawalSuccess(null);

        const amount = Number.parseFloat(withdrawalAmount);

        // Validation
        if (isNaN(amount) || amount <= 0) {
            setWithdrawalError("Please enter a valid amount");
            return;
        }

        if (walletBalance && amount > walletBalance.availableBalance) {
            setWithdrawalError(`Insufficient balance. Available: ₹${walletBalance.availableBalance.toLocaleString("en-IN")}`);
            return;
        }

        if (!canWithdrawNow) {
            setWithdrawalError(
                `You can only withdraw once per week. Next withdrawal available on ${nextWithdrawalDate.toLocaleDateString("en-IN")}`
            );
            return;
        }

        setSubmitting(true);

        try {
            // Call the real withdrawal API
            const response = await apiVendor.createWithdrawalRequest({ amount: amount });
            
            if (response.success) {
                // Show success message
                const successMessage = `Withdrawal request for ₹${amount.toLocaleString("en-IN")} submitted successfully!`;
                
                setWithdrawalSuccess(successMessage);
                toast.success(successMessage);
                
                // Clear form immediately
                setWithdrawalAmount("");
                
                // Refresh all data to show updated information
                await fetchWalletData(); // This will recalculate available balance
                await fetchWithdrawalHistory(); // For display (paginated)
                await fetchAnalyticsData();
                
                // Clear success message after 5 seconds
                setTimeout(() => {
                    setWithdrawalSuccess(null);
                }, 5000);
                
            } else {
                const errorMessage = response.message || "Failed to create withdrawal request";
                
                setWithdrawalError(errorMessage);
                toast.error(errorMessage);
                
                // Clear error message after 5 seconds
                setTimeout(() => {
                    setWithdrawalError(null);
                }, 5000);
            }
            
        } catch (err) {
            console.error("Withdrawal error:", err);
            const errorMessage = err.message || "An unexpected error occurred";
            setWithdrawalError(errorMessage);
            toast.error(errorMessage);
            
            // Clear error message after 5 seconds
            setTimeout(() => {
                setWithdrawalError(null);
            }, 5000);
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case "completed":
            case "Completed":
            case "Success":
                return <CheckCircle2 className="h-4 w-4 text-green-600" />;
            case "pending":
            case "Pending":
            case "Processing":
                return <Clock className="h-4 w-4 text-yellow-600" />;
            case "rejected":
            case "Rejected":
            case "Failed":
            case "Cancelled":
                return <XCircle className="h-4 w-4 text-red-600" />;
            default:
                return null;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "completed":
            case "Completed":
            case "Success":
                return "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300";
            case "pending":
            case "Pending":
            case "Processing":
                return "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300";
            case "rejected":
            case "Rejected":
            case "Failed":
            case "Cancelled":
                return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300";
            default:
                return "bg-gray-100 text-gray-800 dark:bg-gray-950 dark:text-gray-300";
        }
    };

    const exportToCSV = () => {
        const headers = ["Date", "Booking ID", "TBR ID", "Amount", "Type", "Status", "Description"];
        const rows = transactions.map((t) => [
            new Date(t.createdAt).toLocaleString(),
            t.bookingId || "-",
            t.tbrId || "-",
            t.amount,
            t.type,
            t.status,
            t.description,
        ]);

        const csvContent = [headers, ...rows].map((row) => row.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `transactions-${new Date().toISOString().split("T")[0]}.csv`;
        a.click();
    };

    // Disputes helper functions
    const getDisputeStatusIcon = (status) => {
        switch (status) {
            case "Resolved":
            case "Closed":
                return <CheckCircle2 className="h-4 w-4 text-green-600" />;
            case "Open":
            case "UnderReview":
                return <Clock className="h-4 w-4 text-yellow-600" />;
            case "Escalated":
                return <AlertCircle className="h-4 w-4 text-red-600" />;
            default:
                return null;
        }
    };

    const getDisputeStatusColor = (status) => {
        switch (status) {
            case "Resolved":
            case "Closed":
                return "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300";
            case "Open":
            case "UnderReview":
                return "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300";
            case "Escalated":
                return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300";
            default:
                return "bg-gray-100 text-gray-800 dark:bg-gray-950 dark:text-gray-300";
        }
    };

    const getSLAProgress = (slaDeadline) => {
        const now = new Date();
        const deadline = new Date(slaDeadline);
        const total = 72 * 60 * 60 * 1000; // 72 hours in milliseconds
        const remaining = deadline.getTime() - now.getTime();
        const progress = Math.max(0, Math.min(100, ((total - remaining) / total) * 100));

        return {
            progress,
            hoursRemaining: Math.max(0, Math.floor(remaining / (1000 * 60 * 60))),
            isOverdue: remaining < 0,
        };
    };

    // Filter transactions
    const filteredTransactions = transactions.filter(transaction => {
        const matchesSearch = !searchTerm || 
            transaction.bookingId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            transaction.tbrId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            transaction.description?.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesType = filterType === "all" || transaction.type === filterType;
        const matchesStatus = filterStatus === "all" || transaction.status === filterStatus;
        
        return matchesSearch && matchesType && matchesStatus;
    });

    const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
    const paginatedTransactions = filteredTransactions.slice(
        (currentPage - 1) * itemsPerPage, 
        currentPage * itemsPerPage
    );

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
                    <h3 className="text-lg font-semibold mb-2">Error Loading Wallet Data</h3>
                    <p className="text-gray-500 mb-4">{error}</p>
                    <Button onClick={fetchWalletData}>Try Again</Button>
                </div>
            </div>
        );
    }

    if (!walletBalance) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    const balanceData = [
        {
            title: "Available Balance",
            amount: walletBalance.availableBalance,
            icon: Wallet,
            color: "text-green-600",
            bgColor: "bg-green-50 dark:bg-green-950/20",
            description: "Funds ready for withdrawal (treks completed + 3 days, no disputes)",
        },
        {
            title: "Locked Balance",
            amount: walletBalance.lockedBalance,
            icon: Lock,
            color: "text-yellow-600",
            bgColor: "bg-yellow-50 dark:bg-yellow-950/20",
            description: "Funds locked due to disputes or within Trek Departure + 3 days",
        },
        {
            title: "Pending Refunds",
            amount: walletBalance.pendingRefunds,
            icon: RefreshCw,
            color: "text-orange-600",
            bgColor: "bg-orange-50 dark:bg-orange-950/20",
            description: "Funds reserved for customer refunds (Standard/Full Pay only)",
        },
        {
            title: "Total Earnings",
            amount: walletBalance.totalEarnings,
            icon: TrendingUp,
            color: "text-blue-600",
            bgColor: "bg-blue-50 dark:bg-blue-950/20",
            description: "Available + Locked balances",
        },
    ];

    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold">Wallet & Withdrawals</h1>
                <p className="text-gray-500">Manage your earnings and transactions</p>
            </div>

            {/* Wallet Overview */}
            <section className="space-y-4">
                <div>
                    <h2 className="text-xl font-semibold text-foreground">Wallet Overview</h2>
                    <p className="text-sm text-muted-foreground">Your financial snapshot at a glance</p>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {balanceData.map((item, index) => {
                        const Icon = item.icon;
                        return (
                            <Card
                                key={index}
                                className="group relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                            >
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">{item.title}</CardTitle>
                                    <div className={cn("rounded-lg p-2", item.bgColor)}>
                                        <Icon className={cn("h-4 w-4", item.color)} />
                                    </div>
                                </CardHeader>
                                <CardContent className="pb-12">
                                    <div className="text-2xl font-bold text-foreground">
                                        ₹{item.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                    </div>
                                </CardContent>

                                {/* Hover tooltip */}
                                <div className="absolute inset-x-0 bottom-0 translate-y-full bg-card/95 backdrop-blur p-3 text-xs text-foreground transition-transform duration-300 group-hover:translate-y-0 border-t border-border">
                                    {item.description}
                                </div>
                            </Card>
                        );
                    })}
                </div>
            </section>

            {/* Analytics & Insights Section */}
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold text-foreground">Analytics & Insights</h2>
                        <p className="text-sm text-muted-foreground">Track your financial performance</p>
                    </div>

                    <Select value={timeRange} onValueChange={setTimeRange} disabled={analyticsLoading}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="7days">Last 7 Days</SelectItem>
                            <SelectItem value="30days">Last 30 Days</SelectItem>
                            <SelectItem value="yearly">Yearly</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {analyticsError ? (
                    <div className="flex items-center justify-center py-8">
                        <div className="text-center">
                            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold mb-2">Error Loading Analytics</h3>
                            <p className="text-gray-500 mb-4">{analyticsError}</p>
                            <Button onClick={() => fetchAnalyticsData(timeRange)}>Try Again</Button>
                        </div>
                    </div>
                ) : analyticsLoading ? (
                    <div className="grid gap-4 md:grid-cols-3">
                        {[1, 2, 3].map((i) => (
                            <Card key={i} className="overflow-hidden">
                                <CardHeader className="pb-2">
                                    <CardDescription className="flex items-center gap-2">
                                        <div className="h-4 w-4 bg-gray-200 rounded animate-pulse" />
                                        <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
                                        <div className="flex items-center gap-1">
                                            <div className="h-4 w-4 bg-gray-200 rounded animate-pulse" />
                                            <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
                                            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : analyticsData ? (
                <div className="grid gap-4 md:grid-cols-3">
                    {/* Earnings Card */}
                    <Card className="overflow-hidden">
                        <CardHeader className="pb-2">
                            <CardDescription className="flex items-center gap-2">
                                <DollarSign className="h-4 w-4" />
                                Total Earnings
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div className="text-3xl font-bold text-foreground">
                                        ₹{typeof analyticsData.totalEarnings === 'object' && analyticsData.totalEarnings?.amount !== undefined
                                            ? analyticsData.totalEarnings.amount.toLocaleString("en-IN") 
                                            : (typeof analyticsData.totalEarnings === 'number' ? analyticsData.totalEarnings.toLocaleString("en-IN") : "0")}
                                </div>
                                <div className="flex items-center gap-1 text-sm">
                                        {analyticsData.earningsChange && analyticsData.earningsChange > 0 ? (
                                        <>
                                            <TrendingUp className="h-4 w-4 text-green-600" />
                                            <span className="text-green-600 font-medium">
                                                    +{analyticsData.earningsChange}%
                                            </span>
                                        </>
                                        ) : analyticsData.earningsChange && analyticsData.earningsChange < 0 ? (
                                        <>
                                            <TrendingDown className="h-4 w-4 text-red-600" />
                                            <span className="text-red-600 font-medium">
                                                    {analyticsData.earningsChange}%
                                            </span>
                                        </>
                                        ) : null}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Refunds Card */}
                    <Card className="overflow-hidden">
                        <CardHeader className="pb-2">
                            <CardDescription className="flex items-center gap-2">
                                <RefreshCw className="h-4 w-4" />
                                Total Refunds
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div className="text-3xl font-bold text-foreground">
                                        ₹{typeof analyticsData.totalRefunds === 'object' && analyticsData.totalRefunds?.amount !== undefined
                                            ? analyticsData.totalRefunds.amount.toLocaleString("en-IN") 
                                            : (typeof analyticsData.totalRefunds === 'number' ? analyticsData.totalRefunds.toLocaleString("en-IN") : "0")}
                                </div>
                                <div className="flex items-center gap-1 text-sm">
                                        {analyticsData.refundsChange && analyticsData.refundsChange > 0 ? (
                                        <>
                                            <TrendingUp className="h-4 w-4 text-red-600" />
                                            <span className="text-red-600 font-medium">
                                                    +{analyticsData.refundsChange}%
                                            </span>
                                        </>
                                        ) : analyticsData.refundsChange && analyticsData.refundsChange < 0 ? (
                                        <>
                                            <TrendingDown className="h-4 w-4 text-green-600" />
                                            <span className="text-green-600 font-medium">
                                                    {analyticsData.refundsChange}%
                                            </span>
                                        </>
                                        ) : null}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Cancellations Card */}
                    <Card className="overflow-hidden">
                        <CardHeader className="pb-2">
                            <CardDescription className="flex items-center gap-2">
                                <XCircle className="h-4 w-4" />
                                Cancellations
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div className="text-3xl font-bold text-foreground">
                                        {typeof analyticsData.totalCancellations === 'object' && analyticsData.totalCancellations?.count 
                                            ? analyticsData.totalCancellations.count 
                                            : (typeof analyticsData.cancellations === 'object' && analyticsData.cancellations?.count)
                                            ? analyticsData.cancellations.count
                                            : (typeof analyticsData.totalCancellations === 'number' ? analyticsData.totalCancellations : 
                                               typeof analyticsData.cancellations === 'number' ? analyticsData.cancellations : "0")}
                                </div>
                                <div className="flex items-center gap-1 text-sm">
                                        {analyticsData.cancellationsChange && analyticsData.cancellationsChange > 0 ? (
                                        <>
                                            <TrendingUp className="h-4 w-4 text-red-600" />
                                            <span className="text-red-600 font-medium">
                                                    +{analyticsData.cancellationsChange}%
                                            </span>
                                        </>
                                        ) : analyticsData.cancellationsChange && analyticsData.cancellationsChange < 0 ? (
                                        <>
                                            <TrendingDown className="h-4 w-4 text-green-600" />
                                            <span className="text-green-600 font-medium">
                                                    {analyticsData.cancellationsChange}%
                                            </span>
                                        </>
                                        ) : null}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
                ) : (
                    <div className="flex items-center justify-center py-8">
                        <div className="text-center">
                            <Wallet className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-semibold mb-2">No Analytics Data</h3>
                            <p className="text-gray-500">No analytics data available for the selected time period</p>
                        </div>
                    </div>
                )}

            </section>

            {/* Withdrawals Section */}
            <section className="space-y-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Withdrawals</CardTitle>
                        <CardDescription>Manage your weekly withdrawals and track TBR-wise earnings</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Alerts */}
                        {withdrawalError && (
                            <div className="flex items-center justify-between gap-2 p-4 rounded-lg bg-red-50 border border-red-200">
                                <div className="flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-red-600" />
                                    <p className="text-red-800">{withdrawalError}</p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setWithdrawalError(null)}
                                    className="text-red-600 hover:text-red-800 hover:bg-red-100"
                                >
                                    ✕
                                </Button>
                            </div>
                        )}

                        {withdrawalSuccess && (
                            <div className="flex items-center justify-between gap-2 p-4 rounded-lg bg-green-50 border border-green-200">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                                    <p className="text-green-800">{withdrawalSuccess}</p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setWithdrawalSuccess(null)}
                                    className="text-green-600 hover:text-green-800 hover:bg-green-100"
                                >
                                    ✕
                                </Button>
                            </div>
                        )}

                        {/* Withdrawal Request */}
                        <div className="space-y-4">
                            <div
                                className={cn(
                                    "flex items-start gap-4 p-4 rounded-lg border",
                                    canWithdrawNow
                                        ? "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900"
                                        : "bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-900",
                                )}
                            >
                                <Calendar className={cn("h-5 w-5 mt-0.5", canWithdrawNow ? "text-blue-600" : "text-yellow-600")} />
                                <div className="flex-1 space-y-1">
                                    <p
                                        className={cn(
                                            "text-sm font-medium",
                                            canWithdrawNow ? "text-blue-900 dark:text-blue-100" : "text-yellow-900 dark:text-yellow-100",
                                        )}
                                    >
                                        Weekly Withdrawal Window
                                    </p>
                                    <p
                                        className={cn(
                                            "text-xs",
                                            canWithdrawNow ? "text-blue-700 dark:text-blue-300" : "text-yellow-700 dark:text-yellow-300",
                                        )}
                                    >
                                        {canWithdrawNow ? (
                                            "You can withdraw unlimited amount now. Next withdrawal will be available 7 days after this one."
                                        ) : (
                                            <>
                                                You can withdraw once per week. Next withdrawal available on{" "}
                                                <span className="font-semibold">
                                                    {nextWithdrawalDate.toLocaleDateString("en-IN", {
                                                        weekday: "long",
                                                        year: "numeric",
                                                        month: "long",
                                                        day: "numeric",
                                                    })}
                                                </span>
                                            </>
                                        )}
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-foreground">Available Balance</label>
                                    <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900">
                                        <Wallet className="h-5 w-5 text-green-600" />
                                        <span className="text-2xl font-bold text-green-700 dark:text-green-300">
                                            ₹{walletBalance.availableBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="withdrawal-amount" className="text-sm font-medium text-foreground">
                                        Withdrawal Amount
                                    </label>
                                    <div className="flex gap-2">
                                        <Input
                                            id="withdrawal-amount"
                                            type="number"
                                            placeholder="Enter amount"
                                            value={withdrawalAmount}
                                            onChange={(e) => setWithdrawalAmount(e.target.value)}
                                            max={walletBalance.availableBalance}
                                            className="flex-1"
                                            disabled={!canWithdrawNow || submitting}
                                        />
                                        <Button
                                            onClick={handleWithdraw}
                                            disabled={
                                                !withdrawalAmount || Number.parseFloat(withdrawalAmount) <= 0 || !canWithdrawNow || submitting
                                            }
                                        >
                                            {submitting ? "Processing..." : "Withdraw"}
                                        </Button>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Maximum: ₹{walletBalance.availableBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Withdrawal History */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-foreground">Withdrawal History</h3>
                            </div>

                            {withdrawalHistoryLoading ? (
                                <div className="flex items-center justify-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin mr-2" />
                                    <span>Loading withdrawal history...</span>
                                </div>
                            ) : withdrawalHistoryError ? (
                                <div className="flex items-center justify-center py-8">
                                    <div className="text-center">
                                        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                                        <h3 className="text-lg font-semibold mb-2">Error Loading Withdrawal History</h3>
                                        <p className="text-gray-500 mb-4">{withdrawalHistoryError}</p>
                                        <Button onClick={fetchWithdrawalHistory}>Try Again</Button>
                                    </div>
                                </div>
                            ) : !withdrawalHistoryData || !withdrawalHistoryData.withdrawals || withdrawalHistoryData.withdrawals.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-8 text-center">
                                    <Wallet className="h-12 w-12 text-muted-foreground mb-3" />
                                    <p className="text-muted-foreground">No withdrawal history yet</p>
                                    <p className="text-xs text-muted-foreground mt-1">Your withdrawals will appear here</p>
                                </div>
                            ) : (
                                <div className="rounded-md border border-border overflow-hidden">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="bg-muted/50">
                                                <TableHead>Date</TableHead>
                                                <TableHead>Withdrawal ID</TableHead>
                                                <TableHead className="text-right">Amount</TableHead>
                                                <TableHead className="text-center">TBRs</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead>Notes</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {withdrawalHistoryData.withdrawals.map((withdrawal) => (
                                                <TableRow key={withdrawal.id} className="hover:bg-muted/50">
                                                    <TableCell className="font-mono text-xs">
                                                        {new Date(withdrawal.withdrawal_date).toLocaleDateString("en-IN")}
                                                    </TableCell>
                                                    <TableCell className="font-mono text-xs">{withdrawal.withdrawal_id}</TableCell>
                                                    <TableCell className="text-right font-semibold">
                                                        ₹{withdrawal.amount.toLocaleString("en-IN")}
                                                    </TableCell>
                                                    <TableCell className="text-center">
                                                        <Badge variant="outline" className="text-xs">
                                                            {withdrawal.tbrs_count} TBRs
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            {getStatusIcon(withdrawal.status)}
                                                            <Badge variant="secondary" className={cn("text-xs", getStatusColor(withdrawal.status))}>
                                                                {withdrawal.status}
                                                            </Badge>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-xs text-muted-foreground">
                                                        {withdrawal.notes}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}

                            {/* Pagination Controls */}
                            {withdrawalHistoryData && withdrawalHistoryData.withdrawals && withdrawalHistoryData.withdrawals.length > 0 && (
                                <div className="flex items-center justify-between px-2 py-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {withdrawalHistoryData.withdrawals.length} of {withdrawalHistoryData.pagination?.total_records || 0} withdrawals
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => fetchWithdrawalHistory(withdrawalHistoryCurrentPage - 1)}
                                            disabled={!withdrawalHistoryData.pagination?.has_prev_page || withdrawalHistoryLoading}
                                        >
                                            Previous
                                        </Button>
                                        <span className="text-sm text-muted-foreground">
                                            Page {withdrawalHistoryCurrentPage} of {withdrawalHistoryData.pagination?.total_pages || 1}
                                        </span>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => fetchWithdrawalHistory(withdrawalHistoryCurrentPage + 1)}
                                            disabled={!withdrawalHistoryData.pagination?.has_next_page || withdrawalHistoryLoading}
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* TBR-wise Breakdown */}
                        {tbrBreakdownLoading ? (
                            <div className="flex items-center justify-center py-8">
                                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                                <span>Loading TBR breakdown...</span>
                            </div>
                        ) : tbrBreakdownError ? (
                            <div className="flex items-center justify-center py-8">
                                <div className="text-center">
                                    <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                                    <h3 className="text-lg font-semibold mb-2">Error Loading TBR Breakdown</h3>
                                    <p className="text-gray-500 mb-4">{tbrBreakdownError}</p>
                                    <Button onClick={fetchTbrBreakdownData}>Try Again</Button>
                                </div>
                            </div>
                        ) : tbrBreakdownData && tbrBreakdownData.tbr_breakdown && tbrBreakdownData.tbr_breakdown.length > 0 ? (
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-semibold text-foreground">TBR-wise Breakdown</h3>
                                    <Badge variant="secondary" className="text-xs">
                                        {tbrBreakdownData.pagination.total_batches} TBRs
                                    </Badge>
                                </div>

                                <div className="space-y-2">
                                    {tbrBreakdownData.tbr_breakdown.map((tbr) => (
                                        <Collapsible
                                            key={tbr.batch_id}
                                            open={expandedTbr === tbr.batch_id}
                                            onOpenChange={(open) => setExpandedTbr(open ? tbr.batch_id : null)}
                                        >
                                            <Card className="overflow-hidden">
                                                <CollapsibleTrigger className="w-full">
                                                    <div className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                                                        <div className="flex items-center gap-4">
                                                            <div className="text-left">
                                                                <p className="font-semibold text-sm text-foreground">{tbr.tbr_id}</p>
                                                                <p className="text-xs text-muted-foreground">{tbr.trek_name}</p>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-6">
                                                            <div className="text-right">
                                                                <p className="text-xs text-muted-foreground">Net Amount</p>
                                                                <p className="text-lg font-bold text-green-600 dark:text-green-400">
                                                                    ₹{tbr.net_amount.toLocaleString("en-IN")}
                                                                </p>
                                                            </div>

                                                            {expandedTbr === tbr.batch_id ? (
                                                                <ChevronUp className="h-5 w-5 text-muted-foreground" />
                                                            ) : (
                                                                <ChevronDown className="h-5 w-5 text-muted-foreground" />
                                                            )}
                                                        </div>
                                                    </div>
                                                </CollapsibleTrigger>

                                                <CollapsibleContent>
                                                    <div className="border-t border-border p-4 bg-muted/30 space-y-3">
                                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                            <div>
                                                                <p className="text-xs text-muted-foreground mb-1">Bookings Amount</p>
                                                                <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                                                                    +₹{tbr.total_booking_amount.toLocaleString("en-IN")}
                                                                </p>
                                                                <p className="text-xs text-muted-foreground">{tbr.total_bookings} bookings</p>
                                                            </div>

                                                            <div>
                                                                <p className="text-xs text-muted-foreground mb-1">Cancellations</p>
                                                                <p className="text-sm font-semibold text-red-600 dark:text-red-400">
                                                                    -₹{tbr.total_cancellation_amount.toLocaleString("en-IN")}
                                                                </p>
                                                                <p className="text-xs text-muted-foreground">{tbr.total_cancellations} cancellations</p>
                                                            </div>

                                                            <div>
                                                                <p className="text-xs text-muted-foreground mb-1">Platform Commission</p>
                                                                <p className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                                                                    -₹{tbr.platform_commission.toLocaleString("en-IN")}
                                                                </p>
                                                                <p className="text-xs text-muted-foreground">10% of bookings</p>
                                                            </div>

                                                            <div>
                                                                <p className="text-xs text-muted-foreground mb-1">Net Amount</p>
                                                                <p className="text-sm font-semibold text-foreground">
                                                                    ₹{tbr.net_amount.toLocaleString("en-IN")}
                                                                </p>
                                                                <p className="text-xs text-muted-foreground">Available for withdrawal</p>
                                                            </div>
                                                        </div>

                                                        <div className="space-y-1">
                                                            <div className="flex items-center justify-between text-xs">
                                                                <span className="text-muted-foreground">Calculation</span>
                                                                <span className="font-mono text-foreground">
                                                                    ₹{tbr.total_booking_amount.toLocaleString("en-IN")} - ₹
                                                                    {tbr.total_cancellation_amount.toLocaleString("en-IN")} - ₹
                                                                    {tbr.platform_commission.toLocaleString("en-IN")} = ₹
                                                                    {tbr.net_amount.toLocaleString("en-IN")}
                                                                </span>
                                                            </div>
                                                            <Progress value={tbr.total_booking_amount > 0 ? (tbr.net_amount / tbr.total_booking_amount) * 100 : 0} className="h-2" />
                                                        </div>

                                                        {/* Booking Details */}
                                                        {tbr.bookings && tbr.bookings.length > 0 && (
                                                            <div className="mt-4 pt-4 border-t border-border">
                                                                <p className="text-xs font-medium text-muted-foreground mb-2">Booking Details</p>
                                                                <div className="space-y-1">
                                                                    {tbr.bookings.map((booking) => (
                                                                        <div
                                                                            key={booking.booking_id}
                                                                            className="flex items-center justify-between text-xs p-2 rounded bg-background"
                                                                        >
                                                                            <div className="flex items-center gap-2">
                                                                                <span className="font-mono">BK-{booking.booking_id}</span>
                                                                                <Badge variant="outline" className="text-xs">
                                                                                    {booking.payment_status === 'full_paid' ? 'Full Pay' : booking.payment_status === 'partial_paid' ? 'Partial Pay' : booking.payment_status}
                                                                                </Badge>
                                                                            </div>
                                                                            <div className="flex items-center gap-3">
                                                                                <span className="text-muted-foreground">
                                                                                    ₹{booking.total_amount.toLocaleString("en-IN")}
                                                                                </span>
                                                                                <span className="font-semibold text-green-600">
                                                                                    ₹{booking.final_amount.toLocaleString("en-IN")}
                                                                                </span>
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </CollapsibleContent>
                                            </Card>
                                        </Collapsible>
                                    ))}
                                </div>

                                {/* Pagination Controls */}
                                {tbrBreakdownData.pagination.total_pages > 1 && (
                                    <div className="flex items-center justify-center space-x-2 pt-4">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => fetchTbrBreakdownData(tbrCurrentPage - 1)}
                                            disabled={!tbrBreakdownData.pagination.has_prev_page}
                                        >
                                            <ChevronLeft className="h-4 w-4 mr-1" />
                                            Previous
                                        </Button>
                                        
                                        <div className="flex items-center space-x-1">
                                            {Array.from({ length: Math.min(5, tbrBreakdownData.pagination.total_pages) }, (_, i) => {
                                                let pageNum;
                                                if (tbrBreakdownData.pagination.total_pages <= 5) {
                                                    pageNum = i + 1;
                                                } else if (tbrCurrentPage <= 3) {
                                                    pageNum = i + 1;
                                                } else if (tbrCurrentPage >= tbrBreakdownData.pagination.total_pages - 2) {
                                                    pageNum = tbrBreakdownData.pagination.total_pages - 4 + i;
                                                } else {
                                                    pageNum = tbrCurrentPage - 2 + i;
                                                }
                                                
                                                return (
                                                    <Button
                                                        key={pageNum}
                                                        variant={tbrCurrentPage === pageNum ? "default" : "outline"}
                                                        size="sm"
                                                        onClick={() => fetchTbrBreakdownData(pageNum)}
                                                        className="w-8 h-8 p-0"
                                                    >
                                                        {pageNum}
                                                    </Button>
                                                );
                                            })}
                            </div>
                                        
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => fetchTbrBreakdownData(tbrCurrentPage + 1)}
                                            disabled={!tbrBreakdownData.pagination.has_next_page}
                                        >
                                            Next
                                            <ChevronRight className="h-4 w-4 ml-1" />
                                        </Button>
                                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <p className="text-muted-foreground">No TBR breakdown data available</p>
                            </div>
                        )}

                    </CardContent>
                </Card>
            </section>


            {/* Transaction History */}
            <section className="space-y-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Transaction History</CardTitle>
                        <CardDescription>Complete ledger of all financial transactions</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Filters */}
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div className="relative flex-1 max-w-sm">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Search by Booking ID, Trek, or TBR..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-9"
                                />
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <Select value={filterType} onValueChange={setFilterType}>
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="Transaction Type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        <SelectItem value="BookingPayment">Booking Payment</SelectItem>
                                        <SelectItem value="Commission">Commission</SelectItem>
                                        <SelectItem value="PartialPayment">Partial Payment</SelectItem>
                                        <SelectItem value="Refund">Refund</SelectItem>
                                        <SelectItem value="Withdrawal">Withdrawal</SelectItem>
                                        <SelectItem value="DisputeAdjustment">Dispute Adjustment</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select value={filterStatus} onValueChange={setFilterStatus}>
                                    <SelectTrigger className="w-[150px]">
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="Success">Success</SelectItem>
                                        <SelectItem value="Processing">Processing</SelectItem>
                                        <SelectItem value="Failed">Failed</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Button variant="outline" size="icon" onClick={exportToCSV}>
                                    <Download className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="rounded-md border border-border overflow-hidden">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-muted/50">
                                        <TableHead>Date & Time</TableHead>
                                        <TableHead>Booking ID</TableHead>
                                        <TableHead>TBR ID</TableHead>
                                        <TableHead className="text-right">Amount</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead className="text-center">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {paginatedTransactions.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                                No transactions found
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        paginatedTransactions.map((transaction) => (
                                            <TableRow key={transaction.id} className="group hover:bg-muted/50 transition-colors">
                                                <TableCell className="font-mono text-xs">
                                                    {(() => {
                                                        console.log("Rendering date for transaction:", transaction.id, "createdAt:", transaction.createdAt);
                                                        // Use booking_date first, then fallback to other fields
                                                        const dateValue = transaction.bookingDate || transaction.createdAt || transaction.date_time || transaction.transaction_date;
                                                        console.log("Date value found:", dateValue);
                                                        
                                                        if (dateValue) {
                                                            const date = new Date(dateValue);
                                                            console.log("Parsed date:", date);
                                                            if (!isNaN(date.getTime())) {
                                                                return date.toLocaleString('en-IN', {
                                                                    year: 'numeric',
                                                                    month: '2-digit',
                                                                    day: '2-digit',
                                                                    hour: '2-digit',
                                                                    minute: '2-digit',
                                                                    second: '2-digit',
                                                                    hour12: true
                                                                });
                                                            }
                                                        }
                                                        return '-';
                                                    })()}
                                                </TableCell>
                                                <TableCell className="font-mono text-xs">{transaction.bookingId || "-"}</TableCell>
                                                <TableCell className="font-mono text-xs">{transaction.tbrId || "-"}</TableCell>
                                                <TableCell className="text-right font-semibold">
                                                    <span
                                                        className={cn(
                                                            transaction.isCredit
                                                                ? "text-green-600 dark:text-green-400"
                                                                : "text-red-600 dark:text-red-400",
                                                        )}
                                                    >
                                                        {transaction.isCredit ? "+" : "-"}₹{transaction.amount.toLocaleString("en-IN")}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="text-xs">{transaction.type}</span>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="secondary" className={cn("text-xs", getStatusColor(transaction.status))}>
                                                        {transaction.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="max-w-[200px]">
                                                    <span className="text-xs text-muted-foreground line-clamp-2">{transaction.description}</span>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                                            <Eye className="h-3 w-3" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-muted-foreground">
                                    Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                                    {Math.min(currentPage * itemsPerPage, filteredTransactions.length)} of {filteredTransactions.length}{" "}
                                    transactions
                                </p>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                                        disabled={currentPage === 1}
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                        Previous
                                    </Button>
                                    <div className="flex items-center gap-1">
                                        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                                            let page;
                                            if (totalPages <= 5) {
                                                page = i + 1;
                                            } else if (currentPage <= 3) {
                                                page = i + 1;
                                            } else if (currentPage >= totalPages - 2) {
                                                page = totalPages - 4 + i;
                                            } else {
                                                page = currentPage - 2 + i;
                                            }
                                            return (
                                                <Button
                                                    key={page}
                                                    variant={currentPage === page ? "default" : "outline"}
                                                    size="sm"
                                                    onClick={() => setCurrentPage(page)}
                                                    className="h-8 w-8 p-0"
                                                >
                                                    {page}
                                                </Button>
                                            );
                                        })}
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                                        disabled={currentPage === totalPages}
                                    >
                                        Next
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </section>

            {/* Disputes & Locking Section */}
            <section className="space-y-4">
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Disputes & Locking</CardTitle>
                                <CardDescription>Manage disputes and locked funds</CardDescription>
                            </div>
                            {disputesData?.active?.count > 0 && (
                                <Badge variant="destructive" className="text-xs">
                                    {disputesData.active.count} Active
                                </Badge>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {disputesLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                            </div>
                        ) : disputesError ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <AlertCircle className="h-16 w-16 text-red-600 mb-4" />
                                <h3 className="text-lg font-semibold text-foreground mb-2">Error Loading Disputes</h3>
                                <p className="text-sm text-muted-foreground max-w-md">
                                    {disputesError}
                                </p>
                            </div>
                        ) : !disputesData || (disputesData.active.count === 0 && disputesData.resolved.count === 0) ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <CheckCircle2 className="h-16 w-16 text-green-600 mb-4" />
                                <h3 className="text-lg font-semibold text-foreground mb-2">No Disputes</h3>
                                <p className="text-sm text-muted-foreground max-w-md">
                                    You have no active or past disputes. Keep providing excellent service to maintain this status!
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Active Disputes */}
                                {disputesData.active.count > 0 && (
                                    <div className="space-y-3">
                                        <h3 className="text-lg font-semibold text-foreground">Active Disputes</h3>
                                        <div className="rounded-md border border-border overflow-hidden">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow className="bg-muted/50">
                                                        <TableHead>Dispute ID</TableHead>
                                                        <TableHead>Booking ID</TableHead>
                                                        <TableHead className="text-right">Amount</TableHead>
                                                        <TableHead>Reason</TableHead>
                                                        <TableHead>Status</TableHead>
                                                        <TableHead>SLA</TableHead>
                                                        <TableHead className="text-center">Actions</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {disputesData.active.disputes.map((dispute) => (
                                                            <TableRow key={dispute.id} className="hover:bg-muted/50">
                                                                <TableCell className="font-mono text-xs">{dispute.dispute_id}</TableCell>
                                                                <TableCell className="font-mono text-xs">BK-{dispute.booking_id}</TableCell>
                                                                <TableCell className="text-right font-semibold text-red-600 dark:text-red-400">
                                                                    ₹{dispute.amount.toLocaleString("en-IN")}
                                                                </TableCell>
                                                                <TableCell className="max-w-[200px]">
                                                                    <span className="text-xs text-muted-foreground line-clamp-2">{dispute.reason}</span>
                                                                </TableCell>
                                                                <TableCell>
                                                                    <div className="flex items-center gap-2">
                                                                        <Clock className="h-3 w-3" />
                                                                        <Badge 
                                                                            variant="secondary" 
                                                                            className={`text-xs ${
                                                                                dispute.status === 'in_progress' 
                                                                                    ? 'bg-yellow-100 text-yellow-800 border-yellow-200' 
                                                                                    : dispute.status === 'open' 
                                                                                        ? 'bg-green-100 text-green-800 border-green-200'
                                                                                        : dispute.status === 'pending'
                                                                                            ? 'bg-red-100 text-red-800 border-red-200'
                                                                                            : 'bg-gray-100 text-gray-800 border-gray-200'
                                                                            }`}
                                                                        >
                                                                            {dispute.status}
                                                                        </Badge>
                                                                    </div>
                                                                </TableCell>
                                                                <TableCell>
                                                                    <div className="space-y-1 min-w-[120px]">
                                                                        <div className="flex items-center justify-between text-xs">
                                                                            <span className="font-medium text-muted-foreground">
                                                                                24h left
                                                                            </span>
                                                                        </div>
                                                                        <Progress value={75} className="h-1" />
                                                                    </div>
                                                                </TableCell>
                                                                <TableCell>
                                                                    <div className="flex items-center justify-center gap-1">
                                                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                                                            <Eye className="h-3 w-3" />
                                                                        </Button>
                                                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                                                            <MessageSquare className="h-3 w-3" />
                                                                        </Button>
                                                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                                                            <Upload className="h-3 w-3" />
                                                                        </Button>
                                                                    </div>
                                                                </TableCell>
                                                            </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </div>
                                )}

                                {/* Resolved Disputes */}
                                {disputesData.resolved.count > 0 && (
                                    <div className="space-y-3">
                                        <h3 className="text-lg font-semibold text-foreground">Resolved Disputes</h3>
                                        <div className="rounded-md border border-border overflow-hidden">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow className="bg-muted/50">
                                                        <TableHead>Dispute ID</TableHead>
                                                        <TableHead>Booking ID</TableHead>
                                                        <TableHead className="text-right">Amount</TableHead>
                                                        <TableHead>Resolution</TableHead>
                                                        <TableHead>Resolved Date</TableHead>
                                                        <TableHead className="text-center">Actions</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {disputesData.resolved.disputes.map((dispute) => (
                                                        <TableRow key={dispute.id} className="hover:bg-muted/50">
                                                            <TableCell className="font-mono text-xs">{dispute.dispute_id}</TableCell>
                                                            <TableCell className="font-mono text-xs">BK-{dispute.booking_id}</TableCell>
                                                            <TableCell className="text-right font-semibold text-green-600 dark:text-green-400">
                                                                ₹{dispute.amount.toLocaleString("en-IN")}
                                                            </TableCell>
                                                            <TableCell className="max-w-[200px]">
                                                                <span className="text-xs text-muted-foreground line-clamp-2">
                                                                    {dispute.resolution_notes || "Resolved in vendor favor"}
                                                                </span>
                                                            </TableCell>
                                                            <TableCell className="font-mono text-xs">
                                                                {dispute.resolved_at ? new Date(dispute.resolved_at).toLocaleDateString("en-IN") : "-"}
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex items-center justify-center">
                                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                                        <Eye className="h-3 w-3" />
                                                                    </Button>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </CardContent>
                </Card>
            </section>
        </div>
    );
};

export default Wallets;
