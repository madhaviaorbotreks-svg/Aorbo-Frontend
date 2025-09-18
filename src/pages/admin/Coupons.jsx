import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiAdmin } from "@/lib/api";
import { Search, Filter, CheckCircle, XCircle, Eye, MoreHorizontal, Calendar, Percent, DollarSign, Building2, User, FileText } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { TermsAndConditionsDisplay } from "@/components/coupons/TermsAndConditionsDisplay";

const AdminCoupons = () => {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({});
    const [filters, setFilters] = useState({
        search: "",
        status: "all",
        approval_status: "all",
        vendor_id: ""
    });
    const [pagination, setPagination] = useState({
        current_page: 1,
        total_pages: 1,
        total_items: 0,
        items_per_page: 10
    });
    const [selectedCoupon, setSelectedCoupon] = useState(null);
    const [actionModal, setActionModal] = useState({ open: false, action: "", coupon: null });
    const [adminNotes, setAdminNotes] = useState("");
    const { toast } = useToast();

    useEffect(() => {
        fetchCoupons();
        fetchStats();
    }, [filters, pagination.current_page]);

    const fetchCoupons = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                page: pagination.current_page,
                limit: pagination.items_per_page,
                ...Object.fromEntries(
                    Object.entries(filters).filter(([key, value]) => 
                        value && value !== "all" && value !== ""
                    )
                )
            });
            
            const response = await apiAdmin.get(`/api/admin/coupons?${params}`);
            if (response.success) {
                setCoupons(response.data.coupons);
                setPagination(response.data.pagination);
            }
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to fetch coupons",
                variant: "destructive"
            });
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await apiAdmin.get("/api/admin/coupons/stats");
            if (response.success) {
                setStats(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch stats:", error);
        }
    };

    const handleApprove = async () => {
        try {
            const response = await apiAdmin.patch(`/api/admin/coupons/${actionModal.coupon.id}/approve`, {
                admin_notes: adminNotes
            });
            
            if (response.success) {
                toast({
                    title: "Success",
                    description: "Coupon approved successfully"
                });
                setActionModal({ open: false, action: "", coupon: null });
                setAdminNotes("");
                fetchCoupons();
                fetchStats();
            }
        } catch (error) {
            toast({
                title: "Error",
                description: error.message || "Failed to approve coupon",
                variant: "destructive"
            });
        }
    };

    const handleReject = async () => {
        try {
            const response = await apiAdmin.patch(`/api/admin/coupons/${actionModal.coupon.id}/reject`, {
                admin_notes: adminNotes
            });
            
            if (response.success) {
                toast({
                    title: "Success",
                    description: "Coupon rejected successfully"
                });
                setActionModal({ open: false, action: "", coupon: null });
                setAdminNotes("");
                fetchCoupons();
                fetchStats();
            }
        } catch (error) {
            toast({
                title: "Error",
                description: error.message || "Failed to reject coupon",
                variant: "destructive"
            });
        }
    };

    const handleStatusChange = async (couponId, newStatus) => {
        try {
            const response = await apiAdmin.patch(`/api/admin/coupons/${couponId}/status`, {
                status: newStatus
            });
            
            if (response.success) {
                toast({
                    title: "Success",
                    description: `Coupon status updated to ${newStatus}`
                });
                fetchCoupons();
            }
        } catch (error) {
            toast({
                title: "Error",
                description: error.message || "Failed to update coupon status",
                variant: "destructive"
            });
        }
    };

    const getApprovalStatusBadge = (status) => {
        const variants = {
            pending: "secondary",
            approved: "default",
            rejected: "destructive"
        };
        
        const colors = {
            pending: "bg-yellow-100 text-yellow-800",
            approved: "bg-green-100 text-green-800",
            rejected: "bg-red-100 text-red-800"
        };

        return (
            <Badge className={colors[status]} variant={variants[status]}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
        );
    };

    const getStatusBadge = (status) => {
        const colors = {
            active: "bg-green-100 text-green-800",
            inactive: "bg-gray-100 text-gray-800",
            expired: "bg-red-100 text-red-800"
        };

        return (
            <Badge className={colors[status]}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
        );
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Coupon Management</h1>
                <div className="flex gap-2">
                    <Button onClick={fetchCoupons} variant="outline">
                        <Filter className="h-4 w-4 mr-2" />
                        Refresh
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Coupons</p>
                                <p className="text-2xl font-bold">{stats.total_coupons || 0}</p>
                            </div>
                            <Percent className="h-8 w-8 text-blue-600" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Pending</p>
                                <p className="text-2xl font-bold text-yellow-600">{stats.approval_status?.pending || 0}</p>
                            </div>
                            <Calendar className="h-8 w-8 text-yellow-600" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Approved</p>
                                <p className="text-2xl font-bold text-green-600">{stats.approval_status?.approved || 0}</p>
                            </div>
                            <CheckCircle className="h-8 w-8 text-green-600" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Rejected</p>
                                <p className="text-2xl font-bold text-red-600">{stats.approval_status?.rejected || 0}</p>
                            </div>
                            <XCircle className="h-8 w-8 text-red-600" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <Label htmlFor="search">Search</Label>
                            <Input
                                id="search"
                                placeholder="Search coupons..."
                                value={filters.search}
                                onChange={(e) => setFilters({...filters, search: e.target.value})}
                            />
                        </div>
                        <div>
                            <Label htmlFor="status">Status</Label>
                            <Select value={filters.status || "all"} onValueChange={(value) => setFilters({...filters, status: value === "all" ? "" : value})}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                    <SelectItem value="expired">Expired</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="approval_status">Approval Status</Label>
                            <Select value={filters.approval_status || "all"} onValueChange={(value) => setFilters({...filters, approval_status: value === "all" ? "" : value})}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Approval Statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Approval Statuses</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="approved">Approved</SelectItem>
                                    <SelectItem value="rejected">Rejected</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-end">
                            <Button onClick={() => setFilters({search: "", status: "all", approval_status: "all", vendor_id: ""})} variant="outline" className="w-full">
                                Clear Filters
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Coupons Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Coupons ({pagination.total_items})</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-8">Loading...</div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Code</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Vendor</TableHead>
                                    <TableHead>Discount</TableHead>
                                    <TableHead>Validity</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Approval</TableHead>
                                    <TableHead>T&C</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {coupons.map((coupon) => (
                                    <TableRow key={coupon.id}>
                                        <TableCell className="font-medium">
                                            <div className="flex flex-col">
                                                <span className="font-mono text-sm font-medium">{coupon.code}</span>
                                                {coupon.title && coupon.title !== coupon.code && (
                                                    <span className="text-xs text-muted-foreground">{coupon.title}</span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="max-w-xs truncate">{coupon.description}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Building2 className="h-4 w-4" />
                                                <div>
                                                    <p className="font-medium">{coupon.vendor?.business_name || 'N/A'}</p>
                                                    <p className="text-sm text-gray-500">{coupon.vendor?.user?.name || 'N/A'}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <div className="flex items-center gap-1">
                                                    {coupon.discount_type === 'percentage' ? (
                                                        <Percent className="h-4 w-4" />
                                                    ) : (
                                                        <DollarSign className="h-4 w-4" />
                                                    )}
                                                    <span className="font-medium">
                                                        {coupon.discount_type === 'percentage' 
                                                            ? `${coupon.discount_value}%` 
                                                            : formatCurrency(coupon.discount_value)
                                                        }
                                                    </span>
                                                </div>
                                                <Badge variant="outline" className="text-xs">
                                                    {coupon.discount_type === 'percentage' ? 'Percentage' : 'Fixed Amount'}
                                                </Badge>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm">
                                                <p>From: {formatDate(coupon.valid_from)}</p>
                                                <p>Until: {formatDate(coupon.valid_until)}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell>{getStatusBadge(coupon.status)}</TableCell>
                                        <TableCell>{getApprovalStatusBadge(coupon.approval_status)}</TableCell>
                                        <TableCell>
                                            {coupon.terms_and_conditions ? (
                                                <Badge variant="outline" className="text-green-600 border-green-600">
                                                    <FileText className="h-3 w-3 mr-1" />
                                                    Yes
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline" className="text-gray-500 border-gray-300">
                                                    No
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="sm">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent>
                                                    <DropdownMenuItem onClick={() => setActionModal({open: true, action: "view", coupon})}>
                                                        <Eye className="h-4 w-4 mr-2" />
                                                        View Details
                                                    </DropdownMenuItem>
                                                    {coupon.approval_status === 'pending' && (
                                                        <>
                                                            <DropdownMenuItem onClick={() => setActionModal({open: true, action: "approve", coupon})}>
                                                                <CheckCircle className="h-4 w-4 mr-2" />
                                                                Approve
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem onClick={() => setActionModal({open: true, action: "reject", coupon})}>
                                                                <XCircle className="h-4 w-4 mr-2" />
                                                                Reject
                                                            </DropdownMenuItem>
                                                        </>
                                                    )}
                                                    {coupon.approval_status === 'approved' && (
                                                        <>
                                                            <DropdownMenuItem onClick={() => handleStatusChange(coupon.id, 'inactive')}>
                                                                Deactivate
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem onClick={() => handleStatusChange(coupon.id, 'expired')}>
                                                                Mark Expired
                                                            </DropdownMenuItem>
                                                        </>
                                                    )}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* Action Modal */}
            <Dialog open={actionModal.open} onOpenChange={(open) => setActionModal({open, action: "", coupon: null})}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {actionModal.action === 'view' && 'Coupon Details'}
                            {actionModal.action === 'approve' && 'Approve Coupon'}
                            {actionModal.action === 'reject' && 'Reject Coupon'}
                        </DialogTitle>
                        <DialogDescription>
                            {actionModal.action === 'view' && 'View detailed information about this coupon'}
                            {actionModal.action === 'approve' && 'Approve this coupon for use by customers'}
                            {actionModal.action === 'reject' && 'Reject this coupon request'}
                        </DialogDescription>
                    </DialogHeader>
                    
                    {actionModal.coupon && (
                        <div className="space-y-4">
                            {actionModal.action === 'view' && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label>Coupon Code</Label>
                                            <div className="flex flex-col">
                                                <span className="font-mono text-sm font-medium">{actionModal.coupon.code}</span>
                                                {actionModal.coupon.title && actionModal.coupon.title !== actionModal.coupon.code && (
                                                    <span className="text-xs text-muted-foreground">{actionModal.coupon.title}</span>
                                                )}
                                            </div>
                                        </div>
                                        <div>
                                            <Label>Status</Label>
                                            <div>{getStatusBadge(actionModal.coupon.status)}</div>
                                        </div>
                                        <div>
                                            <Label>Approval Status</Label>
                                            <div>{getApprovalStatusBadge(actionModal.coupon.approval_status)}</div>
                                        </div>
                                        <div>
                                            <Label>Discount Type</Label>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="outline">
                                                    {actionModal.coupon.discount_type === 'percentage' ? 'Percentage' : 'Fixed Amount'}
                                                </Badge>
                                                {actionModal.coupon.discount_type === 'percentage' ? (
                                                    <Percent className="h-4 w-4 text-blue-600" />
                                                ) : (
                                                    <DollarSign className="h-4 w-4 text-green-600" />
                                                )}
                                            </div>
                                        </div>
                                        <div>
                                            <Label>Discount Value</Label>
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg font-semibold">
                                                    {actionModal.coupon.discount_type === 'percentage' 
                                                        ? `${actionModal.coupon.discount_value}%` 
                                                        : formatCurrency(actionModal.coupon.discount_value)
                                                    }
                                                </span>
                                                <span className="text-sm text-gray-500">
                                                    {actionModal.coupon.discount_type === 'percentage' 
                                                        ? 'off total amount' 
                                                        : 'discount'
                                                    }
                                                </span>
                                            </div>
                                        </div>
                                        <div>
                                            <Label>Current Uses</Label>
                                            <p>{actionModal.coupon.current_uses} / {actionModal.coupon.max_uses || '∞'}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <Label>Description</Label>
                                        <p>{actionModal.coupon.description}</p>
                                    </div>
                                    {actionModal.coupon.terms_and_conditions && actionModal.coupon.terms_and_conditions.length > 0 && (
                                        <div>
                                            <Label>Terms and Conditions</Label>
                                            <div className="bg-gray-50 p-3 rounded border">
                                                <TermsAndConditionsDisplay terms={actionModal.coupon.terms_and_conditions} />
                                            </div>
                                        </div>
                                    )}
                                    <div>
                                        <Label>Validity Period</Label>
                                        <p>From: {formatDate(actionModal.coupon.valid_from)}</p>
                                        <p>Until: {formatDate(actionModal.coupon.valid_until)}</p>
                                    </div>
                                    <div>
                                        <Label>Vendor Information</Label>
                                        <div className="bg-gray-50 p-3 rounded">
                                            <p><strong>Business:</strong> {actionModal.coupon.vendor?.business_name || 'N/A'}</p>
                                            <p><strong>Contact:</strong> {actionModal.coupon.vendor?.user?.name || 'N/A'}</p>
                                            <p><strong>Email:</strong> {actionModal.coupon.vendor?.user?.email || 'N/A'}</p>
                                        </div>
                                    </div>
                                    {actionModal.coupon.admin_notes && (
                                        <div>
                                            <Label>Admin Notes</Label>
                                            <p className="bg-yellow-50 p-3 rounded">{actionModal.coupon.admin_notes}</p>
                                        </div>
                                    )}
                                </div>
                            )}
                            
                            {(actionModal.action === 'approve' || actionModal.action === 'reject') && (
                                <div>
                                    <Label htmlFor="admin_notes">
                                        Admin Notes {actionModal.action === 'reject' && '*'}
                                    </Label>
                                    <Textarea
                                        id="admin_notes"
                                        placeholder={actionModal.action === 'approve' ? 'Optional notes for approval...' : 'Required reason for rejection...'}
                                        value={adminNotes}
                                        onChange={(e) => setAdminNotes(e.target.value)}
                                        className="mt-1"
                                    />
                                </div>
                            )}
                        </div>
                    )}
                    
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setActionModal({open: false, action: "", coupon: null})}>
                            {actionModal.action === 'view' ? 'Close' : 'Cancel'}
                        </Button>
                        {actionModal.action === 'approve' && (
                            <Button onClick={handleApprove}>
                                Approve Coupon
                            </Button>
                        )}
                        {actionModal.action === 'reject' && (
                            <Button onClick={handleReject} variant="destructive" disabled={!adminNotes.trim()}>
                                Reject Coupon
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminCoupons;
