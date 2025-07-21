import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { apiAdmin } from "@/lib/api";
import {
    Plus,
    Edit,
    Trash2,
    Search,
    Filter,
    Star,
    Eye,
    RefreshCw,
} from "lucide-react";

const AdminDestinations = () => {
    const [destinations, setDestinations] = useState([]);
    const [states, setStates] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [popularFilter, setPopularFilter] = useState("all");

    // Dialog states
    const [showCreateDialog, setShowCreateDialog] = useState(false);
    const [showEditDialog, setShowEditDialog] = useState(false);
    const [showViewDialog, setShowViewDialog] = useState(false);
    const [editingDestination, setEditingDestination] = useState(null);
    const [viewingDestination, setViewingDestination] = useState(null);

    // Form data
    const [destinationForm, setDestinationForm] = useState({
        name: "",
        state: "",
        is_popular: false,
        status: "active",
        boarding_location: "",
    });

    // Load data on component mount
    useEffect(() => {
        loadDestinations();
        loadStates();
    }, []);

    const loadDestinations = async () => {
        setLoading(true);
        try {
            const response = await apiAdmin.getDestinations();
            if (response.success) {
                setDestinations(response.data || []);
            } else {
                toast({
                    title: "Error",
                    description: "Failed to load destinations",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error("Error loading destinations:", error);
            toast({
                title: "Error",
                description: "Failed to load destinations",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const loadStates = async () => {
        try {
            const response = await apiAdmin.get("/api/admin/locations/states");
            if (response.success) {
                setStates(response.data || []);
            } else {
                toast({
                    title: "Error",
                    description: "Failed to load states",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error("Error loading states:", error);
            toast({
                title: "Error",
                description: "Failed to load states",
                variant: "destructive",
            });
        }
    };

    // Filter destinations based on search and filters
    const filteredDestinations = destinations.filter((destination) => {
        const matchesSearch =
            destination.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            destination.state
                .toLowerCase()
                .includes(searchTerm.toLowerCase()) ||
            destination.boarding_location
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase());

        const matchesStatus =
            statusFilter === "all" || destination.status === statusFilter;
        const matchesPopular =
            popularFilter === "all" ||
            (popularFilter === "popular" && destination.is_popular) ||
            (popularFilter === "regular" && !destination.is_popular);

        return matchesSearch && matchesStatus && matchesPopular;
    });

    // Create destination
    const handleCreateDestination = async () => {
        try {
            const response = await apiAdmin.createDestination(destinationForm);
            if (response.success) {
                toast({
                    title: "Success",
                    description: "Destination created successfully",
                });
                setShowCreateDialog(false);
                resetForm();
                loadDestinations();
            } else {
                toast({
                    title: "Error",
                    description:
                        response.message || "Failed to create destination",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error("Error creating destination:", error);
            toast({
                title: "Error",
                description: "Failed to create destination",
                variant: "destructive",
            });
        }
    };

    // Update destination
    const handleUpdateDestination = async () => {
        try {
            const response = await apiAdmin.updateDestination(
                editingDestination.id,
                destinationForm
            );
            if (response.success) {
                toast({
                    title: "Success",
                    description: "Destination updated successfully",
                });
                setShowEditDialog(false);
                setEditingDestination(null);
                resetForm();
                loadDestinations();
            } else {
                toast({
                    title: "Error",
                    description:
                        response.message || "Failed to update destination",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error("Error updating destination:", error);
            toast({
                title: "Error",
                description: "Failed to update destination",
                variant: "destructive",
            });
        }
    };

    // Delete destination
    const handleDeleteDestination = async (id) => {
        if (
            window.confirm("Are you sure you want to delete this destination?")
        ) {
            try {
                const response = await apiAdmin.deleteDestination(id);
                if (response.success) {
                    toast({
                        title: "Success",
                        description: "Destination deleted successfully",
                    });
                    loadDestinations();
                } else {
                    toast({
                        title: "Error",
                        description:
                            response.message || "Failed to delete destination",
                        variant: "destructive",
                    });
                }
            } catch (error) {
                console.error("Error deleting destination:", error);
                toast({
                    title: "Error",
                    description: "Failed to delete destination",
                    variant: "destructive",
                });
            }
        }
    };

    // Toggle destination popularity
    const handleTogglePopular = async (destination) => {
        try {
            const updatedData = {
                ...destination,
                is_popular: !destination.is_popular,
            };
            const response = await apiAdmin.updateDestination(
                destination.id,
                updatedData
            );
            if (response.success) {
                toast({
                    title: "Success",
                    description: `Destination ${
                        destination.is_popular ? "removed from" : "marked as"
                    } popular`,
                });
                loadDestinations();
            } else {
                toast({
                    title: "Error",
                    description: "Failed to update destination popularity",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error("Error toggling destination popularity:", error);
            toast({
                title: "Error",
                description: "Failed to update destination popularity",
                variant: "destructive",
            });
        }
    };

    // Toggle destination status
    const handleToggleStatus = async (destination) => {
        try {
            const newStatus =
                destination.status === "active" ? "inactive" : "active";
            const updatedData = { ...destination, status: newStatus };
            const response = await apiAdmin.updateDestination(
                destination.id,
                updatedData
            );
            if (response.success) {
                toast({
                    title: "Success",
                    description: `Destination status updated to ${newStatus}`,
                });
                loadDestinations();
            } else {
                toast({
                    title: "Error",
                    description: "Failed to update destination status",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error("Error toggling destination status:", error);
            toast({
                title: "Error",
                description: "Failed to update destination status",
                variant: "destructive",
            });
        }
    };

    // Open edit dialog
    const openEditDialog = (destination) => {
        setEditingDestination(destination);
        setDestinationForm({
            name: destination.name || "",
            state: destination.state || "",
            is_popular: destination.is_popular || false,
            status: destination.status || "active",
            boarding_location: destination.boarding_location || "",
        });
        setShowEditDialog(true);
    };

    // Open view dialog
    const openViewDialog = (destination) => {
        setViewingDestination(destination);
        setShowViewDialog(true);
    };

    // Reset form
    const resetForm = () => {
        setDestinationForm({
            name: "",
            state: "",
            is_popular: false,
            status: "active",
            boarding_location: "",
        });
    };

    // Get status badge variant
    const getStatusBadge = (status) => {
        switch (status) {
            case "active":
                return "default";
            case "inactive":
                return "secondary";
            case "planning":
                return "outline";
            default:
                return "secondary";
        }
    };

    // Get difficulty badge variant

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">
                        Destinations Management
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Manage trek destinations, their details, and popularity
                        settings
                    </p>
                </div>
                <div className="flex items-center space-x-2">
                    <Dialog
                        open={showCreateDialog}
                        onOpenChange={setShowCreateDialog}
                    >
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="h-4 w-4 mr-2" />
                                Add Destination
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                            <DialogHeader>
                                <DialogTitle>Add New Destination</DialogTitle>
                                <DialogDescription>
                                    Create a new trek destination with all
                                    necessary details.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <Label htmlFor="name">
                                        Destination Name *
                                    </Label>
                                    <Input
                                        id="name"
                                        value={destinationForm.name}
                                        onChange={(e) =>
                                            setDestinationForm({
                                                ...destinationForm,
                                                name: e.target.value,
                                            })
                                        }
                                        placeholder="Enter destination name"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="state">State *</Label>
                                    <Select
                                        value={destinationForm.state}
                                        onValueChange={(value) =>
                                            setDestinationForm({
                                                ...destinationForm,
                                                state: value,
                                            })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a state" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {states.length === 0 ? (
                                                <SelectItem value="" disabled>
                                                    Loading states...
                                                </SelectItem>
                                            ) : (
                                                states.map((state) => (
                                                    <SelectItem
                                                        key={state.id}
                                                        value={state.name}
                                                    >
                                                        {state.name}
                                                    </SelectItem>
                                                ))
                                            )}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="boardingLocation">
                                        Boarding Location
                                    </Label>
                                    <Input
                                        id="boardingLocation"
                                        value={
                                            destinationForm.boarding_location
                                        }
                                        onChange={(e) =>
                                            setDestinationForm({
                                                ...destinationForm,
                                                boarding_location:
                                                    e.target.value,
                                            })
                                        }
                                        placeholder="Enter boarding location"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="status">Status</Label>
                                    <Select
                                        value={destinationForm.status}
                                        onValueChange={(value) =>
                                            setDestinationForm({
                                                ...destinationForm,
                                                status: value,
                                            })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="active">
                                                Active
                                            </SelectItem>
                                            <SelectItem value="inactive">
                                                Inactive
                                            </SelectItem>
                                            <SelectItem value="planning">
                                                Planning
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="col-span-2">
                                    <div className="flex items-center space-x-2">
                                        <Switch
                                            id="isPopular"
                                            checked={destinationForm.is_popular}
                                            onCheckedChange={(checked) =>
                                                setDestinationForm({
                                                    ...destinationForm,
                                                    is_popular: checked,
                                                })
                                            }
                                        />
                                        <Label htmlFor="isPopular">
                                            Popular Destination
                                        </Label>
                                    </div>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button
                                    variant="outline"
                                    onClick={() => setShowCreateDialog(false)}
                                >
                                    Cancel
                                </Button>
                                <Button onClick={handleCreateDestination}>
                                    Create Destination
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex items-center space-x-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <Input
                                    placeholder="Search destinations..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <Select
                            value={statusFilter}
                            onValueChange={setStatusFilter}
                        >
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">
                                    Inactive
                                </SelectItem>
                                <SelectItem value="planning">
                                    Planning
                                </SelectItem>
                            </SelectContent>
                        </Select>
                        <Select
                            value={popularFilter}
                            onValueChange={setPopularFilter}
                        >
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="Popularity" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All</SelectItem>
                                <SelectItem value="popular">Popular</SelectItem>
                                <SelectItem value="regular">Regular</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Destinations Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        <span>
                            Destinations ({filteredDestinations.length})
                        </span>
                        {loading && (
                            <RefreshCw className="h-4 w-4 animate-spin" />
                        )}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Destination</TableHead>
                                <TableHead>State</TableHead>
                                <TableHead>Boarding Location</TableHead>
                                <TableHead>Popular</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredDestinations.map((destination) => (
                                <TableRow key={destination.id}>
                                    <TableCell>
                                        <div className="font-medium">
                                            {destination.name}
                                        </div>
                                    </TableCell>
                                    <TableCell>{destination.state}</TableCell>
                                    <TableCell>
                                        {destination.boarding_location || "-"}
                                    </TableCell>

                                    <TableCell>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() =>
                                                handleTogglePopular(destination)
                                            }
                                        >
                                            {destination.is_popular ? (
                                                <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                            ) : (
                                                <Star className="h-4 w-4 text-gray-400" />
                                            )}
                                        </Button>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={getStatusBadge(
                                                destination.status
                                            )}
                                        >
                                            {destination.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center space-x-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    openViewDialog(destination)
                                                }
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    openEditDialog(destination)
                                                }
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Switch
                                                checked={
                                                    destination.status ===
                                                    "active"
                                                }
                                                onCheckedChange={() =>
                                                    handleToggleStatus(
                                                        destination
                                                    )
                                                }
                                            />
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    handleDeleteDestination(
                                                        destination.id
                                                    )
                                                }
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Edit Dialog */}
            <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Edit Destination</DialogTitle>
                        <DialogDescription>
                            Update destination details and settings.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <Label htmlFor="editName">Destination Name *</Label>
                            <Input
                                id="editName"
                                value={destinationForm.name}
                                onChange={(e) =>
                                    setDestinationForm({
                                        ...destinationForm,
                                        name: e.target.value,
                                    })
                                }
                                placeholder="Enter destination name"
                            />
                        </div>
                        <div>
                            <Label htmlFor="editState">State *</Label>
                            <Select
                                value={destinationForm.state}
                                onValueChange={(value) =>
                                    setDestinationForm({
                                        ...destinationForm,
                                        state: value,
                                    })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a state" />
                                </SelectTrigger>
                                <SelectContent>
                                    {states.length === 0 ? (
                                        <SelectItem value="" disabled>
                                            Loading states...
                                        </SelectItem>
                                    ) : (
                                        states.map((state) => (
                                            <SelectItem
                                                key={state.id}
                                                value={state.name}
                                            >
                                                {state.name}
                                            </SelectItem>
                                        ))
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="editBoardingLocation">
                                Boarding Location
                            </Label>
                            <Input
                                id="editBoardingLocation"
                                value={destinationForm.boarding_location}
                                onChange={(e) =>
                                    setDestinationForm({
                                        ...destinationForm,
                                        boarding_location: e.target.value,
                                    })
                                }
                                placeholder="Enter boarding location"
                            />
                        </div>

                        <div>
                            <Label htmlFor="editStatus">Status</Label>
                            <Select
                                value={destinationForm.status}
                                onValueChange={(value) =>
                                    setDestinationForm({
                                        ...destinationForm,
                                        status: value,
                                    })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="active">
                                        Active
                                    </SelectItem>
                                    <SelectItem value="inactive">
                                        Inactive
                                    </SelectItem>
                                    <SelectItem value="planning">
                                        Planning
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="col-span-2">
                            <div className="flex items-center space-x-2">
                                <Switch
                                    id="editIsPopular"
                                    checked={destinationForm.is_popular}
                                    onCheckedChange={(checked) =>
                                        setDestinationForm({
                                            ...destinationForm,
                                            is_popular: checked,
                                        })
                                    }
                                />
                                <Label htmlFor="editIsPopular">
                                    Popular Destination
                                </Label>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setShowEditDialog(false)}
                        >
                            Cancel
                        </Button>
                        <Button onClick={handleUpdateDestination}>
                            Update Destination
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* View Dialog */}
            <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Destination Details</DialogTitle>
                        <DialogDescription>
                            View complete destination information.
                        </DialogDescription>
                    </DialogHeader>
                    {viewingDestination && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="font-semibold">
                                        Name
                                    </Label>
                                    <p>{viewingDestination.name}</p>
                                </div>
                                <div>
                                    <Label className="font-semibold">
                                        State
                                    </Label>
                                    <p>{viewingDestination.state}</p>
                                </div>
                                <div>
                                    <Label className="font-semibold">
                                        Status
                                    </Label>
                                    <Badge
                                        variant={getStatusBadge(
                                            viewingDestination.status
                                        )}
                                    >
                                        {viewingDestination.status}
                                    </Badge>
                                </div>
                                <div>
                                    <Label className="font-semibold">
                                        Popular
                                    </Label>
                                    <p>
                                        {viewingDestination.is_popular
                                            ? "Yes"
                                            : "No"}
                                    </p>
                                </div>

                                <div>
                                    <Label className="font-semibold">
                                        Boarding Location
                                    </Label>
                                    <p>
                                        {viewingDestination.boarding_location ||
                                            "Not specified"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setShowViewDialog(false)}
                        >
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminDestinations;
