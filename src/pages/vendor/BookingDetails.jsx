import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
    ArrowLeft, 
    Calendar, 
    Users, 
    MapPin, 
    Clock, 
    DollarSign,
    User,
    Phone,
    Mail,
    CreditCard,
    CheckCircle,
    XCircle,
    AlertCircle,
    Search,
    Download,
    Edit,
    Trash2,
    ChevronDown,
    ChevronRight
} from "lucide-react";
import { getBookingTravelers } from "@/services/bookingService";
import { formatINR } from "@/lib/currency";
import { formatDateSafe } from "@/lib/date-utils";
import { apiVendor } from "@/lib/api";
import TbrEditRequestModal from "@/components/vendor/TbrEditRequestModal";

const BookingDetails = () => {
    const { id, batchId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isBatchView, setIsBatchView] = useState(false);

    // Search and filter state
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    
    // Delete dialog state
    const [deleteDialog, setDeleteDialog] = useState({
        isOpen: false,
        bookingId: null,
        customerName: "",
    });
    
    // Cancellations state
    const [cancellations, setCancellations] = useState([]);
    const [cancellationsLoading, setCancellationsLoading] = useState(false);
    
    // Dropdown state for booking details
    const [expandedRows, setExpandedRows] = useState(new Set());
    
    // Dropdown state for traveler details
    const [travelerData, setTravelerData] = useState({});
    const [loadingTravelers, setLoadingTravelers] = useState(new Set());
    
    // Dropdown state for cancellations traveler details
    const [expandedCancellationRows, setExpandedCancellationRows] = useState(new Set());
    const [cancellationTravelerData, setCancellationTravelerData] = useState({});
    const [loadingCancellationTravelers, setLoadingCancellationTravelers] = useState(new Set());
    
    // TBR Edit Request Modal state
    const [showTbrEditModal, setShowTbrEditModal] = useState(false);
    

    const fetchDetails = async () => {
        try {
            setLoading(true);
            
            // Determine if this is a batch view or individual booking view
            const isHandlingBatch = !!batchId || location.pathname.includes('/batch/');
            setIsBatchView(isHandlingBatch);
            
            let response;
            if (isHandlingBatch) {
                const actualBatchId = batchId || id;
                response = await apiVendor.getBatchDetails(actualBatchId);
            } else {
                response = await apiVendor.getBookingById(id);
            }
            
            if (response.success) {
                setData(response.data);
            } else {
                setError(response.message || "Failed to fetch details");
            }
        } catch (err) {
            console.error("Error fetching details:", err);
            setError("Failed to load details");
        } finally {
            setLoading(false);
        }
    };

    const fetchCancellations = async () => {
        try {
            setCancellationsLoading(true);
            const response = await apiVendor.getBatchCancellations(batchId);
            
            if (response.success) {
                setCancellations(response.data || []);
                console.log("🔍 Cancellations data:", response.data);
            } else {
                console.error("Failed to fetch cancellations:", response.message);
                setCancellations([]);
            }
        } catch (error) {
            console.error("Error fetching cancellations:", error);
            setCancellations([]);
        } finally {
            setCancellationsLoading(false);
        }
    };

    useEffect(() => {
        fetchDetails();
        if (batchId) {
            fetchCancellations();
        }
    }, [id, batchId]);

    const getStatusBadge = (status) => {
        const statusConfig = {
            pending: { className: "bg-yellow-100 text-yellow-800 border-yellow-200", icon: AlertCircle },
            confirmed: { className: "bg-green-100 text-green-800 border-green-200", icon: CheckCircle },
            cancelled: { className: "bg-red-100 text-red-800 border-red-200", icon: XCircle },
            completed: { className: "bg-blue-100 text-blue-800 border-blue-200", icon: CheckCircle }
        };

        const config = statusConfig[status] || statusConfig.pending;
        const Icon = config.icon;

        return (
            <Badge className={config.className}>
                <Icon className="h-3 w-3 mr-1" />
                {status?.charAt(0).toUpperCase() + status?.slice(1)}
            </Badge>
        );
    };

    const getPaymentStatusBadge = (status) => {
        const statusConfig = {
            pending: { className: "bg-yellow-100 text-yellow-800 border-yellow-200", icon: AlertCircle },
            partial: { className: "bg-orange-100 text-orange-800 border-orange-200", icon: AlertCircle },
            completed: { className: "bg-green-100 text-green-800 border-green-200", icon: CheckCircle },
            failed: { className: "bg-red-100 text-red-800 border-red-200", icon: XCircle },
            refunded: { className: "bg-gray-100 text-gray-800 border-gray-200", icon: XCircle },
            advance_only: { className: "bg-blue-100 text-blue-800 border-blue-200", icon: AlertCircle },
            full_paid: { className: "bg-green-100 text-green-800 border-green-200", icon: CheckCircle }
        };

        const config = statusConfig[status] || statusConfig.pending;
        const Icon = config.icon;

        return (
            <Badge className={config.className}>
                <Icon className="h-3 w-3 mr-1" />
                {status?.replace('_', ' ').charAt(0).toUpperCase() + status?.replace('_', ' ').slice(1)}
            </Badge>
        );
    };

    if (loading) {
        return (
            <div className="space-y-6">
                {/* Header Section */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button onClick={() => navigate(-1)} variant="outline" size="sm">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Bookings
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Loading...</h1>
                            <p className="text-sm text-gray-600">Please wait</p>
                        </div>
                    </div>
                </div>
                
                <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading details...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="space-y-6">
                {/* Header Section */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button onClick={() => navigate(-1)} variant="outline" size="sm">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Bookings
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Error</h1>
                            <p className="text-sm text-gray-600">Failed to load details</p>
                        </div>
                    </div>
                </div>
                
                <Card>
                    <CardContent className="p-8 text-center">
                        <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Details</h3>
                        <p className="text-gray-600 mb-4">{error}</p>
                        <Button onClick={() => navigate(-1)} variant="outline">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Go Back
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="space-y-6">
                {/* Header Section */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button onClick={() => navigate(-1)} variant="outline" size="sm">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Bookings
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Not Found</h1>
                            <p className="text-sm text-gray-600">Details not available</p>
                        </div>
                    </div>
                </div>
                
                <Card>
                    <CardContent className="p-8 text-center">
                        <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            {isBatchView ? "Batch Not Found" : "Booking Not Found"}
                        </h3>
                        <p className="text-gray-600 mb-4">
                            The requested {isBatchView ? "batch" : "booking"} could not be found.
                        </p>
                        <Button onClick={() => navigate(-1)} variant="outline">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Go Back
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Handle different data structures for batch vs booking view
    const mainData = isBatchView ? data.batch : data;
    const bookings = isBatchView ? data.bookings : [data];
    const statistics = isBatchView ? data.statistics : null;

    // Filter bookings based on search and status (exclude cancelled bookings)
    const filteredBookings = bookings?.filter(booking => {
        const matchesSearch = !searchTerm ||
            booking.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            booking.id.toString().includes(searchTerm);

        const matchesStatus = statusFilter === "all" || booking.payment_status === statusFilter;

        // Exclude cancelled bookings
        const isNotCancelled = booking.status !== "cancelled";

        return matchesSearch && matchesStatus && isNotCancelled;
    }) || [];

    // Helper functions for cancellations
    const formatDateSafe = (dateString) => {
        if (!dateString) return "N/A";
        try {
            return new Date(dateString).toLocaleDateString('en-GB');
        } catch (error) {
            return "Invalid Date";
        }
    };

    const formatCancellationDate = (dateString) => {
        if (!dateString) return "N/A";
        try {
            const date = new Date(dateString);
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            return `${day}-${month}-${year}`;
        } catch (error) {
            return "Invalid Date";
        }
    };

    const getCancellationStatusBadge = (status) => {
        const statusConfig = {
            confirmed: { className: "bg-green-100 text-green-800 border-green-200", label: "Confirmed" },
            processed: { className: "bg-blue-100 text-blue-800 border-blue-200", label: "Processed" },
            pending: { className: "bg-yellow-100 text-yellow-800 border-yellow-200", label: "Pending" },
            completed: { className: "bg-green-100 text-green-800 border-green-200", label: "Completed" },
            rejected: { className: "bg-red-100 text-red-800 border-red-200", label: "Rejected" },
        };
        
        const config = statusConfig[status] || statusConfig.pending;
        return (
            <Badge className={config.className}>
                {config.label}
            </Badge>
        );
    };

    // Function to determine trek status based on start date
    const getTrekStatus = (startDate) => {
        if (!startDate) return "Unknown";
        
        const today = new Date();
        const trekStartDate = new Date(startDate);
        
        // Set time to start of day for accurate comparison
        today.setHours(0, 0, 0, 0);
        trekStartDate.setHours(0, 0, 0, 0);
        
        console.log("🔍 Date comparison:", {
            today: today.toDateString(),
            trekStartDate: trekStartDate.toDateString(),
            startDate: startDate,
            isUpcoming: trekStartDate > today
        });
        
        if (trekStartDate > today) {
            return "Upcoming";
        } else {
            return "Completed";
        }
    };

    // Delete booking functions
    const handleDeleteClick = (bookingId, customerName) => {
        setDeleteDialog({
            isOpen: true,
            bookingId,
            customerName,
        });
    };

    const handleConfirmDelete = async () => {
        try {
            setLoading(true);
            
            // Call API to delete booking
            const response = await apiVendor.deleteBooking(deleteDialog.bookingId);
            
            if (response.success) {
                // Refresh the data
                await fetchDetails();
                
                // Close dialog
                setDeleteDialog({
                    isOpen: false,
                    bookingId: null,
                    customerName: "",
                });
                
                // Show success message
                console.log("✅ Booking deleted successfully");
            } else {
                throw new Error(response.message || "Failed to delete booking");
            }
        } catch (error) {
            console.error("❌ Error deleting booking:", error);
            // Show error message
        } finally {
            setLoading(false);
        }
    };

    const handleCancelDelete = () => {
        setDeleteDialog({
            isOpen: false,
            bookingId: null,
            customerName: "",
        });
    };

    // Handle dropdown toggle
    const toggleRowExpansion = async (bookingId) => {
        const isExpanded = expandedRows.has(bookingId);
        
        if (isExpanded) {
            // Collapse
            setExpandedRows(prev => {
                const newSet = new Set(prev);
                newSet.delete(bookingId);
                return newSet;
            });
        } else {
            // Expand and fetch traveler data
            setExpandedRows(prev => new Set(prev).add(bookingId));
            
            if (!travelerData[bookingId] && !loadingTravelers.has(bookingId)) {
                setLoadingTravelers(prev => new Set(prev).add(bookingId));
                
                try {
                    const data = await getBookingTravelers(bookingId);
                    setTravelerData(prev => ({
                        ...prev,
                        [bookingId]: data?.travelers || []
                    }));
                } catch (error) {
                    console.error("Error fetching travelers:", error);
                    setTravelerData(prev => ({
                        ...prev,
                        [bookingId]: []
                    }));
                } finally {
                    setLoadingTravelers(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(bookingId);
                        return newSet;
                    });
                }
            }
        }
    };


    // Handle traveler dropdown toggle for Cancellations
    const handleCancellationTravelerDropdownToggle = async (customerId, bookingId) => {
        const uniqueKey = `${customerId}-${bookingId}`;
        const isExpanded = expandedCancellationRows.has(uniqueKey);
        
        if (isExpanded) {
            // Collapse
            setExpandedCancellationRows(prev => {
                const newSet = new Set(prev);
                newSet.delete(uniqueKey);
                return newSet;
            });
        } else {
            // Expand and fetch traveler data
            setExpandedCancellationRows(prev => new Set(prev).add(uniqueKey));
            
            if (!cancellationTravelerData[bookingId] && !loadingCancellationTravelers.has(bookingId)) {
                setLoadingCancellationTravelers(prev => new Set(prev).add(bookingId));
                
                try {
                    const data = await getBookingTravelers(bookingId);
                    setCancellationTravelerData(prev => ({
                        ...prev,
                        [bookingId]: data?.travelers || []
                    }));
                } catch (error) {
                    console.error("Error fetching travelers:", error);
                    setCancellationTravelerData(prev => ({
                        ...prev,
                        [bookingId]: []
                    }));
                } finally {
                    setLoadingCancellationTravelers(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(bookingId);
                        return newSet;
                    });
                }
            }
        }
    };

    // Export customers to CSV
    const handleExportCustomers = async () => {
        if (!data?.bookings || data.bookings.length === 0) {
            alert("No customer data to export");
            return;
        }

        // Show loading state
        const originalText = document.activeElement?.textContent;
        if (document.activeElement) {
            document.activeElement.textContent = "Exporting...";
        }

        try {
            // Filter out cancelled bookings and fetch travelers for remaining bookings
            const activeBookings = data.bookings.filter(booking => booking.status !== "cancelled");

            const bookingsWithTravelers = await Promise.all(
                activeBookings.map(async (booking) => {
                    try {
                        const travelersData = await getBookingTravelers(booking.id);
                        return {
                            ...booking,
                            travelers: travelersData?.travelers || []
                        };
                    } catch (error) {
                        console.error(`Error fetching travelers for booking ${booking.id}:`, error);
                        return {
                            ...booking,
                            travelers: []
                        };
                    }
                })
            );

            // Prepare CSV data with booking details and travelers
            const csvHeaders = [
                "Booking ID",
                "Trek Name",
                "TBR ID",
                "Booking Date",
                "Booking Time",
                "Total Slots",
                "Payment Status",
                "Amount",
                "Customer Name",
                "Customer Phone",
                "Customer Email",
                "Traveler Details"
            ];

            const csvData = [];

            bookingsWithTravelers.forEach((booking) => {
                const finalAmount = parseFloat(booking.final_amount || 0);
                const bookingDate = booking.created_at ? new Date(booking.created_at) : null;
                const dateStr = bookingDate ? bookingDate.toLocaleDateString('en-IN') : "N/A";
                const timeStr = bookingDate ? bookingDate.toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                }) : "N/A";

                // Format traveler details as a single string
                let travelerDetails = "No travelers";
                if (booking.travelers && booking.travelers.length > 0) {
                    travelerDetails = booking.travelers.map((traveler, index) =>
                        `${index + 1}. ${traveler.name || 'N/A'} (Age: ${traveler.age || 'N/A'}, Gender: ${traveler.gender || 'N/A'})`
                    ).join('; ');
                }

                csvData.push([
                    `BK-${booking.id}`,
                    mainData?.trek?.title || "N/A",
                    isBatchView ? mainData?.tbr_id : mainData?.batch?.tbr_id || "N/A",
                    dateStr,
                    timeStr,
                    booking.total_travelers || 1,
                    booking.payment_status || "N/A",
                    finalAmount,
                    booking.customer?.name || "N/A",
                    booking.customer?.phone || "N/A",
                    booking.customer?.email || "N/A",
                    travelerDetails
                ]);
            });

            // Create CSV content
            const csvContent = [
                csvHeaders.join(","),
                ...csvData.map(row => row.map((field, index) => {
                    // Don't quote numbers (Amount column - index 7)
                    if (index === 7) {
                        return field;
                    }
                    return `"${field}"`;
                }).join(","))
            ].join("\n");

            // Create and download file
            const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
            const link = document.createElement("a");
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", `travelers_${mainData?.tbr_id || 'batch'}_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = "hidden";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error("Error exporting customers:", error);
            alert("Failed to export data. Please try again.");
        } finally {
            // Restore button text
            if (document.activeElement && originalText) {
                document.activeElement.textContent = originalText;
            }
        }
    };

    return (
        <div className="space-y-4 md:space-y-6 px-4 md:px-0">
            {/* Header Section */}
            <div className="flex items-center justify-between">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <Button onClick={() => navigate(-1)} variant="outline" size="sm" className="w-full sm:w-auto">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Bookings
                </Button>
                                <div className="flex-1">
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                            {mainData?.trek?.title || "Trek Details"}
                        </h1>
                                                        <p className="text-sm text-gray-600">
                            TBR ID: {isBatchView ? mainData?.tbr_id : mainData?.batch?.tbr_id || "N/A"}
                                                        </p>
                                                    </div>
                                                </div>
                
                {/* Action Buttons */}
                {isBatchView && (
                    <div className="flex gap-2">
                        <Button 
                            onClick={() => setShowTbrEditModal(true)}
                            variant="outline"
                            size="sm"
                        >
                            <Edit className="h-4 w-4 mr-2" />
                            Request Changes
                        </Button>
                    </div>
                )}
                                                    </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 md:gap-6">
                {/* Trek Date Card */}
                <Card>
                    <CardContent className="p-4 md:p-6">
                        <div className="flex items-center justify-between">
                                            <div>
                                <p className="text-sm font-medium text-gray-600">Trek Date</p>
                                <p className="text-2xl font-bold text-gray-900 mt-2">
                                    {isBatchView ? formatDateSafe(mainData?.start_date) : "N/A"}
                                </p>
                                <p className="text-sm text-gray-500 mt-1">
                                    Captain: {mainData?.captain?.name || mainData?.trek?.captain?.name || "N/A"}
                                                </p>
                                            </div>
                            <Calendar className="h-8 w-8 text-gray-400" />
                                </div>
                            </CardContent>
                        </Card>

                {/* Customers Card */}
                        <Card>
                    <CardContent className="p-4 md:p-6">
                        <div className="flex items-center justify-between">
                                                <div>
                                <p className="text-sm font-medium text-gray-600">Customers</p>
                                <p className="text-2xl font-bold text-gray-900 mt-2">
                                    {isBatchView ? `${mainData?.booked_slots || 0}/${mainData?.capacity || 0}` : "1/1"}
                                </p>
                                {isBatchView ? (() => {
                                    // Calculate total travelers for full-paid and partial-paid bookings
                                    // Exclude cancelled bookings from the count
                                    const activeBookings = bookings?.filter(booking => booking.status !== 'cancelled') || [];
                                    const fullPaidTravelers = activeBookings
                                        .filter(booking => booking.payment_status === 'full_paid')
                                        .reduce((sum, booking) => sum + (booking.total_travelers || 0), 0) || 0;
                                    const partialPaidTravelers = activeBookings
                                        .filter(booking => booking.payment_status === 'partial')
                                        .reduce((sum, booking) => sum + (booking.total_travelers || 0), 0) || 0;
                                    return (
                                        <>
                                            <p className="text-sm text-gray-500 mt-1">
                                                {fullPaidTravelers} full slots
                                            </p>
                                            <p className="text-sm text-gray-500 mt-1">
                                                {partialPaidTravelers} partial slots
                                            </p>
                                        </>
                                    );
                                })() : (
                                    <p className="text-sm text-gray-500 mt-1">1 booking</p>
                                )}
                                                </div>
                            <Users className="h-8 w-8 text-gray-400" />
                                </div>
                            </CardContent>
                        </Card>

                {/* Pricing & Discount Card */}
                <Card>
                    <CardContent className="p-4 md:p-6">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div>
                                    {(() => {
                                        const trek = mainData?.trek;
                                        const basePrice = parseFloat(trek?.base_price || 0);
                                        const discountValue = parseFloat(trek?.discount_value || 0);
                                        const discountType = trek?.discount_type || 'fixed';
                                        
                                        // Calculate discount amount
                                        let discountAmount = 0;
                                        if (discountValue > 0) {
                                            if (discountType === 'percentage') {
                                                discountAmount = basePrice * (discountValue / 100);
                                            } else {
                                                discountAmount = discountValue;
                                            }
                                        }
                                        
                                        // Calculate final price after discount
                                        const finalPrice = basePrice - discountAmount;
                                        
                                        return (
                                            <>
                                                {/* First line: Base price: */}
                                                <p className="text-sm text-gray-700">Base price:</p>
                                                
                                                {/* Second line: Amount and per person on right */}
                                                <div className="flex items-center mt-1">
                                                    <span className="text-lg font-bold text-gray-900">{formatINR(finalPrice)}</span>
                                                    <span className="text-xs text-gray-500 ml-2">per person</span>
                                                </div>
                                                
                                                {/* Third line: Space */}
                                                <div className="mt-3"></div>
                                                
                                                {/* Fourth line: Vendor discount: */}
                                                <p className="text-sm text-gray-700">Vendor discount:</p>
                                                
                                                {/* Fifth line: Amount/No discount and per treks on right */}
                                                <div className="flex items-center mt-1">
                                                    <span className={`text-lg font-bold whitespace-nowrap ${discountValue > 0 ? 'text-green-600' : 'text-gray-900'}`}>
                                                        {discountValue > 0 ? formatINR(discountAmount) : 'No Discount'}
                                                    </span>
                                                    <span className="text-xs text-gray-500 ml-2">per trek</span>
                                                </div>
                                            </>
                                        );
                                    })()}
                                </div>
                            </div>
                            <div className="ml-4 text-gray-400 flex items-center" style={{marginTop: '20px'}}>
                                <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                                </svg>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Collected Card */}
                        <Card>
                    <CardContent className="p-4 md:p-6">
                        <div className="flex items-center justify-between">
                                        <div>
                                <p className="text-sm font-medium text-gray-600">Collected</p>
                                <p className="text-2xl font-bold text-gray-900 mt-2">
                                    {isBatchView ? formatINR(statistics?.totalEarnings || statistics?.actualRevenue || 0) : formatINR(mainData?.final_amount || 0)}
                                </p>
                                <p className={`text-sm mt-1 ${isBatchView && (statistics?.totalPendingAmount || 0) > 0 ? 'text-red-600' : 'text-gray-500'}`}>
                                    {isBatchView ? 
                                        `${formatINR(statistics?.totalPendingAmount || 0)} total pending` : 
                                        "Fully paid"
                                    }
                                            </p>
                                        </div>
                            <DollarSign className="h-8 w-8 text-gray-400" />
                                    </div>
                    </CardContent>
                </Card>

                {/* Status Card */}
                <Card>
                    <CardContent className="p-4 md:p-6">
                        <div className="flex items-center justify-between">
                                        <div>
                                <p className="text-sm font-medium text-gray-600">Status</p>
                                <p className={`text-2xl font-bold mt-2 ${
                                    isBatchView ? 
                                        (getTrekStatus(mainData?.start_date) === "Upcoming" ? "text-blue-600" : "text-green-600") :
                                        "text-gray-900"
                                }`}>
                                    {isBatchView ? getTrekStatus(mainData?.start_date) : (mainData?.status || "N/A")}
                                </p>
                                <p className="text-sm text-gray-500 mt-1">
                                    {isBatchView ? 
                                        `${cancellations?.length || 0} cancellations` : 
                                        "Active booking"
                                    }
                                </p>
                                        </div>
                            <CheckCircle className={`h-8 w-8 ${
                                isBatchView ? 
                                    (getTrekStatus(mainData?.start_date) === "Upcoming" ? "text-blue-400" : "text-green-400") :
                                    "text-gray-400"
                            }`} />
                                </div>
                    </CardContent>
                </Card>
                </div>

            {/* Customer Management Section */}
                        <Card>
                            <CardHeader>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <CardTitle>Customer Management</CardTitle>
                        <Button variant="outline" size="sm" onClick={handleExportCustomers} className="w-full sm:w-auto">
                            <Download className="h-4 w-4 mr-2" />
                            Export Travelers
                        </Button>
                    </div>
                            </CardHeader>
                <CardContent>
                    {/* Search and Filter Bar */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search customers..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-full sm:w-40">
                                <SelectValue placeholder="All Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="completed">Full Paid</SelectItem>
                                <SelectItem value="partial">Partial Paid</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button variant="outline" size="sm" onClick={() => {
                            setSearchTerm("");
                            setStatusFilter("all");
                        }} className="w-full sm:w-auto">
                            Clear Filters
                        </Button>
                    </div>

                    {/* Customer Table */}
                    <div className="overflow-x-auto">
                        <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Customer Details</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead>Booking Details</TableHead>
                                <TableHead>Booking Date & Time</TableHead>
                                <TableHead>Payment</TableHead>
                                <TableHead>Coupon Details</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead className="w-12"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredBookings.map((booking) => (
                                <React.Fragment key={booking.id}>
                                    <TableRow>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">{booking.customer?.name || "N/A"}</div>
                                                <div className="text-sm text-gray-500">ID: CUST{booking.customer?.id || booking.id}</div>
                                                <div className="text-sm text-gray-500">
                                                    Booked on: {formatDateSafe(booking.created_at)}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="space-y-1">
                                                {booking.customer?.phone && (
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <Phone className="h-3 w-3 text-gray-400" />
                                                        {booking.customer.phone}
                                                    </div>
                                                )}
                                                {booking.customer?.email && (
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <Mail className="h-3 w-3 text-gray-400" />
                                                        {booking.customer.email}
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                <div className="text-sm font-medium text-gray-900">
                                                    BK-{booking.id}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {mainData?.trek?.title || "N/A"}
                                                </div>
                                                <div className="text-xs text-gray-400">
                                                    TBR: {isBatchView ? mainData?.tbr_id : mainData?.batch?.tbr_id || "N/A"}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                <p className="text-sm font-medium">
                                                    {formatDateSafe(booking.created_at)}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {new Date(booking.created_at).toLocaleTimeString('en-IN', {
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                        hour12: true
                                                    })}
                                                </p>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="space-y-1">
                                                {getPaymentStatusBadge(booking.payment_status)}
                                                {booking.status === "cancelled" && (
                                                    <div className="text-xs text-red-600 font-medium">
                                                        Cancelled
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm">
                                                {booking.coupon ? (
                                                    <div>
                                                        <div className="font-medium text-gray-900">
                                                            {booking.coupon.code}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {booking.coupon.discount_type === "percentage" 
                                                                ? `${booking.coupon.discount_value}%`
                                                                : formatINR(parseFloat(booking.coupon.discount_value))
                                                            }
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400 text-sm">No coupon</span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                {(() => {
                                                    const finalAmount = parseFloat(booking.final_amount || 0);
                                                    const remainingAmount = parseFloat(booking.remaining_amount || 0);
                                                    
                                                    // Calculate earning entity
                                                    const platformFees = parseFloat(booking.platform_fees || 0);
                                                    const gstAmount = parseFloat(booking.gst_amount || 0);
                                                    const insuranceAmount = parseFloat(booking.insurance_amount || 0);
                                                    const freeCancellationAmount = parseFloat(booking.free_cancellation_amount || 0);
                                                    
                                                    const earningEntity = Math.max(0, finalAmount - platformFees - gstAmount - insuranceAmount - freeCancellationAmount);
                                                    
                                                    return (
                                                        <div>
                                                            <div className="text-lg font-bold text-green-600">
                                                                {formatINR(earningEntity)}
                                                            </div>
                                                            {booking.payment_status === "partial" && remainingAmount > 0 && (
                                                                <div className="text-xs text-red-600 mt-1">
                                                                    Pending: {formatINR(remainingAmount)}
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })()}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => toggleRowExpansion(booking.id)}
                                                className="p-1"
                                            >
                                                {expandedRows.has(booking.id) ? (
                                                    <ChevronDown className="h-4 w-4" />
                                                ) : (
                                                    <ChevronRight className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                    {/* Expanded details row */}
                                    {expandedRows.has(booking.id) && (
                                        <TableRow>
                                            <TableCell colSpan={8} className="p-0">
                                                <div className="bg-gray-50 p-3 border-l-4 border-blue-500">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                                        {/* Booking ID */}
                                                        <div className="bg-white p-2 rounded-lg shadow-sm">
                                                            <div className="text-xs text-gray-600 mb-1">Booking ID</div>
                                                            <div className="text-sm font-bold text-gray-900">
                                                                BK-{booking.id}
                                                            </div>
                                                        </div>

                                                        {/* Booking Date */}
                                                        <div className="bg-white p-2 rounded-lg shadow-sm">
                                                            <div className="text-xs text-gray-600 mb-1">Booking Date</div>
                                                            <div className="text-sm font-bold text-gray-900">
                                                                {formatDateSafe(booking.booking_date || booking.created_at)}
                                                            </div>
                                                        </div>

                                                        {/* Slots Booked */}
                                                        <div className="bg-white p-2 rounded-lg shadow-sm">
                                                            <div className="text-xs text-gray-600 mb-1">Slots Booked</div>
                                                            <div className="text-sm font-bold text-gray-900">
                                                                {booking.total_travelers || 1}
                                                            </div>
                                                        </div>

                                                        {/* Payment Status */}
                                                        <div className="bg-white p-2 rounded-lg shadow-sm">
                                                            <div className="text-xs text-gray-600 mb-1">Payment Status</div>
                                                            <div className="text-sm font-bold">
                                                                {booking.payment_status === 'full_paid' ? (
                                                                    <span className="text-green-600">Full Paid</span>
                                                                ) : booking.payment_status === 'partial' ? (
                                                                    <span className="text-yellow-600">Partial Paid</span>
                                                                ) : (
                                                                    <span className="text-red-600">Pending</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    
                                                    {/* Traveler Details Section */}
                                                    <div className="mt-4">
                                                        <h4 className="font-medium text-sm mb-3 text-gray-600">
                                                            Traveler Details
                                                        </h4>
                                                        {loadingTravelers.has(booking.id) ? (
                                                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                                                                Loading travelers...
                                                            </div>
                                                        ) : travelerData[booking.id]?.length > 0 ? (
                                                            <div className="space-y-2">
                                                                {travelerData[booking.id].map((traveler, index) => (
                                                                    <div key={`traveler-${booking.id}-${traveler.id || index}`} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                                                                        <div className="flex items-center gap-3">
                                                                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                                                                                <span className="text-xs font-medium text-blue-600">
                                                                                    {index + 1}
                                                                                </span>
                                                                            </div>
                                                                            <div>
                                                                                <p className="font-medium text-sm text-gray-900">{traveler.name}</p>
                                                                                <p className="text-xs text-gray-500">
                                                                                    ID: {traveler.id}
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                        <div className="flex items-center gap-4 text-sm">
                                                                            <div className="text-center">
                                                                                <p className="font-medium text-gray-900">{traveler.age || 'N/A'}</p>
                                                                                <p className="text-xs text-gray-500">Age</p>
                                                                            </div>
                                                                            <div className="text-center">
                                                                                <p className="font-medium text-gray-900">{traveler.gender || 'N/A'}</p>
                                                                                <p className="text-xs text-gray-500">Gender</p>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <p className="text-sm text-gray-500">
                                                                No traveler details available
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </React.Fragment>
                            ))}
                        </TableBody>
                    </Table>
                    </div>

                    {filteredBookings.length === 0 && (
                        <div className="text-center py-8">
                            <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500">No customers found</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

            {/* Cancellations Section */}
                        <Card>
                            <CardHeader>
                    <CardTitle>Cancellations</CardTitle>
                    <p className="text-sm text-gray-600">
                        Refunds depend on policy and timing: Flexible (₹999 non-refundable if ≥24h before), 
                        Standard (up to 80% if ≥72h), or 100% if trek cancelled by vendor.
                    </p>
                            </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Customer Details</TableHead>
                                <TableHead>Booking Details</TableHead>
                                <TableHead>Cancellation Date & Time</TableHead>
                                <TableHead>Reason</TableHead>
                                <TableHead>Payback Amount</TableHead>
                                <TableHead className="w-12"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {cancellationsLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8">
                                        <div className="flex items-center justify-center">
                                            <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600 mr-2"></div>
                                            <span className="text-gray-500">Loading cancellations...</span>
                                    </div>
                                    </TableCell>
                                </TableRow>
                            ) : cancellations.length > 0 ? (
                                cancellations.map((cancellation) => (
                                    <React.Fragment key={cancellation.id}>
                                        <TableRow>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">{cancellation.customerName}</div>
                                                    <div className="text-sm text-gray-500">{cancellation.customerPhone}</div>
                                                    <div className="text-sm text-gray-500">
                                                        Booked on: {formatDateSafe(cancellation.bookingDate)}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">
                                                        BK-{cancellation.bookingId}
                                                    </div>
                                                    <div className="text-sm text-gray-500">
                                                        {mainData?.trek?.title || "N/A"}
                                                    </div>
                                                    <div className="text-xs text-gray-400">
                                                        TBR: {isBatchView ? mainData?.tbr_id : mainData?.batch?.tbr_id || "N/A"}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <div className="text-sm font-medium">
                                                        {formatCancellationDate(cancellation.cancellationDate)}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {cancellation.cancellationDate ? new Date(cancellation.cancellationDate).toLocaleTimeString('en-IN', {
                                                            hour: '2-digit',
                                                            minute: '2-digit',
                                                            hour12: true
                                                        }) : "-"}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="text-sm">{cancellation.reason}</div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="text-sm font-medium text-green-600">
                                                    {formatINR(cancellation.paybackAmount || 0)}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleCancellationTravelerDropdownToggle(cancellation.customerId || cancellation.id, cancellation.bookingId)}
                                                    className="h-8 w-8 p-0 hover:bg-muted/50"
                                                >
                                                    {expandedCancellationRows.has(`${cancellation.customerId || cancellation.id}-${cancellation.bookingId}`) ? (
                                                        <ChevronDown className="h-4 w-4" />
                                                    ) : (
                                                        <ChevronRight className="h-4 w-4" />
                                                    )}
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                        
                                        {/* Traveler details row for cancellations */}
                                        {expandedCancellationRows.has(`${cancellation.customerId || cancellation.id}-${cancellation.bookingId}`) && (
                                            <TableRow>
                                                <TableCell colSpan={6} className="p-4">
                                                    <div className="bg-white rounded-lg border p-4">
                                                        <h4 className="font-medium text-sm mb-3 text-muted-foreground">
                                                            Traveler Details
                                                        </h4>
                                                        {loadingCancellationTravelers.has(cancellation.bookingId) ? (
                                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                                                                Loading travelers...
                                                            </div>
                                                        ) : cancellationTravelerData[cancellation.bookingId]?.length > 0 ? (
                                                            <div className="space-y-2">
                                                                {cancellationTravelerData[cancellation.bookingId].map((traveler, index) => (
                                                                    <div key={`cancellation-traveler-${cancellation.bookingId}-${traveler.id || index}`} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                                                                        <div className="flex items-center gap-3">
                                                                            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                                                                <span className="text-xs font-medium text-primary">
                                                                                    {index + 1}
                                                                                </span>
                                                                            </div>
                                                                            <div>
                                                                                <p className="font-medium text-sm">{traveler.name}</p>
                                                                                <p className="text-xs text-muted-foreground">
                                                                                    ID: {traveler.id}
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                        <div className="flex items-center gap-4 text-sm">
                                                                            <div className="text-center">
                                                                                <p className="font-medium">{traveler.age || 'N/A'}</p>
                                                                                <p className="text-xs text-muted-foreground">Age</p>
                                                                            </div>
                                                                            <div className="text-center">
                                                                                <p className="font-medium">{traveler.gender || 'N/A'}</p>
                                                                                <p className="text-xs text-muted-foreground">Gender</p>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <p className="text-sm text-muted-foreground">
                                                                No traveler details available
                                                            </p>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </React.Fragment>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8">
                                        <div className="text-gray-500">No cancellations found</div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                            </CardContent>
                        </Card>

            {/* Earnings Summary Section */}
            <Card>
                <CardHeader>
                    <CardTitle>Earnings Summary</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                        {/* Expected Earnings */}
                        <div className="text-center p-4">
                            <div className="text-sm text-gray-600 mb-2">Expected Earnings</div>
                            <div className="text-2xl font-bold text-gray-900">
                                {(() => {
                                    // Expected Earnings = Collected Amount + Pending Amount
                                    const collectedAmount = statistics?.totalEarnings || 0;
                                    const pendingAmount = statistics?.totalPendingAmount || 0;
                                    const expectedAmount = collectedAmount + pendingAmount;
                                    return formatINR(expectedAmount);
                                })()}
                            </div>
                        </div>
                        
                        {/* Collected Amount */}
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                            <div className="text-sm text-gray-600 mb-2">Collected Amount</div>
                            <div className="text-2xl font-bold text-green-600">
                                {formatINR(statistics?.totalEarnings || 0)}
                            </div>
                        </div>
                        
                        {/* Pending Amount */}
                        <div className="text-center p-4 bg-yellow-50 rounded-lg">
                            <div className="text-sm text-gray-600 mb-2">Pending Amount</div>
                            <div className="text-2xl font-bold text-yellow-600">
                                {formatINR(statistics?.totalPendingAmount || 0)}
                            </div>
                        </div>
                        
                        {/* Refund Amount */}
                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                            <div className="text-sm text-gray-600 mb-2">Refund Amount</div>
                            <div className="text-2xl font-bold text-blue-600">
                                {(() => {
                                    // Calculate total payback amount from cancellations
                                    const totalPaybackAmount = cancellations.reduce((sum, cancellation) => {
                                        return sum + (cancellation.paybackAmount || 0);
                                    }, 0);
                                    return formatINR(totalPaybackAmount);
                                })()}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>


            {/* Delete Confirmation Dialog */}
            {deleteDialog.isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <h3 className="text-lg font-semibold mb-4">
                            Confirm Delete
                        </h3>
                        <p className="text-gray-700 mb-6">
                            Are you sure you want to delete the booking for <strong>{deleteDialog.customerName}</strong>?
                            <br />
                            <span className="text-sm text-red-600 mt-2 block">
                                This action cannot be undone.
                            </span>
                        </p>
                        <div className="flex gap-3 justify-end">
                            <Button
                                variant="outline"
                                onClick={handleCancelDelete}
                                disabled={loading}
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleConfirmDelete}
                                disabled={loading}
                                className="bg-red-600 hover:bg-red-700 text-white"
                            >
                                {loading ? (
                                    <>
                                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2"></div>
                                        Deleting...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 className="h-4 w-4 mr-2" />
                                        Delete
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* TBR Edit Request Modal */}
            {isBatchView && (
                <TbrEditRequestModal
                    isOpen={showTbrEditModal}
                    onOpenChange={setShowTbrEditModal}
                    batchData={mainData}
                    onSuccess={() => {
                        // Optionally refresh data or show success message
                        console.log("TBR change request submitted successfully");
                    }}
                />
            )}
        </div>
    );
};

export default BookingDetails;



