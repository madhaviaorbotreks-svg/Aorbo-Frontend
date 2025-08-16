import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
    Plus,
    Search,
    Filter,
    Calendar,
    MapPin,
    DollarSign,
    Users,
    Edit,
    Eye,
    List,
    Grid,
    CheckCircle2,
    XCircle,
    Download,
    Clock,
    Archive,
    ChevronDown,
    X,
    Check,
    Layers,
    Bed,
    UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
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
} from "@/components/ui/dialog";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { apiVendor } from "@/lib/api";
import { getTrekImageUrl } from "@/lib/trekUtils";
import { cn } from "@/lib/utils";
import LimitedTrekEdit from "@/components/trek/LimitedTrekEdit";

// Helper function to format dates in dd-mm-yyyy format
const formatDateDDMMYYYY = (dateString) => {
    if (!dateString) return "Not set";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Invalid date";

    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
};

// MultiSelect Component
const MultiSelect = ({
    options,
    selected,
    onSelect,
    placeholder,
    className,
}) => {
    const [open, setOpen] = useState(false);

    const handleSelect = (value) => {
        const newSelected = selected.includes(value)
            ? selected.filter((item) => item !== value)
            : [...selected, value];
        onSelect(newSelected);
    };

    const handleRemove = (value) => {
        onSelect(selected.filter((item) => item !== value));
    };

    // Don't render if no options
    if (!options || options.length === 0) {
        return (
            <div className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm text-muted-foreground">
                <span>No options available</span>
            </div>
        );
    }

    // Simple working version
    return (
        <div className="relative space-y-2">
            <div
                className="flex flex-wrap gap-2 min-h-[40px] p-2 border rounded-md bg-background cursor-pointer"
                onClick={() => setOpen(!open)}
            >
                {selected.length === 0 ? (
                    <span className="text-muted-foreground text-sm">
                        {placeholder || "Select options..."}
                    </span>
                ) : (
                    selected.map((value) => {
                        const option = options.find((o) => o.value === value);
                        return (
                            <Badge
                                key={value}
                                variant="secondary"
                                className="px-2 py-1 text-xs flex items-center gap-1.5"
                            >
                                <span className="truncate">
                                    {option?.label || value}
                                </span>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleRemove(value);
                                    }}
                                    className="ml-1 rounded-full hover:bg-muted-foreground/20"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </Badge>
                        );
                    })
                )}
                <ChevronDown
                    className={`ml-auto h-4 w-4 shrink-0 opacity-50 transition-transform ${
                        open ? "rotate-180" : ""
                    }`}
                />
            </div>
            {open && (
                <div className="absolute top-full left-0 right-0 z-50 max-h-32 overflow-y-auto border rounded-md bg-background shadow-lg">
                    {options.map((option) => (
                        <div
                            key={option.value}
                            className={`p-2 cursor-pointer hover:bg-muted ${
                                selected.includes(option.value)
                                    ? "bg-primary/10"
                                    : ""
                            }`}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleSelect(option.value);
                            }}
                        >
                            <div className="flex items-center gap-2">
                                <Check
                                    className={cn(
                                        "h-4 w-4",
                                        selected.includes(option.value)
                                            ? "opacity-100"
                                            : "opacity-0"
                                    )}
                                />
                                <span>{option.label}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {/* Click outside to close */}
            {open && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => setOpen(false)}
                />
            )}
        </div>
    );
};

const Treks = () => {
    const navigate = useNavigate();
    const [treks, setTreks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [viewMode, setViewMode] = useState("grid");
    const [selectedTrek, setSelectedTrek] = useState(null);
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

    // Advanced filter states
    const [selectedSourceCities, setSelectedSourceCities] = useState([]);
    const [selectedDestinations, setSelectedDestinations] = useState([]);

    const [activeTab, setActiveTab] = useState("upcoming"); // upcoming, present, past

    // Limited edit popup state
    const [isLimitedEditOpen, setIsLimitedEditOpen] = useState(false);
    const [selectedTrekForEdit, setSelectedTrekForEdit] = useState(null);

    // Load treks from API
    const loadTreks = async () => {
        try {
            setLoading(true);
            const response = await apiVendor.getTreks();
            console.log("Raw trek data from backend:", response.data[0]); // Debug log
            console.log("Images in first trek:", response.data[0]?.images); // Debug images

            // Log image details for debugging
            if (response.data && response.data.length > 0) {
                response.data.forEach((trek, index) => {
                    console.log(`Trek ${index + 1} (${trek.title}):`, {
                        hasImages: !!trek.images,
                        imageCount: trek.images?.length || 0,
                        firstImage: trek.images?.[0],
                        imageUrls: trek.images?.map((img) => img.url),
                        cityDetails: trek.cityDetails,
                        destinationData: trek.destinationData,
                        city_ids: trek.city_ids,
                        destination_id: trek.destination_id,
                    });
                });
            }

            setTreks(response.data);
        } catch (error) {
            console.error("Error loading treks:", error);
            toast({
                title: "Error",
                description: "Failed to load treks. Please try again.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTreks();
    }, []);

    // Update filter options when treks data changes
    useEffect(() => {
        console.log("🔄 Treks data updated, recalculating filter options");
    }, [treks]);

    // Transform treks into trek-wise listing with batch summary
    const getTrekListings = () => {
        return treks.map((trek) => {
            const batchCount = trek.batches?.length || 0;
            const totalCapacity =
                trek.batches?.reduce(
                    (sum, batch) => sum + (batch.capacity || 0),
                    0
                ) || 0;
            const totalBooked =
                trek.batches?.reduce(
                    (sum, batch) => sum + (batch.booked_slots || 0),
                    0
                ) || 0;
            const availableSlots = totalCapacity - totalBooked;

            // Get upcoming batches (future dates)
            const upcomingBatches =
                trek.batches?.filter((batch) => {
                    if (!batch.start_date) return false;
                    const batchStartDate = new Date(batch.start_date);
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    return batchStartDate > today;
                }) || [];

            return {
                ...trek,
                batchCount,
                totalCapacity,
                totalBooked,
                availableSlots,
                upcomingBatches,
                hasBatches: batchCount > 0,
            };
        });
    };

    // Get unique filter options from trek listings
    const getUniqueOptions = () => {
        const trekListings = getTrekListings();

        // Return empty options if no data
        if (!trekListings || trekListings.length === 0) {
            return {
                sourceCities: [],
                destinations: [],
            };
        }

        // Extract source cities with better error handling
        const sourceCities = [
            ...new Set(
                trekListings.flatMap((trek) => {
                    // Handle different possible data structures
                    if (trek.cityDetails && Array.isArray(trek.cityDetails)) {
                        return trek.cityDetails
                            .map((city) => city.cityName || city.name || city)
                            .filter(Boolean);
                    } else if (trek.cities && Array.isArray(trek.cities)) {
                        return trek.cities
                            .map((city) => city.cityName || city.name || city)
                            .filter(Boolean);
                    } else if (trek.city_ids && Array.isArray(trek.city_ids)) {
                        // If we have city IDs, we might need to fetch city names
                        return [];
                    }
                    return [];
                })
            ),
        ].filter(Boolean);

        // Extract destinations with better error handling
        const destinations = [
            ...new Set(
                trekListings
                    .map((trek) => {
                        if (trek.destinationData?.name) {
                            return trek.destinationData.name;
                        } else if (trek.destination?.name) {
                            return trek.destination.name;
                        } else if (trek.destination_name) {
                            return trek.destination_name;
                        } else if (trek.destination_id) {
                            // If we have destination ID, we might need to fetch destination name
                            return null;
                        }
                        return null;
                    })
                    .filter(Boolean)
            ),
        ];

        return {
            sourceCities: sourceCities.map((city) => ({
                value: city,
                label: city,
            })),
            destinations: destinations.map((dest) => ({
                value: dest,
                label: dest,
            })),
        };
    };

    // Handle limited trek editing
    const handleLimitedEdit = (trek) => {
        if (!isEditingAllowed(trek)) {
            if (trek.has_been_edited === 1) {
                toast.error(
                    "This trek has already been edited and cannot be modified further"
                );
            } else {
                const deadlineInfo = getEditingDeadlineInfo(trek);
                toast.error(`Trek editing is not allowed: ${deadlineInfo}`);
            }
            return;
        }
        setSelectedTrekForEdit(trek);
        setIsLimitedEditOpen(true);
    };

    // Enhanced filtering logic for trek listings
    const filteredTrekListings = getTrekListings().filter((trek) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Date-based filtering based on batches
        let matchesDateFilter = true;
        if (trek.batches && trek.batches.length > 0) {
            if (activeTab === "upcoming") {
                // Show treks with future batches
                matchesDateFilter = trek.batches.some((batch) => {
                    if (!batch.start_date) return false;
                    const batchStartDate = new Date(batch.start_date);
                    return batchStartDate > today;
                });
            } else if (activeTab === "present") {
                // Check if any batch is today
                matchesDateFilter = trek.batches.some((batch) => {
                    if (!batch.start_date) return false;
                    const batchStartDate = new Date(batch.start_date);
                    return (
                        batchStartDate.toDateString() === today.toDateString()
                    );
                });
            } else if (activeTab === "past") {
                // Check if any batch is in the past
                matchesDateFilter = trek.batches.some((batch) => {
                    if (!batch.start_date) return false;
                    const batchStartDate = new Date(batch.start_date);
                    return batchStartDate < today;
                });
            }
        } else {
            // For treks without batches, show in upcoming
            matchesDateFilter = activeTab === "upcoming";
        }

        // Search filtering
        const matchesSearch =
            searchTerm === "" ||
            (trek.title?.toLowerCase() || "").includes(
                searchTerm.toLowerCase()
            ) ||
            (trek.destinationData?.name?.toLowerCase() || "").includes(
                searchTerm.toLowerCase()
            ) ||
            (trek.description?.toLowerCase() || "").includes(
                searchTerm.toLowerCase()
            ) ||
            (
                trek.cityDetails
                    ?.map((city) => city.cityName)
                    .join(" ")
                    .toLowerCase() || ""
            ).includes(searchTerm.toLowerCase()) ||
            (trek.id?.toString() || "").includes(searchTerm);

        // Status filtering - Fixed to handle both trek status and slot status
        let matchesStatus = true;
        if (statusFilter === "all") {
            matchesStatus = true;
        } else if (["available", "full", "limited"].includes(statusFilter)) {
            // Slot status filtering
            if (statusFilter === "available") {
                matchesStatus = trek.availableSlots > 0;
            } else if (statusFilter === "full") {
                matchesStatus =
                    trek.availableSlots === 0 && trek.totalCapacity > 0;
            } else if (statusFilter === "limited") {
                matchesStatus =
                    trek.availableSlots > 0 &&
                    trek.availableSlots <= Math.ceil(trek.totalCapacity * 0.2);
            }
        } else {
            // Trek status filtering
            matchesStatus = trek.status === statusFilter;
        }

        // Source cities filtering
        const matchesSourceCities =
            selectedSourceCities.length === 0 ||
            trek.cityDetails?.some((city) =>
                selectedSourceCities.includes(city.cityName)
            );

        // Destinations filtering
        const matchesDestinations =
            selectedDestinations.length === 0 ||
            (trek.destinationData?.name &&
                selectedDestinations.includes(trek.destinationData.name));

        return (
            matchesDateFilter &&
            matchesSearch &&
            matchesStatus &&
            matchesSourceCities &&
            matchesDestinations
        );
    });

    // Export functionality
    const handleExportCsv = () => {
        const headers = [
            "Trek ID",
            "Trek Title",
            "Destination",
            "Cities",
            "Duration",

            "Base Price",
            "Status",
            "Total Capacity",
            "Total Booked",
            "Available Slots",
            "Batch Count",
            "Upcoming Batches",
            "Created Date",
        ];

        const escapeCsvField = (field) => {
            const str = String(field || "");
            if (str.includes(",") || str.includes('"') || str.includes("\n")) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        };

        const rows = filteredTrekListings.map((trek) => {
            return [
                trek.id,
                trek.title,
                trek.destinationData?.name || "",
                trek.cityDetails?.map((city) => city.cityName).join(", ") || "",
                trek.duration,

                trek.base_price,
                trek.status,
                trek.totalCapacity,
                trek.totalBooked,
                trek.availableSlots,
                trek.batchCount,
                trek.upcomingBatches?.length || 0,
                formatDateDDMMYYYY(trek.created_at),
            ];
        });

        const csvContent = [
            headers.map(escapeCsvField).join(","),
            ...rows.map((row) => row.map(escapeCsvField).join(",")),
        ].join("\n");

        const encodedUri = encodeURIComponent(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", `data:text/csv;charset=utf-8,${encodedUri}`);
        link.setAttribute("download", "trek_listings_export.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast.success("Trek listings exported successfully!");
    };

    // Handle status toggle
    const handleStatusToggle = async (trek) => {
        try {
            const response = await apiVendor.toggleTrekStatus(trek.id);
            if (response.success) {
                const newStatus =
                    response.data.status === "published" ? "active" : "draft";
                setTreks(
                    treks.map((t) =>
                        t.id === trek.id ? { ...t, status: newStatus } : t
                    )
                );
                toast.success(
                    `Trek ${
                        newStatus === "active" ? "activated" : "deactivated"
                    } successfully!`
                );
            } else {
                toast.error("Failed to update trek status");
            }
        } catch (error) {
            console.error("Error toggling trek status:", error);
            toast.error("Failed to update trek status: " + error.message);
        }
    };

    // View trek details
    const viewTrekDetails = (trek) => {
        // Ensure inclusions and exclusions are always arrays
        const processedTrek = {
            ...trek,
            inclusions: Array.isArray(trek.inclusions) ? trek.inclusions : [],
            exclusions: Array.isArray(trek.exclusions) ? trek.exclusions : [],
        };

        setSelectedTrek(processedTrek);
        setIsViewDialogOpen(true);
    };

    // Get a placeholder image for treks
    const getTrekImage = (imageName) => {
        return getTrekImageUrl(imageName);
    };

    // Get the best image for display (prioritize cover image)
    const getBestTrekImage = (images) => {
        if (!images || images.length === 0) return null;

        // First try to find cover image
        const coverImage = images.find((img) => img.is_cover);
        if (coverImage) {
            console.log("Using cover image:", coverImage.url);
            return coverImage.url;
        }

        // Fallback to first image
        console.log("Using first image:", images[0].url);
        return images[0].url;
    };

    const uniqueOptions = getUniqueOptions();

    // Don't render filters if no data is loaded
    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h1 className="text-3xl font-bold tracking-tight">
                        Trek Management
                    </h1>
                </div>
                <div className="flex items-center justify-center h-64">
                    <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                        <span>Loading treks...</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h1 className="text-3xl font-bold tracking-tight">
                    Trek Management
                </h1>
                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        onClick={handleExportCsv}
                        className="h-9"
                    >
                        <Download className="h-4 w-4 mr-2" />
                        Export CSV
                    </Button>
                    <Link to="/vendor/create-trek">
                        <Button className="h-9">
                            <Plus className="h-4 w-4 mr-2" />
                            Add New Trek
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Advanced Filters */}
            <Card>
                <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Filter className="h-5 w-5" />
                        Advanced Filters
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* First row of filters */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="space-y-2">
                            <Label
                                htmlFor="search"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                Search
                            </Label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="search"
                                    placeholder="Search treks, destinations, or trek ID..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="pl-9 h-10"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label
                                htmlFor="source-cities"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                Source Cities
                            </Label>
                            <MultiSelect
                                id="source-cities"
                                options={uniqueOptions.sourceCities}
                                selected={selectedSourceCities}
                                onSelect={setSelectedSourceCities}
                                placeholder="Select cities..."
                            />
                        </div>
                        <div className="space-y-2">
                            <Label
                                htmlFor="destinations"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                Destinations
                            </Label>
                            <MultiSelect
                                id="destinations"
                                options={uniqueOptions.destinations}
                                selected={selectedDestinations}
                                onSelect={setSelectedDestinations}
                                placeholder="Select destinations..."
                            />
                        </div>

                        <div className="space-y-2">
                            <Label
                                htmlFor="slot-status"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                Status
                            </Label>
                            <Select
                                value={statusFilter}
                                onValueChange={setStatusFilter}
                            >
                                <SelectTrigger
                                    id="slot-status"
                                    className="h-10"
                                >
                                    <SelectValue placeholder="Filter by status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Status
                                    </SelectItem>
                                    <SelectItem value="active">
                                        Active Treks
                                    </SelectItem>
                                    <SelectItem value="deactive">
                                        Inactive Treks
                                    </SelectItem>
                                    <SelectItem value="available">
                                        Available Slots
                                    </SelectItem>
                                    <SelectItem value="full">
                                        Full Slots
                                    </SelectItem>
                                    <SelectItem value="limited">
                                        Limited Slots
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* View Mode Toggle */}
                    <div className="flex justify-end">
                        <div className="flex items-center border rounded-md h-10">
                            <Button
                                variant={
                                    viewMode === "grid" ? "secondary" : "ghost"
                                }
                                size="sm"
                                className="rounded-r-none h-10 px-3"
                                onClick={() => setViewMode("grid")}
                            >
                                <Grid className="h-4 w-4" />
                            </Button>
                            <Button
                                variant={
                                    viewMode === "list" ? "secondary" : "ghost"
                                }
                                size="sm"
                                className="rounded-l-none h-10 px-3"
                                onClick={() => setViewMode("list")}
                            >
                                <List className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Date-based Tabs */}
            <div className="space-y-4">
                <Tabs
                    value={activeTab}
                    onValueChange={setActiveTab}
                    className="w-full"
                >
                    <TabsList className="grid w-full sm:w-auto grid-cols-3 h-10">
                        <TabsTrigger
                            value="upcoming"
                            className="flex items-center gap-2 text-sm"
                        >
                            <Clock className="h-4 w-4" />
                            Upcoming
                        </TabsTrigger>
                        <TabsTrigger
                            value="present"
                            className="flex items-center gap-2 text-sm"
                        >
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                            Present
                        </TabsTrigger>
                        <TabsTrigger
                            value="past"
                            className="flex items-center gap-2 text-sm"
                        >
                            <Archive className="h-4 w-4 text-muted-foreground" />
                            Past
                        </TabsTrigger>
                    </TabsList>
                </Tabs>

                {/* Results Summary */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="text-sm text-muted-foreground">
                        Showing{" "}
                        <span className="font-medium text-foreground">
                            {filteredTrekListings.length}
                        </span>{" "}
                        of{" "}
                        <span className="font-medium text-foreground">
                            {getTrekListings().length}
                        </span>{" "}
                        treks
                    </div>
                    <div className="flex items-center gap-2">
                        {(selectedSourceCities.length > 0 ||
                            selectedDestinations.length > 0 ||
                            statusFilter !== "all") && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    setSelectedSourceCities([]);
                                    setSelectedDestinations([]);
                                    setStatusFilter("all");
                                    setSearchTerm("");
                                }}
                                className="h-8"
                            >
                                Clear Filters
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {/* Content */}
            {loading ? (
                <Card>
                    <CardContent className="flex justify-center items-center h-64">
                        <div className="text-center space-y-2">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                            <div className="text-lg text-muted-foreground">
                                Loading treks...
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ) : filteredTrekListings.length === 0 ? (
                <Card>
                    <CardContent className="text-center py-16">
                        <div className="space-y-4">
                            <div className="text-6xl">🏔️</div>
                            <div className="space-y-2">
                                <h3 className="text-lg font-semibold">
                                    {getTrekListings().length === 0
                                        ? "No treks found"
                                        : "No matching treks"}
                                </h3>
                                <p className="text-muted-foreground">
                                    {getTrekListings().length === 0
                                        ? "Create your first trek to get started!"
                                        : "Try adjusting your search criteria."}
                                </p>
                            </div>
                            {getTrekListings().length === 0 && (
                                <Link to="/vendor/create-trek">
                                    <Button className="mt-4">
                                        <Plus className="h-4 w-4 mr-2" />
                                        Create Your First Trek
                                    </Button>
                                </Link>
                            )}
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-6">
                    {viewMode === "grid" ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredTrekListings.map((trek) => (
                                <TrekCard
                                    key={trek.id}
                                    trek={trek}
                                    getTrekImage={getTrekImage}
                                    onEdit={handleLimitedEdit}
                                    onView={viewTrekDetails}
                                    onToggleStatus={handleStatusToggle}
                                />
                            ))}
                        </div>
                    ) : (
                        <TrekTable
                            trekListings={filteredTrekListings}
                            loading={loading}
                            onEdit={handleLimitedEdit}
                            onView={viewTrekDetails}
                            onToggleStatus={handleStatusToggle}
                        />
                    )}
                </div>
            )}

            {/* TBR Records Section */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Layers className="h-5 w-5 text-purple-600" />
                        Trek Booking Records (TBR)
                    </CardTitle>
                    <p className="text-sm text-gray-600">
                        View and manage booking records for your treks
                    </p>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {/* TBR Summary */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-blue-700">
                                        Total TBRs
                                    </span>
                                </div>
                                <div className="text-2xl font-bold text-blue-900 mt-2">
                                    {
                                        filteredTrekListings.filter(
                                            (trek) => trek.tbr_id
                                        ).length
                                    }
                                </div>
                            </div>
                            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-green-700">
                                        Active TBRs
                                    </span>
                                </div>
                                <div className="text-2xl font-bold text-green-900 mt-2">
                                    {
                                        filteredTrekListings.filter(
                                            (trek) =>
                                                trek.tbr_id &&
                                                trek.status === "active"
                                        ).length
                                    }
                                </div>
                            </div>
                            <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-orange-700">
                                        Pending TBRs
                                    </span>
                                </div>
                                <div className="text-2xl font-bold text-orange-900 mt-2">
                                    {
                                        filteredTrekListings.filter(
                                            (trek) =>
                                                trek.tbr_id &&
                                                trek.status === "deactive"
                                        ).length
                                    }
                                </div>
                            </div>
                            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-purple-700">
                                        Total Bookings
                                    </span>
                                </div>
                                <div className="text-2xl font-bold text-purple-900 mt-2">
                                    {filteredTrekListings.reduce(
                                        (total, trek) =>
                                            total +
                                            (trek.batches?.reduce(
                                                (batchTotal, batch) =>
                                                    batchTotal +
                                                    batch.booked_slots,
                                                0
                                            ) || 0),
                                        0
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* TBR Table */}
                        <div className="border rounded-lg">
                            <div className="p-4 border-b bg-gray-50">
                                <h3 className="font-semibold text-gray-900">
                                    TBR Records
                                </h3>
                            </div>
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>TBR ID</TableHead>
                                            <TableHead>Trek Title</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Total Batches</TableHead>
                                            <TableHead>
                                                Total Bookings
                                            </TableHead>
                                            <TableHead>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredTrekListings
                                            .filter((trek) => trek.tbr_id)
                                            .map((trek) => (
                                                <TableRow key={trek.id}>
                                                    <TableCell className="font-mono text-sm">
                                                        <Badge
                                                            variant="outline"
                                                            className="font-mono"
                                                        >
                                                            {trek.tbr_id}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            {trek.images &&
                                                                trek.images
                                                                    .length >
                                                                    0 && (
                                                                    <img
                                                                        src={getTrekImageUrl(
                                                                            getBestTrekImage(
                                                                                trek.images
                                                                            )
                                                                        )}
                                                                        alt={
                                                                            trek.title
                                                                        }
                                                                        className="w-8 h-8 rounded object-cover"
                                                                        onError={(
                                                                            e
                                                                        ) => {
                                                                            e.target.src =
                                                                                "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?q=80&w=100&auto=format&fit=crop";
                                                                        }}
                                                                    />
                                                                )}
                                                            <div>
                                                                <div className="font-medium">
                                                                    {trek.title}
                                                                </div>
                                                                <div className="text-sm text-gray-500">
                                                                    {trek
                                                                        .destinationData
                                                                        ?.name ||
                                                                        "No destination"}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            variant={
                                                                trek.status ===
                                                                "active"
                                                                    ? "default"
                                                                    : "secondary"
                                                            }
                                                        >
                                                            {trek.status}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <span className="font-medium">
                                                            {trek.batches
                                                                ?.length || 0}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        <span className="font-medium">
                                                            {trek.batches?.reduce(
                                                                (
                                                                    total,
                                                                    batch
                                                                ) =>
                                                                    total +
                                                                    batch.booked_slots,
                                                                0
                                                            ) || 0}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() =>
                                                                    viewTrekDetails(
                                                                        trek
                                                                    )
                                                                }
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() =>
                                                                    navigate(
                                                                        `/vendor/edit-trek/${trek.id}`
                                                                    )
                                                                }
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* View Trek Details Dialog */}
            <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-3">
                            <span>{selectedTrek?.title}</span>
                            <Badge variant="outline" className="font-mono">
                                #{selectedTrek?.id}
                            </Badge>
                        </DialogTitle>
                    </DialogHeader>
                    {selectedTrek && (
                        <div className="space-y-6">
                            {/* Trek Images */}
                            {selectedTrek.images &&
                            selectedTrek.images.length > 0 ? (
                                <div>
                                    <h3 className="font-semibold mb-3 flex items-center">
                                        <span>
                                            Images ({selectedTrek.images.length}
                                            )
                                        </span>
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {selectedTrek.images.map(
                                            (image, index) => (
                                                <div
                                                    key={index}
                                                    className="relative group"
                                                >
                                                    <img
                                                        src={getTrekImageUrl(
                                                            image.url
                                                        )}
                                                        alt={`Trek ${
                                                            index + 1
                                                        }`}
                                                        className="w-full h-40 object-cover rounded-lg shadow-sm hover:shadow-md transition-shadow"
                                                        onError={(e) => {
                                                            e.target.src =
                                                                "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?q=80&w=500&auto=format&fit=crop";
                                                        }}
                                                    />
                                                    {image.is_cover && (
                                                        <Badge className="absolute top-2 left-2 bg-green-600 text-white text-xs">
                                                            Cover
                                                        </Badge>
                                                    )}
                                                    {image.caption && (
                                                        <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-xs p-2 rounded-b-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                                            {image.caption}
                                                        </div>
                                                    )}
                                                </div>
                                            )
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-8 bg-gray-50 rounded-lg">
                                    <div className="text-4xl mb-2">🏔️</div>
                                    <p className="text-gray-500">
                                        No images available for this trek
                                    </p>
                                </div>
                            )}

                            {/* Key Information Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="font-semibold mb-3 text-lg">
                                            Basic Information
                                        </h3>
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                                <span className="font-medium text-gray-600">
                                                    Destination:
                                                </span>
                                                <span>
                                                    {selectedTrek
                                                        .destinationData
                                                        ?.name ||
                                                        "Not specified"}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                                <span className="font-medium text-gray-600">
                                                    Cities:
                                                </span>
                                                <span>
                                                    {selectedTrek.cityDetails
                                                        ?.map(
                                                            (city) =>
                                                                city.cityName
                                                        )
                                                        .join(", ") ||
                                                        "Not specified"}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                                <span className="font-medium text-gray-600">
                                                    Duration:
                                                </span>
                                                <span>
                                                    {selectedTrek.duration}
                                                </span>
                                            </div>

                                            <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                                <span className="font-medium text-gray-600">
                                                    Price:
                                                </span>
                                                <span className="font-semibold">
                                                    ₹{selectedTrek.base_price}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Batch Information - Full Width */}
                            {selectedTrek.batches &&
                                selectedTrek.batches.length > 0 && (
                                    <div className="mt-6">
                                        <h3 className="font-semibold mb-4 text-lg flex items-center gap-2">
                                            <Layers className="h-5 w-5" />
                                            Batch Information
                                        </h3>

                                        {/* Summary Stats */}
                                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                                            <div className="grid grid-cols-5 gap-4 text-sm">
                                                <div>
                                                    <span className="text-gray-600 text-xs">
                                                        Total Capacity:
                                                    </span>
                                                    <div className="font-medium text-lg">
                                                        {selectedTrek.batches.reduce(
                                                            (sum, batch) =>
                                                                sum +
                                                                (batch.capacity ||
                                                                    0),
                                                            0
                                                        )}
                                                    </div>
                                                </div>
                                                <div>
                                                    <span className="text-gray-600 text-xs">
                                                        Total Booked:
                                                    </span>
                                                    <div className="font-medium text-lg">
                                                        {selectedTrek.batches.reduce(
                                                            (sum, batch) =>
                                                                sum +
                                                                (batch.booked_slots ||
                                                                    0),
                                                            0
                                                        )}
                                                    </div>
                                                </div>
                                                <div>
                                                    <span className="text-gray-600 text-xs">
                                                        Total Available:
                                                    </span>
                                                    <div className="font-medium text-lg text-green-600">
                                                        {selectedTrek.batches.reduce(
                                                            (sum, batch) =>
                                                                sum +
                                                                (batch.capacity ||
                                                                    0),
                                                            0
                                                        ) -
                                                            selectedTrek.batches.reduce(
                                                                (sum, batch) =>
                                                                    sum +
                                                                    (batch.booked_slots ||
                                                                        0),
                                                                0
                                                            )}
                                                    </div>
                                                </div>
                                                <div>
                                                    <span className="text-gray-600 text-xs">
                                                        Total Batches:
                                                    </span>
                                                    <div className="font-medium text-lg">
                                                        {
                                                            selectedTrek.batches
                                                                .length
                                                        }
                                                    </div>
                                                </div>
                                                <div>
                                                    <span className="text-gray-600 text-xs">
                                                        TBR IDs:
                                                    </span>
                                                    <div className="font-medium text-lg text-purple-600">
                                                        {
                                                            selectedTrek.batches.filter(
                                                                (batch) =>
                                                                    batch.tbr_id
                                                            ).length
                                                        }
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Individual Batch Details - 12 Column Grid */}
                                        <div className="space-y-4">
                                            <h4 className="font-medium text-gray-700 mb-3 text-base">
                                                Individual Batches:
                                            </h4>
                                            <div className="grid grid-cols-12 gap-3">
                                                {selectedTrek.batches.map(
                                                    (batch, index) => (
                                                        <div
                                                            key={
                                                                batch.id ||
                                                                index
                                                            }
                                                            className={`col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 border rounded-lg p-3 ${
                                                                batch.start_date &&
                                                                new Date(
                                                                    batch.start_date
                                                                ) > new Date()
                                                                    ? "border-blue-200 bg-blue-50"
                                                                    : "border-gray-200 bg-gray-50"
                                                            }`}
                                                        >
                                                            <div className="flex items-center justify-between mb-2">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="font-semibold text-sm text-gray-800">
                                                                        Batch #
                                                                        {batch.id ||
                                                                            index +
                                                                                1}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center gap-1">
                                                                    {batch.start_date &&
                                                                        new Date(
                                                                            batch.start_date
                                                                        ) >
                                                                            new Date() && (
                                                                            <Badge
                                                                                variant="default"
                                                                                className="text-xs px-1.5 py-0.5 bg-blue-600"
                                                                            >
                                                                                Upcoming
                                                                            </Badge>
                                                                        )}
                                                                </div>
                                                            </div>

                                                            {/* Date Range */}
                                                            <div className="mb-2">
                                                                <div className="text-xs text-gray-500 mb-1">
                                                                    Date Range
                                                                </div>
                                                                <div className="text-xs font-medium text-gray-800">
                                                                    {batch.start_date
                                                                        ? formatDateDDMMYYYY(
                                                                              batch.start_date
                                                                          )
                                                                        : "Not set"}{" "}
                                                                    -{" "}
                                                                    {batch.end_date
                                                                        ? formatDateDDMMYYYY(
                                                                              batch.end_date
                                                                          )
                                                                        : "Not set"}
                                                                </div>
                                                            </div>

                                                            {/* Batch Type */}
                                                            <div className="mb-2">
                                                                <div className="text-xs text-gray-500 mb-1">
                                                                    Batch Type
                                                                </div>
                                                                <div className="text-xs font-medium text-gray-800 truncate">
                                                                    Trek-based
                                                                    (First-come-first-serve)
                                                                </div>
                                                            </div>

                                                            {/* Capacity & Availability */}
                                                            <div className="grid grid-cols-3 gap-2">
                                                                <div>
                                                                    <div className="text-xs text-gray-500 mb-1">
                                                                        Capacity
                                                                    </div>
                                                                    <div className="text-xs font-medium text-gray-800">
                                                                        {batch.capacity ||
                                                                            0}
                                                                    </div>
                                                                </div>
                                                                <div>
                                                                    <div className="text-xs text-gray-500 mb-1">
                                                                        Booked
                                                                    </div>
                                                                    <div className="text-xs font-medium text-gray-800">
                                                                        {batch.booked_slots ||
                                                                            0}
                                                                    </div>
                                                                </div>
                                                                <div>
                                                                    <div className="text-xs text-gray-500 mb-1">
                                                                        Available
                                                                    </div>
                                                                    <div className="text-xs font-medium text-green-600">
                                                                        {(batch.capacity ||
                                                                            0) -
                                                                            (batch.booked_slots ||
                                                                                0)}
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* TBR ID if available - Enhanced Display */}
                                                            {batch.tbr_id && (
                                                                <div className="mt-2 pt-2 border-t border-gray-200">
                                                                    <div className="flex items-center justify-between">
                                                                        <div className="text-xs text-gray-500">
                                                                            TBR
                                                                            ID
                                                                        </div>
                                                                        <Badge
                                                                            variant="outline"
                                                                            className="text-xs px-1.5 py-0.5 font-mono bg-purple-100 text-purple-700"
                                                                        >
                                                                            {
                                                                                batch.tbr_id
                                                                            }
                                                                        </Badge>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                            <div className="space-y-4">
                                {/* Activities */}
                                {selectedTrek.activityDetails &&
                                    selectedTrek.activityDetails.length > 0 && (
                                        <div>
                                            <h3 className="font-semibold mb-3 text-lg">
                                                Activities
                                            </h3>
                                            <div className="grid grid-cols-1 gap-2">
                                                {selectedTrek.activityDetails.map(
                                                    (activity, index) => (
                                                        <Badge
                                                            key={index}
                                                            variant="outline"
                                                            className="text-sm justify-start"
                                                        >
                                                            {activity.name}
                                                        </Badge>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    )}

                                {/* Inclusions & Exclusions */}
                                <div className="space-y-4">
                                    {selectedTrek.inclusions &&
                                        selectedTrek.inclusions.length > 0 && (
                                            <div>
                                                <h3 className="font-semibold mb-2 text-green-600">
                                                    Inclusions
                                                </h3>
                                                <ul className="space-y-1 text-sm">
                                                    {selectedTrek.inclusions.map(
                                                        (item, index) => (
                                                            <li
                                                                key={index}
                                                                className="flex items-center"
                                                            >
                                                                <CheckCircle2 className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                                                                {item}
                                                            </li>
                                                        )
                                                    )}
                                                </ul>
                                            </div>
                                        )}
                                    {selectedTrek.exclusions &&
                                        selectedTrek.exclusions.length > 0 && (
                                            <div>
                                                <h3 className="font-semibold mb-2 text-red-600">
                                                    Exclusions
                                                </h3>
                                                <ul className="space-y-1 text-sm">
                                                    {selectedTrek.exclusions.map(
                                                        (item, index) => (
                                                            <li
                                                                key={index}
                                                                className="flex items-center"
                                                            >
                                                                <XCircle className="h-4 w-4 text-red-500 mr-2 flex-shrink-0" />
                                                                {item}
                                                            </li>
                                                        )
                                                    )}
                                                </ul>
                                            </div>
                                        )}
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <h3 className="font-semibold mb-2 text-lg">
                                    Description
                                </h3>
                                <p className="text-gray-600 leading-relaxed">
                                    {selectedTrek.description ||
                                        "No description available"}
                                </p>
                            </div>

                            {/* Accommodations */}
                            {selectedTrek.accommodations &&
                                selectedTrek.accommodations.length > 0 && (
                                    <div>
                                        <h3 className="font-semibold mb-3 text-lg flex items-center gap-2">
                                            <Bed className="h-5 w-5 text-teal-600" />
                                            Accommodations
                                        </h3>
                                        <div className="space-y-3">
                                            {selectedTrek.accommodations.map(
                                                (accommodation, index) => (
                                                    <div
                                                        key={index}
                                                        className="border rounded-lg p-4 bg-teal-50 border-teal-200"
                                                    >
                                                        <div className="flex items-center justify-between mb-2">
                                                            <h4 className="font-medium text-teal-700">
                                                                Night{" "}
                                                                {accommodation
                                                                    .details
                                                                    ?.night ||
                                                                    accommodation.night ||
                                                                    index + 1}
                                                            </h4>
                                                            <Badge
                                                                variant="outline"
                                                                className="text-xs bg-teal-100 text-teal-700 border-teal-300"
                                                            >
                                                                {accommodation.type ||
                                                                    "Not specified"}
                                                            </Badge>
                                                        </div>
                                                        <div className="text-sm text-gray-700">
                                                            <span className="font-medium">
                                                                Location:
                                                            </span>{" "}
                                                            {accommodation
                                                                .details
                                                                ?.location ||
                                                                accommodation.location ||
                                                                "Not specified"}
                                                        </div>
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}

                            {/* Trek Captain */}
                            {selectedTrek.captain && (
                                <div>
                                    <h3 className="font-semibold mb-3 text-lg flex items-center gap-2">
                                        <UserCheck className="h-5 w-5 text-blue-600" />
                                        Trek Captain
                                    </h3>
                                    <div className="border rounded-lg p-4 bg-blue-50 border-blue-200">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <span className="text-sm font-medium text-gray-600">
                                                    Name:
                                                </span>
                                                <div className="text-sm text-gray-800 font-medium">
                                                    {selectedTrek.captain
                                                        .name ||
                                                        "Not specified"}
                                                </div>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-600">
                                                    Email:
                                                </span>
                                                <div className="text-sm text-gray-800">
                                                    {selectedTrek.captain
                                                        .email ||
                                                        "Not specified"}
                                                </div>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-600">
                                                    Phone:
                                                </span>
                                                <div className="text-sm text-gray-800">
                                                    {selectedTrek.captain
                                                        .phone ||
                                                        "Not specified"}
                                                </div>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-gray-600">
                                                    Status:
                                                </span>
                                                <Badge
                                                    variant={
                                                        selectedTrek.captain
                                                            .status === "active"
                                                            ? "default"
                                                            : "secondary"
                                                    }
                                                    className="text-xs"
                                                >
                                                    {selectedTrek.captain
                                                        .status || "Unknown"}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Itinerary */}
                            {selectedTrek.itinerary &&
                                selectedTrek.itinerary.length > 0 && (
                                    <div>
                                        <h3 className="font-semibold mb-3 text-lg">
                                            Itinerary
                                        </h3>
                                        <div className="space-y-3">
                                            {selectedTrek.itinerary.map(
                                                (day, index) => (
                                                    <div
                                                        key={index}
                                                        className="border rounded-lg p-4 bg-gray-50"
                                                    >
                                                        <h4 className="font-medium mb-3 text-blue-600">
                                                            Day{" "}
                                                            {day.day ||
                                                                index + 1}
                                                        </h4>
                                                        <ul className="space-y-2">
                                                            {day.activities &&
                                                                day.activities.map(
                                                                    (
                                                                        activity,
                                                                        actIndex
                                                                    ) => (
                                                                        <li
                                                                            key={
                                                                                actIndex
                                                                            }
                                                                            className="flex items-start"
                                                                        >
                                                                            <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                                                                            <span className="text-sm">
                                                                                {
                                                                                    activity
                                                                                }
                                                                            </span>
                                                                        </li>
                                                                    )
                                                                )}
                                                        </ul>
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}
                        </div>
                    )}
                    <div className="flex justify-end pt-4">
                        <Button onClick={() => setIsViewDialogOpen(false)}>
                            Close
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Limited Trek Edit Popup */}
            <LimitedTrekEdit
                trek={selectedTrekForEdit}
                isOpen={isLimitedEditOpen}
                onClose={() => {
                    setIsLimitedEditOpen(false);
                    setSelectedTrekForEdit(null);
                }}
                onSuccess={() => {
                    loadTreks(); // Refresh treks after successful edit
                }}
            />
        </div>
    );
};

// Check if trek editing is allowed based on 3-day rule
const isEditingAllowed = (trek) => {
    // If trek has already been edited, editing is not allowed
    if (trek.has_been_edited === 1) {
        return false;
    }

    // If no batches exist, editing is not allowed
    if (!trek.batches || trek.batches.length === 0) {
        return false;
    }

    // Find the earliest batch start date
    const earliestBatch = trek.batches.reduce((earliest, batch) => {
        if (!batch.start_date) return earliest;
        const batchDate = new Date(batch.start_date);
        if (!earliest || batchDate < earliest) {
            return batchDate;
        }
        return earliest;
    }, null);

    if (!earliestBatch) {
        return false;
    }

    // Calculate 3 days before the earliest batch
    const threeDaysBefore = new Date(earliestBatch);
    threeDaysBefore.setDate(threeDaysBefore.getDate() - 3);

    // Check if current date is before the 3-day cutoff
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return today < threeDaysBefore;
};

// Get editing deadline information for display
const getEditingDeadlineInfo = (trek) => {
    if (trek.has_been_edited === 1) {
        return "Already edited";
    }

    if (!trek.batches || trek.batches.length === 0) {
        return "No batches available";
    }

    // Find the earliest batch start date
    const earliestBatch = trek.batches.reduce((earliest, batch) => {
        if (!batch.start_date) return earliest;
        const batchDate = new Date(batch.start_date);
        if (!earliest || batchDate < earliest) {
            return batchDate;
        }
        return earliest;
    }, null);

    if (!earliestBatch) {
        return "No valid batch dates";
    }

    // Calculate 3 days before the earliest batch
    const threeDaysBefore = new Date(earliestBatch);
    threeDaysBefore.setDate(threeDaysBefore.getDate() - 3);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (today >= threeDaysBefore) {
        return `Editing closed (deadline: ${threeDaysBefore.toLocaleDateString()})`;
    } else {
        const daysLeft = Math.ceil(
            (threeDaysBefore - today) / (1000 * 60 * 60 * 24)
        );
        return `Edit by: ${threeDaysBefore.toLocaleDateString()} (${daysLeft} days left)`;
    }
};

// Trek Card Component
const TrekCard = ({ trek, getTrekImage, onEdit, onView, onToggleStatus }) => {
    // Get the best image for display (prioritize cover image)
    const getBestTrekImage = (images) => {
        if (!images || images.length === 0) return null;

        // First try to find cover image
        const coverImage = images.find((img) => img.is_cover);
        if (coverImage) {
            return coverImage.url;
        }

        // Fallback to first image
        return images[0].url;
    };

    // Debug the final image URL
    const finalImageUrl =
        trek.images && trek.images.length > 0
            ? getTrekImageUrl(getBestTrekImage(trek.images))
            : null;

    return (
        <Card className="hover:shadow-lg transition-all duration-200 group overflow-hidden">
            <CardContent className="p-0">
                <div className="relative">
                    {trek.images && trek.images.length > 0 ? (
                        <img
                            src={finalImageUrl}
                            alt={trek.title}
                            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
                            onError={(e) => {
                                e.target.src =
                                    "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?q=80&w=500&auto=format&fit=crop";
                            }}
                        />
                    ) : (
                        <div className="w-full h-48 bg-gradient-to-br from-blue-100 to-indigo-200 flex items-center justify-center">
                            <div className="text-center text-gray-500">
                                <div className="text-4xl mb-2">🏔️</div>
                                <div className="text-sm">No Image</div>
                            </div>
                        </div>
                    )}

                    {/* Status Badge */}
                    <Badge
                        variant={
                            trek.status === "active" ? "default" : "secondary"
                        }
                        className="absolute top-3 right-3"
                    >
                        {trek.status}
                    </Badge>

                    {/* Trek ID Badge */}
                    <Badge
                        variant="outline"
                        className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm font-mono text-xs"
                    >
                        #{trek.id}
                    </Badge>

                    {/* TBR ID Badge */}
                    {trek.tbr_id && (
                        <Badge
                            variant="outline"
                            className="absolute top-12 left-3 bg-purple-100 text-purple-700 font-mono text-xs"
                        >
                            {trek.tbr_id}
                        </Badge>
                    )}

                    {/* Image Count Badge */}
                    {trek.images && trek.images.length > 1 && (
                        <Badge
                            variant="secondary"
                            className="absolute bottom-3 left-3 bg-black/70 text-white text-xs"
                        >
                            +{trek.images.length - 1} more
                        </Badge>
                    )}
                </div>

                <div className="p-5 space-y-4">
                    {/* Title and Description */}
                    <div className="space-y-2">
                        <h3 className="font-semibold text-lg leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                            {trek.title}
                        </h3>
                        <p className="text-gray-600 text-sm line-clamp-2 leading-relaxed">
                            {trek.description}
                        </p>
                    </div>

                    {/* Key Information Grid */}
                    <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center text-gray-600">
                            <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
                            <span className="truncate">
                                {trek.destinationData?.name || "Not specified"}
                            </span>
                        </div>
                        <div className="flex items-center text-gray-600">
                            <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
                            <span>{trek.duration}</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                            <DollarSign className="h-4 w-4 mr-2 flex-shrink-0" />
                            <span className="font-medium">
                                ₹{trek.base_price}
                            </span>
                        </div>
                        <div className="flex items-center text-gray-600">
                            <Users className="h-4 w-4 mr-2 flex-shrink-0" />
                            <span>
                                {trek.totalBooked}/{trek.totalCapacity}
                            </span>
                        </div>
                    </div>

                    {/* Batch Summary */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <div className="flex items-center justify-between text-xs text-blue-700 font-medium mb-2">
                            <span className="flex items-center gap-1">
                                <Layers className="h-3 w-3" />
                                BATCH SUMMARY
                            </span>
                            <span className="text-blue-600">
                                {trek.batchCount} batches
                            </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                                <span className="text-gray-600">Total:</span>
                                <div className="font-medium text-gray-800">
                                    {trek.totalBooked}/{trek.totalCapacity}
                                </div>
                            </div>
                            <div>
                                <span className="text-gray-600">
                                    Available:
                                </span>
                                <div className="font-medium text-gray-800">
                                    {trek.availableSlots}
                                </div>
                            </div>
                        </div>
                        {trek.upcomingBatches &&
                            trek.upcomingBatches.length > 0 && (
                                <div className="mt-2 pt-2 border-t border-blue-200">
                                    <div className="text-xs text-blue-600 font-medium">
                                        {trek.upcomingBatches.length} upcoming
                                        batches
                                    </div>
                                </div>
                            )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2 pt-2">
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onView(trek)}
                            className="flex-1 h-8"
                        >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                        </Button>
                        {(() => {
                            const canEdit = isEditingAllowed(trek);
                            if (trek.has_been_edited === 1) {
                                return (
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        disabled
                                        className="flex-1 h-8"
                                        title="Trek has already been edited"
                                    >
                                        <Edit className="h-4 w-4 mr-1" />
                                        Edited
                                    </Button>
                                );
                            } else if (canEdit) {
                                return (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => onEdit(trek)}
                                        className="flex-1 h-8"
                                    >
                                        <Edit className="h-4 w-4 mr-1" />
                                        Edit
                                    </Button>
                                );
                            } else {
                                return (
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        disabled
                                        className="flex-1 h-8"
                                        title={getEditingDeadlineInfo(trek)}
                                    >
                                        <Edit className="h-4 w-4 mr-1" />
                                        Edit
                                    </Button>
                                );
                            }
                        })()}
                        <Button
                            size="sm"
                            variant={
                                trek.status === "active"
                                    ? "secondary"
                                    : "default"
                            }
                            onClick={() => onToggleStatus(trek)}
                            className="flex-1 h-8"
                        >
                            {trek.status === "active"
                                ? "Deactivate"
                                : "Activate"}
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

// Trek Table Component
const TrekTable = ({
    trekListings,
    loading,
    onEdit,
    onView,
    onToggleStatus,
}) => {
    if (loading) {
        return (
            <Card>
                <CardContent className="flex justify-center items-center h-64">
                    <div className="text-center space-y-2">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                        <div className="text-lg text-muted-foreground">
                            Loading treks...
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardContent className="p-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="font-semibold">
                                Trek Info
                            </TableHead>
                            <TableHead className="font-semibold">
                                Batch Summary
                            </TableHead>
                            <TableHead className="font-semibold">
                                Location
                            </TableHead>
                            <TableHead className="font-semibold">
                                Pricing & Capacity
                            </TableHead>
                            <TableHead className="font-semibold">
                                Status
                            </TableHead>
                            <TableHead className="font-semibold text-right">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {trekListings.map((trek) => {
                            return (
                                <TableRow
                                    key={trek.id}
                                    className="hover:bg-muted/50 transition-colors"
                                >
                                    <TableCell className="max-w-[300px]">
                                        <div className="space-y-2">
                                            <div>
                                                <div className="font-medium text-sm leading-tight">
                                                    {trek.title}
                                                </div>
                                                <div className="text-xs text-muted-foreground mt-1">
                                                    {trek.duration}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-muted-foreground">
                                                    Trek ID: {trek.id}
                                                </span>
                                                <Badge
                                                    variant="outline"
                                                    className="text-xs px-1.5 py-0.5 font-mono"
                                                >
                                                    #{trek.id}
                                                </Badge>
                                                {trek.tbr_id && (
                                                    <Badge
                                                        variant="outline"
                                                        className="text-xs px-1.5 py-0.5 font-mono bg-purple-100 text-purple-700"
                                                    >
                                                        {trek.tbr_id}
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="whitespace-nowrap">
                                        <div className="text-sm">
                                            <div className="flex items-center gap-1 mb-1">
                                                <Layers className="h-3 w-3 text-blue-600" />
                                                <span className="font-medium">
                                                    {trek.batchCount} batches
                                                </span>
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {trek.totalBooked}/
                                                {trek.totalCapacity} booked
                                            </div>
                                            {trek.upcomingBatches &&
                                                trek.upcomingBatches.length >
                                                    0 && (
                                                    <div className="text-xs text-blue-600 font-medium">
                                                        {
                                                            trek.upcomingBatches
                                                                .length
                                                        }{" "}
                                                        upcoming
                                                    </div>
                                                )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="max-w-[200px]">
                                        <div className="space-y-1">
                                            <div className="text-sm font-medium">
                                                {trek.destinationData?.name ||
                                                    "Not specified"}
                                            </div>
                                            {trek.cityDetails &&
                                                trek.cityDetails.length > 0 && (
                                                    <div className="text-xs text-muted-foreground">
                                                        {trek.cityDetails
                                                            .map(
                                                                (city) =>
                                                                    city.cityName
                                                            )
                                                            .join(", ")}
                                                    </div>
                                                )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="whitespace-nowrap">
                                        <div className="space-y-1">
                                            <div className="text-sm font-medium">
                                                ₹{trek.base_price}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {trek.availableSlots} available
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={
                                                trek.status === "active"
                                                    ? "default"
                                                    : trek.status === "draft"
                                                    ? "secondary"
                                                    : "outline"
                                            }
                                            className="whitespace-nowrap"
                                        >
                                            {trek.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => onView(trek)}
                                                className="h-8 w-8 p-0"
                                                title="View Details"
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            {(() => {
                                                const canEdit =
                                                    isEditingAllowed(trek);
                                                if (
                                                    trek.has_been_edited === 1
                                                ) {
                                                    return (
                                                        <Button
                                                            size="sm"
                                                            variant="secondary"
                                                            disabled
                                                            className="h-8 w-8 p-0"
                                                            title="Trek has already been edited"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    );
                                                } else if (canEdit) {
                                                    return (
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() =>
                                                                onEdit(trek)
                                                            }
                                                            className="h-8 w-8 p-0"
                                                            title="Edit Trek"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    );
                                                } else {
                                                    return (
                                                        <Button
                                                            size="sm"
                                                            variant="secondary"
                                                            disabled
                                                            className="h-8 w-8 p-0"
                                                            title={getEditingDeadlineInfo(
                                                                trek
                                                            )}
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    );
                                                }
                                            })()}
                                            <Button
                                                size="sm"
                                                variant={
                                                    trek.status === "active"
                                                        ? "secondary"
                                                        : "default"
                                                }
                                                onClick={() =>
                                                    onToggleStatus(trek)
                                                }
                                                className="h-8 px-2 text-xs"
                                                title={
                                                    trek.status === "active"
                                                        ? "Deactivate"
                                                        : "Activate"
                                                }
                                            >
                                                {trek.status === "active"
                                                    ? "Deactivate"
                                                    : "Activate"}
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
};

export default Treks;
