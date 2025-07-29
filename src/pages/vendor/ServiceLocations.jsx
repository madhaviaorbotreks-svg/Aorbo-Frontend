import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
    MapPin,
    Plus,
    Edit,
    Trash2,
    Search,
    Filter,
    Clock,
    Phone,
    Mail,
    Globe,
    Users,
    Car,
} from "lucide-react";
import { toast } from "sonner";
import { apiVendor } from "@/lib/api";

// Mock data for service locations
const mockServiceLocations = [
    {
        id: 1,
        name: "Kathmandu Central Pickup",
        type: "pickup_point",
        address: "Thamel, Kathmandu, Nepal",
        city: "Kathmandu",
        state: "Bagmati",
        coordinates: "27.7172, 85.3240",
        contact_person: "Ram Kumar",
        phone: "+977 9841234567",
        email: "kathmandu@aorbo.com",
        operating_hours: "6:00 AM - 8:00 PM",
        capacity: 50,
        is_active: true,
        description: "Main pickup point for Everest and Annapurna treks",
    },
    {
        id: 2,
        name: "Pokhara Lakeside Hub",
        type: "service_center",
        address: "Lakeside, Pokhara, Nepal",
        city: "Pokhara",
        state: "Gandaki",
        coordinates: "28.2096, 83.9856",
        contact_person: "Sita Sharma",
        phone: "+977 9847654321",
        email: "pokhara@aorbo.com",
        operating_hours: "7:00 AM - 9:00 PM",
        capacity: 30,
        is_active: true,
        description: "Service center for western region treks",
    },
    {
        id: 3,
        name: "Leh Airport Pickup",
        type: "pickup_point",
        address: "Leh Airport, Ladakh, India",
        city: "Leh",
        state: "Ladakh",
        coordinates: "34.1356, 77.5705",
        contact_person: "Tenzin Dorje",
        phone: "+91 9876543210",
        email: "leh@aorbo.com",
        operating_hours: "5:00 AM - 7:00 PM",
        capacity: 25,
        is_active: true,
        description: "Pickup point for Ladakh treks",
    },
];

const ServiceLocations = () => {
    const [locations, setLocations] = useState(mockServiceLocations);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterType, setFilterType] = useState("all");
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [formData, setFormData] = useState({
        name: "",
        type: "",
        address: "",
        city: "",
        state: "",
        coordinates: "",
        contact_person: "",
        phone: "",
        email: "",
        operating_hours: "",
        capacity: "",
        description: "",
        is_active: true,
    });

    // Load service locations from API
    const loadServiceLocations = async () => {
        try {
            setLoading(true);
            // TODO: Replace with actual API call when endpoint is available
            // const response = await apiVendor.getServiceLocations();
            // setLocations(response.data);

            // For now, use mock data
            await new Promise((resolve) => setTimeout(resolve, 1000));
            setLocations(mockServiceLocations);
        } catch (error) {
            console.error("Error loading service locations:", error);
            toast.error("Failed to load service locations. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadServiceLocations();
    }, []);

    // Filter locations based on search and filter
    const filteredLocations = locations.filter((location) => {
        const matchesSearch =
            location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            location.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
            location.address.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesFilter =
            filterType === "all" || location.type === filterType;

        return matchesSearch && matchesFilter;
    });

    const handleAddLocation = () => {
        setFormData({
            name: "",
            type: "",
            address: "",
            city: "",
            state: "",
            coordinates: "",
            contact_person: "",
            phone: "",
            email: "",
            operating_hours: "",
            capacity: "",
            description: "",
            is_active: true,
        });
        setIsAddDialogOpen(true);
    };

    const handleEditLocation = (location) => {
        setSelectedLocation(location);
        setFormData({
            name: location.name,
            type: location.type,
            address: location.address,
            city: location.city,
            state: location.state,
            coordinates: location.coordinates,
            contact_person: location.contact_person,
            phone: location.phone,
            email: location.email,
            operating_hours: location.operating_hours,
            capacity: location.capacity.toString(),
            description: location.description,
            is_active: location.is_active,
        });
        setIsEditDialogOpen(true);
    };

    const handleDeleteLocation = async (locationId) => {
        try {
            // TODO: Replace with actual API call
            // await apiVendor.deleteServiceLocation(locationId);

            setLocations(locations.filter((loc) => loc.id !== locationId));
            toast.success("Service location deleted successfully");
        } catch (error) {
            toast.error("Failed to delete service location");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (isEditDialogOpen) {
                // Update existing location
                const updatedLocation = { ...selectedLocation, ...formData };
                setLocations(
                    locations.map((loc) =>
                        loc.id === selectedLocation.id ? updatedLocation : loc
                    )
                );
                toast.success("Service location updated successfully");
            } else {
                // Add new location
                const newLocation = {
                    id: Date.now(),
                    ...formData,
                    capacity: parseInt(formData.capacity),
                };
                setLocations([...locations, newLocation]);
                toast.success("Service location added successfully");
            }

            setIsAddDialogOpen(false);
            setIsEditDialogOpen(false);
            setSelectedLocation(null);
        } catch (error) {
            toast.error("Failed to save service location");
        }
    };

    const getLocationTypeBadge = (type) => {
        const variants = {
            pickup_point: "default",
            service_center: "secondary",
            office: "outline",
        };

        const labels = {
            pickup_point: "Pickup Point",
            service_center: "Service Center",
            office: "Office",
        };

        return <Badge variant={variants[type]}>{labels[type]}</Badge>;
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-center space-y-2">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <div className="text-lg text-muted-foreground">
                        Loading service locations...
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Service Locations
                    </h1>
                    <p className="text-muted-foreground">
                        Manage your pickup points and service centers.
                    </p>
                </div>
                <Button onClick={handleAddLocation}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Location
                </Button>
            </div>

            {/* Statistics */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="shadow-md">
                    <CardContent className="p-6">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <MapPin className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">
                                    {locations.length}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Total Locations
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="shadow-md">
                    <CardContent className="p-6">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <Car className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">
                                    {
                                        locations.filter(
                                            (loc) => loc.type === "pickup_point"
                                        ).length
                                    }
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Pickup Points
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="shadow-md">
                    <CardContent className="p-6">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <Users className="h-5 w-5 text-purple-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">
                                    {
                                        locations.filter(
                                            (loc) =>
                                                loc.type === "service_center"
                                        ).length
                                    }
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Service Centers
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="shadow-md">
                    <CardContent className="p-6">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-orange-100 rounded-lg">
                                <Clock className="h-5 w-5 text-orange-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">
                                    {
                                        locations.filter((loc) => loc.is_active)
                                            .length
                                    }
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Active Locations
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters and Search */}
            <Card className="shadow-md">
                <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search locations..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="pl-9"
                                />
                            </div>
                        </div>
                        <div className="sm:w-48">
                            <Select
                                value={filterType}
                                onValueChange={setFilterType}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Filter by type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Types
                                    </SelectItem>
                                    <SelectItem value="pickup_point">
                                        Pickup Points
                                    </SelectItem>
                                    <SelectItem value="service_center">
                                        Service Centers
                                    </SelectItem>
                                    <SelectItem value="office">
                                        Offices
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Locations Table */}
            <Card className="shadow-md">
                <CardHeader>
                    <CardTitle>Service Locations</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Location</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead>Capacity</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredLocations.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        className="text-center text-muted-foreground py-8"
                                    >
                                        No service locations found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredLocations.map((location) => (
                                    <TableRow key={location.id}>
                                        <TableCell className="font-medium">
                                            {location.name}
                                        </TableCell>
                                        <TableCell>
                                            {getLocationTypeBadge(
                                                location.type
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium">
                                                    {location.city},{" "}
                                                    {location.state}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {location.address}
                                                </p>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="space-y-1">
                                                <p className="text-sm">
                                                    {location.contact_person}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {location.phone}
                                                </p>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {location.capacity}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    location.is_active
                                                        ? "default"
                                                        : "secondary"
                                                }
                                            >
                                                {location.is_active
                                                    ? "Active"
                                                    : "Inactive"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end space-x-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        handleEditLocation(
                                                            location
                                                        )
                                                    }
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() =>
                                                        handleDeleteLocation(
                                                            location.id
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Add/Edit Location Dialog */}
            <Dialog
                open={isAddDialogOpen || isEditDialogOpen}
                onOpenChange={setIsAddDialogOpen}
            >
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {isEditDialogOpen
                                ? "Edit Service Location"
                                : "Add New Service Location"}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Location Name</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            name: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="type">Type</Label>
                                <Select
                                    value={formData.type}
                                    onValueChange={(value) =>
                                        setFormData({
                                            ...formData,
                                            type: value,
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pickup_point">
                                            Pickup Point
                                        </SelectItem>
                                        <SelectItem value="service_center">
                                            Service Center
                                        </SelectItem>
                                        <SelectItem value="office">
                                            Office
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="address">Address</Label>
                            <Textarea
                                id="address"
                                value={formData.address}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        address: e.target.value,
                                    })
                                }
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="city">City</Label>
                                <Input
                                    id="city"
                                    value={formData.city}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            city: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="state">State</Label>
                                <Input
                                    id="state"
                                    value={formData.state}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            state: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="contact_person">
                                    Contact Person
                                </Label>
                                <Input
                                    id="contact_person"
                                    value={formData.contact_person}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            contact_person: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone</Label>
                                <Input
                                    id="phone"
                                    value={formData.phone}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            phone: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            email: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="operating_hours">
                                    Operating Hours
                                </Label>
                                <Input
                                    id="operating_hours"
                                    value={formData.operating_hours}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            operating_hours: e.target.value,
                                        })
                                    }
                                    placeholder="e.g., 9:00 AM - 6:00 PM"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="capacity">Capacity</Label>
                                <Input
                                    id="capacity"
                                    type="number"
                                    value={formData.capacity}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            capacity: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="coordinates">
                                    Coordinates (Optional)
                                </Label>
                                <Input
                                    id="coordinates"
                                    value={formData.coordinates}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            coordinates: e.target.value,
                                        })
                                    }
                                    placeholder="e.g., 27.7172, 85.3240"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        description: e.target.value,
                                    })
                                }
                                rows={3}
                            />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setIsAddDialogOpen(false);
                                    setIsEditDialogOpen(false);
                                }}
                            >
                                Cancel
                            </Button>
                            <Button type="submit">
                                {isEditDialogOpen
                                    ? "Update Location"
                                    : "Add Location"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ServiceLocations;
