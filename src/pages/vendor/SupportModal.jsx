import React, { useEffect, useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import apiVendor from '../../lib/api';

// Issue types and their corresponding categories
const ISSUE_TYPE_CATEGORIES = {
    technical_issue: [
        "Portal Login Issue",
        "Technical Bug",
        "Website/App Not Loading",
        "Feature Not Working",
        "Data Sync Issue",
        "Performance Issue",
        "Mobile App Issue",
        "Browser Compatibility",
        "Others"
    ],
    accounts_issue: [
        "Payment Failure (UPI/Netbanking)",
        "GST Invoice Mismatch",
        "Payout Delay",
        "Wrong Amount Credited",
        "Refund Issue",
        "Commission Dispute",
        "Tax Related Query",
        "Others"
    ],
    booking_issue: [
        "Booking Cancellation",
        "Booking Modification",
        "Customer No-Show",
        "Overbooking",
        "Booking Details Incorrect",
        "Others"
    ],
    customer_complaint: [
        "drunken_driving",
        "rash_unsafe_driving",
        "sexual_harassment",
        "verbal_abuse_assault",
        "Misbehavior",
        "Service Quality Issue",
        "Others"
    ],
    logistics_issue: [
        "Delivery Delay (Logistics)",
        "Equipment Not Delivered",
        "Wrong Items Delivered",
        "Damaged Goods",
        "Others"
    ],
    general_query: [
        "How to Use Platform",
        "Feature Request",
        "Documentation Query",
        "Training Request",
        "Others"
    ]
};

// Issue type options
const ISSUE_TYPES = [
    { value: "technical_issue", label: "Technical Issue" },
    { value: "accounts_issue", label: "Accounts & Payment" },
    { value: "booking_issue", label: "Booking Management" },
    { value: "customer_complaint", label: "Customer Complaint" },
    { value: "logistics_issue", label: "Logistics & Delivery" },
    { value: "general_query", label: "General Query" }
];


const SupportModal = ({ isOpen, onClose, onSubmit, name, email, phone, supportSource }) => {
    const [formData, setFormData] = useState({
        name: name,
        email: email,
        phone_number: phone,
        booking_id: '',
        issue_type: '',
        issue_category: '',
        description: '',
        source: 'email',
    });
    const [bookings, setBookings] = useState([]);
    const [loadingBookings, setLoadingBookings] = useState(false);
    const [loading, setLoading] = useState(false);
    const resetForm = () => {
        setFormData({
            name: name || '',
            email: email || '',
            phone_number: phone || '',
            booking_id: '',
            issue_type: '',
            issue_category: '',
            description: '',
            source: 'email',
        });
    };

    // Get available categories based on selected issue type
    const getAvailableCategories = () => {
        if (!formData.issue_type) return [];
        return ISSUE_TYPE_CATEGORIES[formData.issue_type] || [];
    };

    // Handle issue type change - reset category when type changes
    const handleIssueTypeChange = (value) => {
        setFormData({ 
            ...formData, 
            issue_type: value,
            issue_category: '' // Reset category when type changes
        });
    };
    useEffect(() => {
        if (isOpen) {
            fetchBookings();
        }
    }, [isOpen]);

    const fetchBookings = async () => {
        setLoadingBookings(true);
        try {
            const response = await apiVendor.getBookings();
            setBookings(response?.bookings || []);
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoadingBookings(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onSubmit(formData);
            toast.success('Ticket created successfully!');
            resetForm();
            onClose();
        } catch (error) {
            console.error('Submit error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 rounded-2xl shadow-2xl">
                <DialogHeader className="p-6 border-b border-slate-200">
                    <div className="flex justify-between items-center">
                        <DialogTitle className="text-2xl font-bold text-slate-800">
                            Create Support Ticket
                        </DialogTitle>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="name">Name *</Label>
                            <Input
                                id="name"
                                value={name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                                disabled
                            />
                        </div>

                        <div>
                            <Label htmlFor="email">Email *</Label>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                                disabled
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="phone_number">Phone Number</Label>
                            <Input
                                id="phone_number"
                                value={phone}
                                onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                                disabled
                            />
                        </div>

                        <div>
                            <Label htmlFor="booking_id">Booking ID / TBR ID *</Label>
                            <Select
                                value={formData.booking_id}
                                onValueChange={(value) => setFormData({ ...formData, booking_id: value })}
                                required
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder={loadingBookings ? "Loading bookings..." : "Select Booking ID"} />
                                </SelectTrigger>
                                <SelectContent className="max-h-60 overflow-y-auto">
                                    {bookings.map((booking) => (
                                        <SelectItem key={booking.id} value={booking.id.toString()}>
                                            <div className="flex flex-col space-y-1 ">
                                                <span className="font-medium text-sm">#{booking.id} - {booking.trek.title}</span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="issue_type">Issue Type *</Label>
                            <Select 
                                value={formData.issue_type} 
                                onValueChange={handleIssueTypeChange}
                                required
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select issue type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {ISSUE_TYPES.map((type) => (
                                        <SelectItem key={type.value} value={type.value}>
                                            {type.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="issue_category">Issue Category *</Label>
                            <Select 
                                value={formData.issue_category} 
                                onValueChange={(value) => setFormData({ ...formData, issue_category: value })} 
                                required
                                disabled={!formData.issue_type}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder={
                                        !formData.issue_type 
                                            ? "Select issue type first" 
                                            : "Select issue category"
                                    } />
                                </SelectTrigger>
                                <SelectContent>
                                    {getAvailableCategories().map((category) => (
                                        <SelectItem key={category} value={category}>
                                            {category}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div>
                        <Label htmlFor="description">Description *</Label>
                        <Textarea
                            id="description"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows={4}
                            className="min-h-[100px]"
                            required
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? 'Submitting...' : 'Create Ticket'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default SupportModal;
