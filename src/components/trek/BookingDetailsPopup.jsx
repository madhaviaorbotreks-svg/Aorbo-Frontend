import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { X, Users, Calendar, Phone, CreditCard, Clock, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { apiVendor } from "@/lib/api";

// Helper function to format currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

// Helper function to format date
const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Invalid date";

    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
};

// Helper function to format date and time
const formatDateTime = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Invalid date";

    return date.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
};

// Helper function to get payment status badge variant
const getPaymentStatusVariant = (status) => {
    switch (status) {
        case 'completed':
            return 'default'; // green
        case 'partial':
            return 'secondary'; // yellow
        case 'pending':
            return 'destructive'; // red
        case 'failed':
            return 'destructive';
        case 'refunded':
            return 'outline';
        default:
            return 'secondary';
    }
};

// Helper function to get booking status badge variant
const getBookingStatusVariant = (status) => {
    switch (status) {
        case 'confirmed':
            return 'default'; // green
        case 'pending':
            return 'secondary'; // yellow
        case 'cancelled':
            return 'destructive'; // red
        case 'completed':
            return 'outline';
        default:
            return 'secondary';
    }
};

const BookingDetailsPopup = ({ tbrId, isOpen, onClose }) => {
    const [bookingData, setBookingData] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && tbrId) {
            loadBookingDetails();
        }
    }, [isOpen, tbrId]);

    const loadBookingDetails = async () => {
        try {
            setLoading(true);
            const response = await apiVendor.getBookingDetailsByTBR(tbrId);

            if (response.success) {
                setBookingData(response.data);
            } else {
                throw new Error(response.message || "Failed to fetch booking details");
            }
        } catch (error) {
            toast.error("Failed to load booking details");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-7xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
                    <div className="flex items-center gap-3">
                        <Users className="h-6 w-6 text-blue-600" />
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">
                                Customer-wise booking details for TBR ID: {tbrId}
                            </h2>
                            {bookingData && (
                                <p className="text-sm text-gray-600 mt-1">
                                    <span className="font-medium">{bookingData.trekTitle}</span> - {formatDate(bookingData.departureDate)}
                                </p>
                            )}
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClose}
                        className="h-8 w-8 p-0"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>

                {/* Content */}
                <div className="p-6">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                            <p className="text-gray-600 ml-3">Loading booking details...</p>
                        </div>
                    ) : bookingData ? (
                        <div className="space-y-6">
                            {/* Summary Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                <Card>
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-2">
                                            <Users className="h-4 w-4 text-blue-600" />
                                            <div>
                                                <p className="text-sm text-gray-600">Total Bookings</p>
                                                <p className="text-lg font-semibold">{bookingData.totalBookings}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-green-600" />
                                            <div>
                                                <p className="text-sm text-gray-600">Departure</p>
                                                <p className="text-lg font-semibold">{formatDate(bookingData.departureDate)}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-orange-600" />
                                            <div>
                                                <p className="text-sm text-gray-600">Return</p>
                                                <p className="text-lg font-semibold">{formatDate(bookingData.arrivalDate)}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-2">
                                            <IndianRupee className="h-4 w-4 text-purple-600" />
                                            <div>
                                                <p className="text-sm text-gray-600">Total Revenue</p>
                                                <p className="text-lg font-semibold">
                                                    {formatCurrency(bookingData.customerBookings.reduce((sum, booking) => sum + booking.totalAmount, 0))}
                                                </p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-2">
                                            <X className="h-4 w-4 text-red-600" />
                                            <div>
                                                <p className="text-sm text-gray-600">Total Cancellations</p>
                                                <p className="text-lg font-semibold">{bookingData.totalCancellations || 0}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Bookings Table */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Users className="h-5 w-5" />
                                        Customer Booking Details
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {bookingData.customerBookings.length > 0 ? (
                                        <div className="overflow-x-auto">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead className="min-w-[150px]">Customer Name</TableHead>
                                                        <TableHead className="min-w-[120px]">Age / Gender</TableHead>
                                                        <TableHead className="min-w-[120px]">Contact</TableHead>
                                                        <TableHead className="w-[80px] text-center">Slots</TableHead>
                                                        <TableHead className="min-w-[100px]">Discount</TableHead>
                                                        <TableHead className="min-w-[120px]">Payment Status</TableHead>
                                                        <TableHead className="min-w-[120px] text-right">Paid / Total</TableHead>
                                                        <TableHead className="min-w-[100px] text-right">Remaining</TableHead>
                                                        <TableHead className="min-w-[140px]">Booking Time</TableHead>
                                                        <TableHead className="min-w-[100px]">Status</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {bookingData.customerBookings.map((booking, index) => (
                                                        <TableRow key={booking.bookingId}>
                                                            <TableCell>
                                                                <div className="font-medium">
                                                                    {booking.customerName}
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="text-sm">
                                                                    {booking.ageGender}
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex items-center gap-1 text-sm">
                                                                    <Phone className="h-3 w-3" />
                                                                    {booking.contact}
                                                                </div>
                                                            </TableCell>
                                                            <TableCell className="text-center">
                                                                <Badge variant="secondary" className="font-mono">
                                                                    {booking.slots}
                                                                </Badge>
                                                            </TableCell>
                                                            <TableCell>
                                                                {booking.hasDiscount ? (
                                                                    <div className="text-sm">
                                                                        <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                                                                            {formatCurrency(booking.totalDiscount)} OFF
                                                                        </Badge>
                                                                        {booking.couponCode && (
                                                                            <div className="text-xs text-gray-500 mt-1">
                                                                                {booking.couponCode}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-xs text-gray-400">No discount</span>
                                                                )}
                                                            </TableCell>
                                                            <TableCell>
                                                                <Badge variant={getPaymentStatusVariant(booking.paymentStatus)}>
                                                                    {booking.paymentStatus.charAt(0).toUpperCase() + booking.paymentStatus.slice(1)}
                                                                </Badge>
                                                            </TableCell>
                                                            <TableCell className="text-right">
                                                                <div className="text-sm">
                                                                    {booking.hasDiscount ? (
                                                                        <>
                                                                            <div className="text-gray-400 line-through text-xs">
                                                                                {formatCurrency(booking.originalPrice)}
                                                                            </div>
                                                                            <div className="font-medium text-green-600">
                                                                                {formatCurrency(booking.paidAmount)}
                                                                            </div>
                                                                            <div className="text-xs text-orange-600">
                                                                                -{formatCurrency(booking.totalDiscount)} off
                                                                            </div>
                                                                        </>
                                                                    ) : (
                                                                        <div className="font-medium text-green-600">
                                                                            {formatCurrency(booking.paidAmount)}
                                                                        </div>
                                                                    )}
                                                                    <div className="text-gray-500">
                                                                        / {formatCurrency(booking.totalAmount)}
                                                                    </div>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell className="text-right">
                                                                <div className={`text-sm font-medium ${booking.remainingAmount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                                                    {formatCurrency(booking.remainingAmount)}
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex items-center gap-1 text-xs text-gray-600">
                                                                    <Clock className="h-3 w-3" />
                                                                    {formatDateTime(booking.bookingTime)}
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                <Badge variant={getBookingStatusVariant(booking.bookingStatus)}>
                                                                    {booking.bookingStatus.charAt(0).toUpperCase() + booking.bookingStatus.slice(1)}
                                                                </Badge>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <Users className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                                            <p className="text-lg font-medium text-gray-500">
                                                No bookings found
                                            </p>
                                            <p className="text-sm text-gray-400">
                                                There are no customer bookings for this TBR yet.
                                            </p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <p className="text-gray-500">Failed to load booking details</p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
                    <Button variant="outline" onClick={onClose}>
                        Close
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default BookingDetailsPopup;