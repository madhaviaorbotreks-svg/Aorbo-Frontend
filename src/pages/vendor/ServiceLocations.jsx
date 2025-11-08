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
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
    Building,
    Save,
    Info,
    ChevronDown,
    ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { apiVendor } from "@/lib/api";
import { DashboardHeader } from "@/components/ui/dashboard-header";
import { StatCard } from "@/components/ui/stat-card";

const ServiceLocations = () => {
    // States management
    const [states, setStates] = useState([]);
    const [cities, setCities] = useState([]);
    const [boardingPoints, setBoardingPoints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("states");

    // Form states
    const [isAddCityDialogOpen, setIsAddCityDialogOpen] = useState(false);
    const [isAddBoardingPointDialogOpen, setIsAddBoardingPointDialogOpen] =
        useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

    const [expandedStates, setExpandedStates] = useState(new Set());

    // Form data
    const [cityFormData, setCityFormData] = useState({
        cityName: "",
        stateId: "",
        isPopular: false,
    });

    const [boardingPointFormData, setBoardingPointFormData] = useState({
        name: "",
        cityId: "",
    });

    // Search and filters
    const [searchTerm, setSearchTerm] = useState("");
    const [filterPopular, setFilterPopular] = useState("all");

    // Load data from API
    const loadStates = async () => {
        try {
            const response = await apiVendor.getStates();
            if (response && response.success) {
                setStates(response.data || []);
            }
        } catch (error) {
            console.error("Error loading states:", error);
            toast.error("Failed to load states");
        }
    };

    const loadCities = async () => {
        try {
            const response = await apiVendor.getCities();
            if (response && response.success) {
                setCities(response.data?.cities || []);
            }
        } catch (error) {
            console.error("Error loading cities:", error);
            toast.error("Failed to load cities");
        }
    };

    const loadBoardingPoints = async () => {
        try {
            const response = await apiVendor.getBoardingPoints();
            if (response && response.success) {
                setBoardingPoints(response.data || []);
            }
        } catch (error) {
            console.error("Error loading boarding points:", error);
            toast.error("Failed to load boarding points");
        }
    };

    useEffect(() => {
        const loadAllData = async () => {
            setLoading(true);
            await Promise.all([
                loadStates(),
                loadCities(),
                loadBoardingPoints(),
            ]);
            setLoading(false);
        };
        loadAllData();
    }, []);

    // Toggle state expansion
    const toggleStateExpansion = (stateId) => {
        const newExpanded = new Set(expandedStates);
        if (newExpanded.has(stateId)) {
            newExpanded.delete(stateId);
        } else {
            newExpanded.add(stateId);
        }
        setExpandedStates(newExpanded);
    };

    // Note: States are read-only for vendors, no add/edit/delete functionality

    // Add new city
    const handleAddCity = async () => {
        try {
            const response = await apiVendor.createCity(cityFormData);
            if (response && response.success) {
                toast.success("City added successfully");
                setIsAddCityDialogOpen(false);
                setCityFormData({
                    cityName: "",
                    stateId: "",
                    isPopular: false,
                });
                loadCities();
            }
        } catch (error) {
            console.error("Error adding city:", error);
            toast.error(
                error?.response?.data?.message ||
                    error?.message ||
                    "Failed to add city"
            );
        }
    };

    // Add new boarding point
    const handleAddBoardingPoint = async () => {
        try {
            const response = await apiVendor.createBoardingPoint(
                boardingPointFormData
            );
            if (response && response.success) {
                toast.success("Boarding point added successfully");
                setIsAddBoardingPointDialogOpen(false);
                setBoardingPointFormData({
                    name: "",
                    cityId: "",
                });
                loadBoardingPoints();
            }
        } catch (error) {
            console.error("Error adding boarding point:", error);
            toast.error("Failed to add boarding point");
        }
    };

    // Delete item
    const handleDelete = async (type, id) => {
        try {
            let response;
            switch (type) {
                case "city":
                    response = await apiVendor.deleteCity(id);
                    break;
                case "boardingPoint":
                    response = await apiVendor.deleteBoardingPoint(id);
                    break;
                default:
                    toast.error("Delete operation not supported for this type");
                    return;
            }

            if (response && response.success) {
                toast.success(
                    `${
                        type.charAt(0).toUpperCase() + type.slice(1)
                    } deleted successfully`
                );
                loadCities();
                loadBoardingPoints();
            }
        } catch (error) {
            console.error(`Error deleting ${type}:`, error);
            toast.error(`Failed to delete ${type}`);
        }
    };

    // Update popularity (only for cities)
    const handleTogglePopular = async (type, id, currentValue) => {
        try {
            let response;
            switch (type) {
                case "city":
                    response = await apiVendor.updateCity(id, {
                        isPopular: !currentValue,
                    });
                    break;
                default:
                    toast.error(
                        "Popularity toggle not supported for this type"
                    );
                    return;
            }

            if (response && response.success) {
                toast.success("Popularity updated successfully");
                loadCities();
            }
        } catch (error) {
            console.error(`Error updating ${type} popularity:`, error);
            toast.error(`Failed to update ${type} popularity`);
        }
    };

    // Filter data
    const filteredStates = states.filter((state) => {
        const matchesSearch = state.name
            .toLowerCase()
            .includes(searchTerm.toLowerCase());
        return matchesSearch;
    });

    const filteredCities = cities.filter((city) => {
        const matchesSearch = city.cityName
            .toLowerCase()
            .includes(searchTerm.toLowerCase());
        const matchesPopular =
            filterPopular === "all" ||
            (filterPopular === "popular" && city.isPopular) ||
            (filterPopular === "not_popular" && !city.isPopular);
        return matchesSearch && matchesPopular;
    });

    const filteredBoardingPoints = boardingPoints.filter((point) => {
        const matchesSearch = point.name
            .toLowerCase()
            .includes(searchTerm.toLowerCase());
        return matchesSearch;
    });

    // Calculate statistics
    const stats = {
        totalStates: states.length,
        totalCities: cities.length,
        totalBoardingPoints: boardingPoints.length,
        popularCities: cities.filter((c) => c.isPopular).length,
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
            <DashboardHeader
                title="Service Locations"
                description="Manage states, cities, and boarding points for your service coverage"
                actions={
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                            <Globe className="h-4 w-4 mr-2" /> Export
                        </Button>
                        <Button variant="outline" size="sm">
                            <Filter className="h-4 w-4 mr-2" /> Filter
                        </Button>
                    </div>
                }
            />

            {/* Statistics Cards */}
            <div className="grid gap-4 md:grid-cols-4">
                <StatCard
                    title="Total States"
                    value={stats.totalStates}
                    description="Service coverage"
                    icon={Building}
                    trend={{ value: 12, isPositive: true }}
                />
                <StatCard
                    title="Total Cities"
                    value={stats.totalCities}
                    description="Active locations"
                    icon={MapPin}
                    trend={{ value: 8, isPositive: true }}
                />
                <StatCard
                    title="Boarding Points"
                    value={stats.totalBoardingPoints}
                    description="Pickup locations"
                    icon={Car}
                    trend={{ value: 15, isPositive: true }}
                />
                <StatCard
                    title="Popular Cities"
                    value={stats.popularCities}
                    description="High demand areas"
                    icon={Users}
                    trend={{ value: 5, isPositive: true }}
                />
            </div>

            {/* Main Content */}
            <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="space-y-6"
            >
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="states">States</TabsTrigger>
                    <TabsTrigger value="cities">Cities</TabsTrigger>
                    <TabsTrigger value="boardingPoints">
                        Boarding Points
                    </TabsTrigger>
                </TabsList>

                {/* States Tab */}
                <TabsContent value="states" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>States Management</CardTitle>
                                <div className="text-sm text-muted-foreground">
                                    States are managed by administrators
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                                <div className="flex-1">
                                    <Input
                                        placeholder="Search states..."
                                        value={searchTerm}
                                        onChange={(e) =>
                                            setSearchTerm(e.target.value)
                                        }
                                    />
                                </div>
                            </div>

                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>State Name</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Cities</TableHead>
                                        <TableHead className="text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredStates.map((state) => (
                                        <React.Fragment key={state.id}>
                                            <TableRow>
                                                <TableCell className="font-medium">
                                                    <div className="flex items-center gap-2">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() =>
                                                                toggleStateExpansion(
                                                                    state.id
                                                                )
                                                            }
                                                        >
                                                            {expandedStates.has(
                                                                state.id
                                                            ) ? (
                                                                <ChevronDown className="h-4 w-4" />
                                                            ) : (
                                                                <ChevronRight className="h-4 w-4" />
                                                            )}
                                                        </Button>
                                                        {state.name}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={
                                                            state.status ===
                                                            "active"
                                                                ? "default"
                                                                : "secondary"
                                                        }
                                                    >
                                                        {state.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {
                                                        cities.filter(
                                                            (city) =>
                                                                city.stateId ===
                                                                state.id
                                                        ).length
                                                    }
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="text-sm text-muted-foreground">
                                                        Read-only
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                            {expandedStates.has(state.id) && (
                                                <TableRow>
                                                    <TableCell colSpan={6}>
                                                        <div className="pl-8">
                                                            <h4 className="font-medium mb-2">
                                                                Cities in{" "}
                                                                {state.name}:
                                                            </h4>
                                                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                                                {cities
                                                                    .filter(
                                                                        (
                                                                            city
                                                                        ) =>
                                                                            city.stateId ===
                                                                            state.id
                                                                    )
                                                                    .map(
                                                                        (
                                                                            city
                                                                        ) => (
                                                                            <div
                                                                                key={
                                                                                    city.id
                                                                                }
                                                                                className="flex items-center justify-between p-2 bg-muted rounded"
                                                                            >
                                                                                <span className="text-sm">
                                                                                    {
                                                                                        city.cityName
                                                                                    }
                                                                                </span>
                                                                                <Badge
                                                                                    variant={
                                                                                        city.isPopular
                                                                                            ? "default"
                                                                                            : "secondary"
                                                                                    }
                                                                                    className="text-xs"
                                                                                >
                                                                                    {city.isPopular
                                                                                        ? "Popular"
                                                                                        : "Standard"}
                                                                                </Badge>
                                                                            </div>
                                                                        )
                                                                    )}
                                                                {cities.filter(
                                                                    (city) =>
                                                                        city.stateId ===
                                                                        state.id
                                                                ).length ===
                                                                    0 && (
                                                                    <p className="text-sm text-muted-foreground">
                                                                        No
                                                                        cities
                                                                        added
                                                                        yet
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
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Cities Tab */}
                <TabsContent value="cities" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>Cities Management</CardTitle>
                                <Button
                                    onClick={() => setIsAddCityDialogOpen(true)}
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add City
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                                <div className="flex-1">
                                    <Input
                                        placeholder="Search cities..."
                                        value={searchTerm}
                                        onChange={(e) =>
                                            setSearchTerm(e.target.value)
                                        }
                                    />
                                </div>
                                <Select
                                    value={filterPopular}
                                    onValueChange={setFilterPopular}
                                >
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="Filter by popularity" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All Cities
                                        </SelectItem>
                                        <SelectItem value="popular">
                                            Popular
                                        </SelectItem>
                                        <SelectItem value="not_popular">
                                            Not Popular
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>City Name</TableHead>
                                        <TableHead>State</TableHead>
                                        <TableHead>Popularity</TableHead>
                                        <TableHead>Boarding Points</TableHead>
                                        <TableHead className="text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredCities.map((city) => (
                                        <TableRow key={city.id}>
                                            <TableCell className="font-medium">
                                                {city.cityName}
                                            </TableCell>
                                            <TableCell>
                                                {states.find(
                                                    (s) => s.id === city.stateId
                                                )?.name || "Unknown"}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={
                                                        city.isPopular
                                                            ? "default"
                                                            : "secondary"
                                                    }
                                                >
                                                    {city.isPopular
                                                        ? "Popular"
                                                        : "Standard"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {
                                                    boardingPoints.filter(
                                                        (point) =>
                                                            point.cityId ===
                                                            city.id
                                                    ).length
                                                }
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            handleTogglePopular(
                                                                "city",
                                                                city.id,
                                                                city.isPopular
                                                            )
                                                        }
                                                    >
                                                        {city.isPopular
                                                            ? "Remove Popular"
                                                            : "Make Popular"}
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => {
                                                            setSelectedItem(
                                                                city
                                                            );
                                                            setIsEditDialogOpen(
                                                                true
                                                            );
                                                        }}
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        onClick={() =>
                                                            handleDelete(
                                                                "city",
                                                                city.id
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
                </TabsContent>

                {/* Boarding Points Tab */}
                <TabsContent value="boardingPoints" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>
                                    Boarding Points Management
                                </CardTitle>
                                <Button
                                    onClick={() =>
                                        setIsAddBoardingPointDialogOpen(true)
                                    }
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Boarding Point
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                                <div className="flex-1">
                                    <Input
                                        placeholder="Search boarding points..."
                                        value={searchTerm}
                                        onChange={(e) =>
                                            setSearchTerm(e.target.value)
                                        }
                                    />
                                </div>
                            </div>

                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>City</TableHead>
                                        <TableHead className="text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredBoardingPoints.map((point) => (
                                        <TableRow key={point.id}>
                                            <TableCell className="font-medium">
                                                {point.name}
                                            </TableCell>
                                            <TableCell>
                                                {cities.find(
                                                    (c) => c.id === point.cityId
                                                )?.cityName || "Unknown"}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => {
                                                            setSelectedItem(
                                                                point
                                                            );
                                                            setIsEditDialogOpen(
                                                                true
                                                            );
                                                        }}
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        onClick={() =>
                                                            handleDelete(
                                                                "boardingPoint",
                                                                point.id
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
                </TabsContent>
            </Tabs>

            {/* Add City Dialog */}
            <Dialog
                open={isAddCityDialogOpen}
                onOpenChange={setIsAddCityDialogOpen}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add New City</DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleAddCity();
                        }}
                        className="space-y-4"
                    >
                        <div className="space-y-2">
                            <Label htmlFor="cityName">City Name</Label>
                            <Input
                                id="cityName"
                                value={cityFormData.cityName}
                                onChange={(e) =>
                                    setCityFormData({
                                        ...cityFormData,
                                        cityName: e.target.value,
                                    })
                                }
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="cityState">State</Label>
                            <Select
                                value={cityFormData.stateId}
                                onValueChange={(value) =>
                                    setCityFormData({
                                        ...cityFormData,
                                        stateId: value,
                                    })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select state" />
                                </SelectTrigger>
                                <SelectContent>
                                    {states.map((state) => (
                                        <SelectItem
                                            key={state.id}
                                            value={state.id.toString()}
                                        >
                                            {state.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="cityPopular"
                                checked={cityFormData.isPopular}
                                onCheckedChange={(checked) =>
                                    setCityFormData({
                                        ...cityFormData,
                                        isPopular: checked,
                                    })
                                }
                            />
                            <Label htmlFor="cityPopular">Mark as Popular</Label>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsAddCityDialogOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit">Add City</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Add Boarding Point Dialog */}
            <Dialog
                open={isAddBoardingPointDialogOpen}
                onOpenChange={setIsAddBoardingPointDialogOpen}
            >
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Add New Boarding Point</DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleAddBoardingPoint();
                        }}
                        className="space-y-4"
                    >
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="pointName">Point Name</Label>
                                <Input
                                    id="pointName"
                                    value={boardingPointFormData.name}
                                    onChange={(e) =>
                                        setBoardingPointFormData({
                                            ...boardingPointFormData,
                                            name: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="pointCity">City</Label>
                                <Select
                                    value={boardingPointFormData.cityId}
                                    onValueChange={(value) =>
                                        setBoardingPointFormData({
                                            ...boardingPointFormData,
                                            cityId: value,
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select city" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {cities.map((city) => (
                                            <SelectItem
                                                key={city.id}
                                                value={city.id.toString()}
                                            >
                                                {city.cityName}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() =>
                                    setIsAddBoardingPointDialogOpen(false)
                                }
                            >
                                Cancel
                            </Button>
                            <Button type="submit">Add Boarding Point</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ServiceLocations;
