import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
    AlertCircle
} from "lucide-react";
import { formatINR } from "@/lib/currency";
import { formatDateSafe } from "@/lib/date-utils";
import { apiVendor } from "@/lib/api";
import { DashboardHeader } from "@/components/ui/dashboard-header";

const BookingDetails = () => {
    const { id, batchId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isBatchView, setIsBatchView] = useState(false);

    useEffect(() => {
        fetchDetails();
    }, [id, batchId]);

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
                <DashboardHeader
                    title={isBatchView ? "Batch Details" : "Booking Details"}
                    description="Loading information..."
                />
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
                <DashboardHeader
                    title={isBatchView ? "Batch Details" : "Booking Details"}
                    description="Error loading information"
                />
                <Card>
                    <CardContent className="p-8 text-center">
                        <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading {isBatchView ? "Batch" : "Booking"}</h3>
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
                <DashboardHeader
                    title={isBatchView ? "Batch Details" : "Booking Details"}
                    description={isBatchView ? "Batch not found" : "Booking not found"}
                />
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

    return (
        <div className="space-y-6">
            <DashboardHeader
                title={isBatchView ? "Batch Details" : "Booking Details"}
                description={isBatchView ? 
                    `Batch: ${batchId || id} - ${bookings?.length || 0} bookings` : 
                    `Booking ID: ${mainData?.id || id}`
                }
            />

            {/* Back Button */}
            <div className="flex items-center">
                <Button onClick={() => navigate(-1)} variant="outline" size="sm">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Bookings
                </Button>
            </div>

            {isBatchView && statistics && (
                <Card>
                    <CardHeader>
                        <CardTitle>Batch Statistics</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="text-center">
                                <div className="text-2xl font-bold">{statistics.totalBookings}</div>
                                <div className="text-sm text-gray-500">Total Bookings</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-600">{statistics.confirmed}</div>
                                <div className="text-sm text-gray-500">Confirmed</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-blue-600">{statistics.fullPaid}</div>
                                <div className="text-sm text-gray-500">Fully Paid</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold">{formatINR(statistics.actualRevenue)}</div>
                                <div className="text-sm text-gray-500">Revenue</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Information */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Trek/Batch Information */}
                    {mainData?.trek && (
                        <Card>
                            <CardHeader>
                                <CardTitle>
                                    {isBatchView ? "Batch & Trek Information" : "Trek Information"}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h4 className="font-semibold text-gray-900 mb-2">
                                        {mainData.trek.title}
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {isBatchView && (
                                            <>
                                                <div className="flex items-center space-x-3">
                                                    <Calendar className="h-5 w-5 text-gray-400" />
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-900">Start Date</p>
                                                        <p className="text-sm text-gray-600">
                                                            {formatDateSafe(mainData.start_date)}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center space-x-3">
                                                    <Calendar className="h-5 w-5 text-gray-400" />
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-900">End Date</p>
                                                        <p className="text-sm text-gray-600">
                                                            {formatDateSafe(mainData.end_date)}
                                                        </p>
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                        <div className="flex items-center space-x-3">
                                            <Clock className="h-5 w-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">Duration</p>
                                                <p className="text-sm text-gray-600">
                                                    {mainData.trek.duration_days || "N/A"} days
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <Users className="h-5 w-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">Capacity</p>
                                                <p className="text-sm text-gray-600">
                                                    {isBatchView ? mainData.capacity : mainData.trek.max_participants || "N/A"} people
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Bookings List for Batch View */}
                    {isBatchView && bookings.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Bookings ({bookings.length})</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {bookings.map((booking) => (
                                        <div key={booking.id} className="border rounded-lg p-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium">Booking #{booking.id}</span>
                                                    <div className="flex gap-1">
                                                        {getStatusBadge(booking.status)}
                                                        {getPaymentStatusBadge(booking.payment_status)}
                                                    </div>
                                                </div>
                                                <span className="text-sm text-gray-500">
                                                    {formatDateSafe(booking.created_at)}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                                <div>
                                                    <span className="text-gray-500">Customer:</span>
                                                    <span className="ml-1 font-medium">
                                                        {booking.customer?.name || "N/A"}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="text-gray-500">Amount:</span>
                                                    <span className="ml-1 font-medium">
                                                        {formatINR(booking.final_amount)}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="text-gray-500">Travelers:</span>
                                                    <span className="ml-1 font-medium">
                                                        {booking.total_travelers || 1}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Individual Booking Overview */}
                    {!isBatchView && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <span>Booking Overview</span>
                                    <div className="flex gap-2">
                                        {getStatusBadge(mainData.status)}
                                        {getPaymentStatusBadge(mainData.payment_status)}
                                    </div>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex items-center space-x-3">
                                        <Calendar className="h-5 w-5 text-gray-400" />
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">Booking Date</p>
                                            <p className="text-sm text-gray-600">
                                                {formatDateSafe(mainData.created_at)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <Users className="h-5 w-5 text-gray-400" />
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">Travelers</p>
                                            <p className="text-sm text-gray-600">
                                                {mainData.total_travelers || 1} person(s)
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <DollarSign className="h-5 w-5 text-gray-400" />
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">Total Amount</p>
                                            <p className="text-sm text-gray-600">
                                                {formatINR(mainData.total_amount)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <CreditCard className="h-5 w-5 text-gray-400" />
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">Final Amount</p>
                                            <p className="text-sm text-gray-600">
                                                {formatINR(mainData.final_amount)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Right Sidebar */}
                <div className="space-y-6">
                    {/* Customer Information for Individual Booking */}
                    {!isBatchView && mainData?.customer && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Customer Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center space-x-3">
                                    <User className="h-5 w-5 text-gray-400" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">Name</p>
                                        <p className="text-sm text-gray-600">
                                            {mainData.customer.name}
                                        </p>
                                    </div>
                                </div>
                                {mainData.customer.email && (
                                    <div className="flex items-center space-x-3">
                                        <Mail className="h-5 w-5 text-gray-400" />
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">Email</p>
                                            <p className="text-sm text-gray-600">
                                                {mainData.customer.email}
                                            </p>
                                        </div>
                                    </div>
                                )}
                                {mainData.customer.phone && (
                                    <div className="flex items-center space-x-3">
                                        <Phone className="h-5 w-5 text-gray-400" />
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">Phone</p>
                                            <p className="text-sm text-gray-600">
                                                {mainData.customer.phone}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    {/* Payment Details for Individual Booking */}
                    {!isBatchView && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Payment Details</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Total Amount:</span>
                                        <span className="text-sm font-medium">{formatINR(mainData.total_amount)}</span>
                                    </div>
                                    {mainData.discount_amount > 0 && (
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-600">Discount:</span>
                                            <span className="text-sm font-medium text-green-600">
                                                -{formatINR(mainData.discount_amount)}
                                            </span>
                                        </div>
                                    )}
                                    <Separator />
                                    <div className="flex justify-between">
                                        <span className="text-sm font-medium text-gray-900">Final Amount:</span>
                                        <span className="text-sm font-bold">{formatINR(mainData.final_amount)}</span>
                                    </div>
                                    {mainData.advance_amount > 0 && (
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-600">Advance Paid:</span>
                                            <span className="text-sm font-medium">{formatINR(mainData.advance_amount)}</span>
                                        </div>
                                    )}
                                    {mainData.remaining_amount > 0 && (
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-600">Remaining:</span>
                                            <span className="text-sm font-medium text-orange-600">
                                                {formatINR(mainData.remaining_amount)}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Special Requests for Individual Booking */}
                    {!isBatchView && mainData?.special_requests && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Special Requests</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-gray-600">
                                    {mainData.special_requests}
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BookingDetails;



