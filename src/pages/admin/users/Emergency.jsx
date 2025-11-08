import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiAdmin } from "@/lib/api";
import { Search, Phone, User, Users, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";

const AdminUserEmergency = () => {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({});
    const [searchTerm, setSearchTerm] = useState("");
    const [pagination, setPagination] = useState({
        current_page: 1,
        total_pages: 1,
        total_items: 0,
        items_per_page: 10
    });
    const [selectedContact, setSelectedContact] = useState(null);
    const [viewDetailsModal, setViewDetailsModal] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        fetchContacts();
        fetchStats();
    }, [pagination.current_page, searchTerm]);

    const fetchContacts = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                page: pagination.current_page,
                limit: pagination.items_per_page,
            });

            if (searchTerm) {
                params.append("search", searchTerm);
            }

            const response = await apiAdmin.get(`/api/admin/emergency-contacts?${params}`);
            if (response.success) {
                setContacts(response.data.contacts);
                setPagination(response.data.pagination);
            }
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to fetch emergency contacts",
                variant: "destructive"
            });
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await apiAdmin.get("/api/admin/emergency-contacts/stats");
            if (response.success) {
                setStats(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch stats:", error);
        }
    };

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
        setPagination(prev => ({ ...prev, current_page: 1 }));
    };

    const handleViewDetails = (contact) => {
        setSelectedContact(contact);
        setViewDetailsModal(true);
    };

    // Group contacts by customer
    const groupedContacts = contacts.reduce((acc, contact) => {
        const customerId = contact.customer_id;
        if (!acc[customerId]) {
            acc[customerId] = {
                customer: contact.customer,
                contacts: []
            };
        }
        acc[customerId].contacts.push(contact);
        return acc;
    }, {});

    const getPriorityBadge = (priority) => {
        const colors = {
            1: "bg-red-100 text-red-800 border-red-200",
            2: "bg-yellow-100 text-yellow-800 border-yellow-200",
            3: "bg-blue-100 text-blue-800 border-blue-200"
        };
        const labels = {
            1: "Primary",
            2: "Secondary",
            3: "Tertiary"
        };
        return (
            <Badge variant="outline" className={colors[priority] || "bg-gray-100 text-gray-800"}>
                {labels[priority] || `Priority ${priority}`}
            </Badge>
        );
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold mb-2">Emergency Contact Management</h1>
                <p className="text-gray-500">View and manage customer emergency contacts</p>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Total Contacts</p>
                                <p className="text-2xl font-bold">{stats.total_contacts || 0}</p>
                            </div>
                            <Phone className="h-8 w-8 text-blue-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Customers with Contacts</p>
                                <p className="text-2xl font-bold">{stats.customers_with_contacts || 0}</p>
                            </div>
                            <Users className="h-8 w-8 text-green-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Total Customers</p>
                                <p className="text-2xl font-bold">{stats.total_customers || 0}</p>
                            </div>
                            <User className="h-8 w-8 text-purple-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Without Contacts</p>
                                <p className="text-2xl font-bold">{stats.customers_without_contacts || 0}</p>
                            </div>
                            <AlertCircle className="h-8 w-8 text-orange-500" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search and Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <Input
                                placeholder="Search by contact name, phone, or customer..."
                                value={searchTerm}
                                onChange={handleSearch}
                                className="pl-10"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Emergency Contacts Grid */}
            <Card>
                <CardHeader>
                    <CardTitle>All Customer Emergency Contacts</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-8">
                            <p className="text-gray-500">Loading...</p>
                        </div>
                    ) : contacts.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-gray-500">No emergency contacts found</p>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {Object.entries(groupedContacts).map(([customerId, data]) => (
                                    <Card key={customerId} className="hover:shadow-md transition-shadow">
                                        <CardContent className="p-6">
                                            {/* Customer Info Header */}
                                            <div className="mb-4 pb-4 border-b">
                                                <h3 className="font-semibold text-lg">{data.customer?.name || "Unknown Customer"}</h3>
                                                <p className="text-sm text-gray-500">{data.customer?.phone || "No phone"}</p>
                                            </div>

                                            {/* Emergency Contacts Count */}
                                            <div className="mb-3">
                                                <p className="text-sm font-medium text-gray-700">
                                                    Emergency Contacts ({data.contacts.length}/3):
                                                </p>
                                            </div>

                                            {/* All Contact Cards for this customer */}
                                            <div className="space-y-2">
                                                {data.contacts.map((contact) => (
                                                    <div key={contact.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                        <div className="flex items-center gap-3">
                                                            {/* Initial Circle */}
                                                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                                                                <span className="text-blue-700 font-semibold text-lg">
                                                                    {contact.name.charAt(0).toUpperCase()}
                                                                </span>
                                                            </div>

                                                            {/* Contact Info */}
                                                            <div>
                                                                <p className="font-medium">{contact.name}</p>
                                                                <p className="text-sm text-gray-600">{contact.phone}</p>
                                                                {contact.relationship && (
                                                                    <p className="text-xs text-gray-500">{contact.relationship}</p>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Priority Badge */}
                                                        <div className="flex flex-col items-end gap-2">
                                                            {getPriorityBadge(contact.priority)}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* View Details Button */}
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="w-full mt-3"
                                                onClick={() => handleViewDetails(data.contacts[0])}
                                            >
                                                View Customer Details
                                            </Button>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>

                            {/* Pagination */}
                            <div className="flex items-center justify-between mt-6 pt-4 border-t">
                                <p className="text-sm text-gray-500">
                                    Showing {Object.keys(groupedContacts).length} customer{Object.keys(groupedContacts).length !== 1 ? 's' : ''} with emergency contacts
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPagination(prev => ({ ...prev, current_page: prev.current_page - 1 }))}
                                        disabled={pagination.current_page === 1}
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPagination(prev => ({ ...prev, current_page: prev.current_page + 1 }))}
                                        disabled={pagination.current_page >= pagination.total_pages}
                                    >
                                        Next
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>

            {/* View Details Modal */}
            <Dialog open={viewDetailsModal} onOpenChange={setViewDetailsModal}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Emergency Contact Details</DialogTitle>
                        <DialogDescription>
                            Complete information about this emergency contact
                        </DialogDescription>
                    </DialogHeader>
                    {selectedContact && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-gray-500">Contact Name</Label>
                                    <p className="font-medium">{selectedContact.name}</p>
                                </div>
                                <div>
                                    <Label className="text-gray-500">Phone Number</Label>
                                    <p className="font-medium">{selectedContact.phone}</p>
                                </div>
                                <div>
                                    <Label className="text-gray-500">Relationship</Label>
                                    <p className="font-medium">{selectedContact.relationship || "Not specified"}</p>
                                </div>
                                <div>
                                    <Label className="text-gray-500">Priority</Label>
                                    <div className="mt-1">
                                        {getPriorityBadge(selectedContact.priority)}
                                    </div>
                                </div>
                            </div>

                            <hr />

                            <div>
                                <h3 className="font-semibold mb-2">Customer Information</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label className="text-gray-500">Customer Name</Label>
                                        <p className="font-medium">{selectedContact.customer?.name || "N/A"}</p>
                                    </div>
                                    <div>
                                        <Label className="text-gray-500">Customer Phone</Label>
                                        <p className="font-medium">{selectedContact.customer?.phone || "N/A"}</p>
                                    </div>
                                    <div>
                                        <Label className="text-gray-500">Customer Email</Label>
                                        <p className="font-medium">{selectedContact.customer?.email || "N/A"}</p>
                                    </div>
                                    <div>
                                        <Label className="text-gray-500">Location</Label>
                                        <p className="font-medium">
                                            {selectedContact.customer?.city?.name && selectedContact.customer?.state?.name
                                                ? `${selectedContact.customer.city.name}, ${selectedContact.customer.state.name}`
                                                : "N/A"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <hr />

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-gray-500">Contact ID</Label>
                                    <p className="font-medium">#{selectedContact.id}</p>
                                </div>
                                <div>
                                    <Label className="text-gray-500">Customer ID</Label>
                                    <p className="font-medium">#{selectedContact.customer_id}</p>
                                </div>
                                <div>
                                    <Label className="text-gray-500">Created At</Label>
                                    <p className="font-medium">
                                        {selectedContact.created_at
                                            ? new Date(selectedContact.created_at).toLocaleDateString()
                                            : "N/A"}
                                    </p>
                                </div>
                                <div>
                                    <Label className="text-gray-500">Last Updated</Label>
                                    <p className="font-medium">
                                        {selectedContact.updated_at
                                            ? new Date(selectedContact.updated_at).toLocaleDateString()
                                            : "N/A"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setViewDetailsModal(false)}>
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminUserEmergency;
