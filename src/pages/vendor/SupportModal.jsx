import React, { useState } from 'react';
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

const SupportModal = ({ isOpen, onClose, onSubmit }) => {
    const [formData, setFormData] = useState({
        name: '',
        phone_number: '',
        email: '',
        booking_id: '',
        issue_type: 'accommodation_issue',
        issue_category: 'drunken_driving',
        description: '',
        priority: 'medium',
        status: 'pending',
        source: 'email',
        sla: '',
        resolved_at: '',
        reason: '',
    });
    const [loading, setLoading] = useState(false);
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onSubmit(formData);
            toast.success('Ticket created successfully!')
            onClose();
        } catch (error) {
            console.error('Submit error:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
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
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <Label htmlFor="phone_number">Phone Number</Label>
                            <Input
                                id="phone_number"
                                value={formData.phone_number}
                                onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="email">Email *</Label>
                            <Input
                                id="email"
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>
                        
                        <div>
                            <Label htmlFor="booking_id">Booking ID / TIN *</Label>
                            <Input
                                id="booking_id"
                                value={formData.booking_id}
                                onChange={(e) => setFormData({ ...formData, booking_id: e.target.value })}
                                required
                            />
                        </div>
                 
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <Label htmlFor="sla">SLA</Label>
                            <Input
                                id="sla"
                                placeholder="e.g., 24 hours"
                                value={formData.sla}
                                onChange={(e) => setFormData({ ...formData, sla: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label htmlFor="resolved_at">Resolved At</Label>
                            <Input
                                id="resolved_at"
                                type="datetime-local"
                                value={formData.resolved_at}
                                onChange={(e) => setFormData({ ...formData, resolved_at: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label htmlFor="reason">Reason</Label>
                            <Input
                                id="reason"
                                placeholder="Resolution reason"
                                value={formData.reason}
                                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <Label htmlFor="issue_type">Issue Type *</Label>
                            <Select value={formData.issue_type} onValueChange={(value) => setFormData({ ...formData, issue_type: value })}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select issue type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="accommodation_issue">Accommodation Issue</SelectItem>
                                    <SelectItem value="trek_services_issue">Trek Services Issue</SelectItem>
                                    <SelectItem value="transportation_issue">Transportation Issue</SelectItem>
                                    <SelectItem value="technical_issue">Technical Issue</SelectItem>
                                    <SelectItem value="accounts_issue">Accounts Issue</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="issue_category">Issue Category *</Label>
                            <Select value={formData.issue_category} onValueChange={(value) => setFormData({ ...formData, issue_category: value })}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="drunken_driving">Drunken Driving</SelectItem>
                                    <SelectItem value="rash_unsafe_driving">Rash Unsafe Driving</SelectItem>
                                    <SelectItem value="sexual_harassment">Sexual Harassment</SelectItem>
                                    <SelectItem value="verbal_abuse_assault">Verbal Abuse/Assault</SelectItem>
                                    <SelectItem value="others">Others</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="priority">Priority *</Label>
                            <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select priority" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="low">Low</SelectItem>
                                    <SelectItem value="medium">Medium</SelectItem>
                                    <SelectItem value="high">High</SelectItem>
                                    <SelectItem value="urgent">Urgent</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="status">Status *</Label>
                            <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="open">Open</SelectItem>
                                    <SelectItem value="in_progress">In Progress</SelectItem>
                                    <SelectItem value="resolved">Resolved</SelectItem>
                                    <SelectItem value="closed">Closed</SelectItem>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="escalated">Escalated</SelectItem>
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
                            onClick={onClose}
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
