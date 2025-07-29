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
    Trash2,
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
    DialogFooter,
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

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className={cn(
                        "w-full justify-between h-10 min-h-[40px]",
                        className
                    )}
                >
                    <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
                        {selected.length === 0 ? (
                            <span className="text-muted-foreground text-sm">
                                {placeholder || "Select options..."}
                            </span>
                        ) : (
                            selected.map((value) => {
                                const option = options.find(
                                    (o) => o.value === value
                                );
                                return (
                                    <Badge
                                        key={value}
                                        variant="secondary"
                                        className="px-2 py-1 text-xs flex items-center gap-1.5 max-w-full"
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
                                            className="ml-0.5 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2 flex-shrink-0"
                                        >
                                            <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                                        </button>
                                    </Badge>
                                );
                            })
                        )}
                    </div>
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent
                className="w-[--radix-popper-anchor-width] p-0"
                align="start"
            >
                <Command>
                    <CommandInput
                        placeholder="Search options..."
                        className="h-9"
                    />
                    <CommandList className="max-h-[200px]">
                        <CommandEmpty className="py-6 text-center text-sm">
                            No options found.
                        </CommandEmpty>
                        <CommandGroup>
                            {options.map((option) => (
                                <CommandItem
                                    key={option.value}
                                    value={option.value}
                                    onSelect={() => handleSelect(option.value)}
                                    className="cursor-pointer"
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            selected.includes(option.value)
                                                ? "opacity-100"
                                                : "opacity-0"
                                        )}
                                    />
                                    <span className="truncate">
                                        {option.label}
                                    </span>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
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
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

    // Advanced filter states
    const [selectedSourceCities, setSelectedSourceCities] = useState([]);
    const [selectedDestinations, setSelectedDestinations] = useState([]);
    const [selectedTrekTypes, setSelectedTrekTypes] = useState([]);
    const [selectedDifficulties, setSelectedDifficulties] = useState([]);
    const [activeTab, setActiveTab] = useState("upcoming"); // upcoming, present, past
    const [priceRange, setPriceRange] = useState({ min: "", max: "" });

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

    // Transform treks into batch-wise listing
    const getBatchListings = () => {
        const batchListings = [];

        treks.forEach((trek) => {
            if (trek.batches && trek.batches.length > 0) {
                trek.batches.forEach((batch) => {
                    batchListings.push({
                        ...batch,
                        trek: trek,
                        trekId: trek.id,
                        trekTitle: trek.title,
                        trekDescription: trek.description,
                        trekStatus: trek.status,
                        trekImages: trek.images,
                        destinationData: trek.destinationData,
                        cityDetails: trek.cityDetails,
                        duration: trek.duration,
                        difficulty: trek.difficulty,
                        trek_type: trek.trek_type,
                        base_price: trek.base_price,
                        activityDetails: trek.activityDetails,
                        inclusions: trek.inclusions,
                        exclusions: trek.exclusions,
                    });
                });
            } else {
                // If trek has no batches, create a placeholder batch
                batchListings.push({
                    id: `trek-${trek.id}`,
                    tbr_id: null,
                    trek_id: trek.id,
                    start_date: null,
                    end_date: null,
                    capacity: 0,
                    booked_slots: 0,
                    available_slots: 0,
                    is_boarding_point: false,
                    city_id: null,
                    trek: trek,
                    trekId: trek.id,
                    trekTitle: trek.title,
                    trekDescription: trek.description,
                    trekStatus: trek.status,
                    trekImages: trek.images,
                    destinationData: trek.destinationData,
                    cityDetails: trek.cityDetails,
                    duration: trek.duration,
                    difficulty: trek.difficulty,
                    trek_type: trek.trek_type,
                    base_price: trek.base_price,
                    activityDetails: trek.activityDetails,
                    inclusions: trek.inclusions,
                    exclusions: trek.exclusions,
                    hasNoBatches: true,
                });
            }
        });

        return batchListings;
    };

    // Get unique filter options from batch listings
    const getUniqueOptions = () => {
        const batchListings = getBatchListings();

        const sourceCities = [
            ...new Set(
                batchListings.flatMap(
                    (batch) =>
                        batch.cityDetails?.map((city) => city.cityName) || []
                )
            ),
        ].filter(Boolean);

        const destinations = [
            ...new Set(
                batchListings
                    .map((batch) => batch.destinationData?.name)
                    .filter(Boolean)
            ),
        ];

        const trekTypes = [
            ...new Set(
                batchListings.map((batch) => batch.trek_type).filter(Boolean)
            ),
        ];
        const difficulties = [
            ...new Set(
                batchListings.map((batch) => batch.difficulty).filter(Boolean)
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
            trekTypes: trekTypes.map((type) => ({ value: type, label: type })),
            difficulties: difficulties.map((diff) => ({
                value: diff,
                label: diff,
            })),
        };
    };

    // Enhanced filtering logic for batch listings
    const filteredBatchListings = getBatchListings().filter((batch) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Date-based filtering
        let matchesDateFilter = true;
        if (batch.start_date) {
            const batchStartDate = new Date(batch.start_date);
            if (activeTab === "past") {
                matchesDateFilter = batchStartDate < today;
            } else if (activeTab === "present") {
                matchesDateFilter =
                    batchStartDate.toDateString() === today.toDateString();
            } else if (activeTab === "upcoming") {
                matchesDateFilter = batchStartDate > today;
            }
        } else {
            // For treks without batches, show in upcoming
            matchesDateFilter = activeTab === "upcoming";
        }

        // Search filtering
        const matchesSearch =
            searchTerm === "" ||
            (batch.trekTitle?.toLowerCase() || "").includes(
                searchTerm.toLowerCase()
            ) ||
            (batch.destinationData?.name?.toLowerCase() || "").includes(
                searchTerm.toLowerCase()
            ) ||
            (batch.trekDescription?.toLowerCase() || "").includes(
                searchTerm.toLowerCase()
            ) ||
            (
                batch.cityDetails
                    ?.map((city) => city.cityName)
                    .join(" ")
                    .toLowerCase() || ""
            ).includes(searchTerm.toLowerCase()) ||
            (batch.trekId?.toString() || "").includes(searchTerm) ||
            // Search in TBR ID
            (batch.tbr_id || `TBR${String(batch.id).padStart(7, "0")}`)
                .toLowerCase()
                .includes(searchTerm.toLowerCase());

        // Status filtering
        const matchesStatus =
            statusFilter === "all" || batch.trekStatus === statusFilter;

        // Source cities filtering
        const matchesSourceCities =
            selectedSourceCities.length === 0 ||
            batch.cityDetails?.some((city) =>
                selectedSourceCities.includes(city.cityName)
            );

        // Destinations filtering
        const matchesDestinations =
            selectedDestinations.length === 0 ||
            (batch.destinationData?.name &&
                selectedDestinations.includes(batch.destinationData.name));

        // Trek types filtering
        const matchesTrekTypes =
            selectedTrekTypes.length === 0 ||
            (batch.trek_type && selectedTrekTypes.includes(batch.trek_type));

        // Difficulties filtering
        const matchesDifficulties =
            selectedDifficulties.length === 0 ||
            (batch.difficulty &&
                selectedDifficulties.includes(batch.difficulty));

        // Price range filtering
        const matchesPriceRange =
            (!priceRange.min ||
                batch.base_price >= parseFloat(priceRange.min)) &&
            (!priceRange.max || batch.base_price <= parseFloat(priceRange.max));

        return (
            matchesDateFilter &&
            matchesSearch &&
            matchesStatus &&
            matchesSourceCities &&
            matchesDestinations &&
            matchesTrekTypes &&
            matchesDifficulties &&
            matchesPriceRange
        );
    });

    // Export functionality
    const handleExportCsv = () => {
        const headers = [
            "Trek ID",
            "Trek Title",
            "Batch ID",
            "TBR ID",
            "Start Date",
            "End Date",
            "Destination",
            "Cities",
            "Duration",
            "Difficulty",
            "Trek Type",
            "Base Price",
            "Status",
            "Capacity",
            "Booked Slots",
            "Available Slots",
            "Created Date",
        ];

        const escapeCsvField = (field) => {
            const str = String(field || "");
            if (str.includes(",") || str.includes('"') || str.includes("\n")) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        };

        const rows = filteredBatchListings.map((batch) => {
            const totalCapacity = batch.capacity || 0;
            const totalBooked = batch.booked_slots || 0;
            const availableSlots = totalCapacity - totalBooked;

            return [
                batch.trekId,
                batch.trekTitle,
                batch.id,
                batch.tbr_id || `TBR${String(batch.id).padStart(7, "0")}`,
                batch.start_date || "No date set",
                batch.end_date || "No date set",
                batch.destinationData?.name || "",
                batch.cityDetails?.map((city) => city.cityName).join(", ") ||
                    "",
                batch.duration,
                batch.difficulty,
                batch.trek_type,
                batch.base_price,
                batch.trekStatus,
                totalCapacity,
                totalBooked,
                availableSlots,
                new Date(batch.trek.created_at).toLocaleDateString(),
            ];
        });

        const csvContent = [
            headers.map(escapeCsvField).join(","),
            ...rows.map((row) => row.map(escapeCsvField).join(",")),
        ].join("\n");

        const encodedUri = encodeURIComponent(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", `data:text/csv;charset=utf-8,${encodedUri}`);
        link.setAttribute("download", "batch_listings_export.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast.success("Batch listings exported successfully!");
    };

    // Handle trek deletion
    const handleDeleteTrek = async () => {
        if (!selectedTrek) return;

        try {
            const response = await apiVendor.deleteTrek(selectedTrek.id);
            if (response.success) {
                toast.success("Trek deleted successfully!");
                setTreks(treks.filter((trek) => trek.id !== selectedTrek.id));
                setSelectedTrek(null);
                setIsDeleteDialogOpen(false);
            } else {
                toast.error("Failed to delete trek");
            }
        } catch (error) {
            console.error("Error deleting trek:", error);
            toast.error("Failed to delete trek: " + error.message);
        }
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

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h1 className="text-3xl font-bold tracking-tight">
                    Batch Management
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
                                    placeholder="Search treks, destinations, trek ID, or TBR ID..."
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
                                htmlFor="trek-types"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                Trek Types
                            </Label>
                            <MultiSelect
                                id="trek-types"
                                options={uniqueOptions.trekTypes}
                                selected={selectedTrekTypes}
                                onSelect={setSelectedTrekTypes}
                                placeholder="Select trek types..."
                            />
                        </div>
                    </div>

                    {/* Second row of filters */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                        <div className="space-y-2">
                            <Label
                                htmlFor="difficulties"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                Difficulties
                            </Label>
                            <MultiSelect
                                id="difficulties"
                                options={uniqueOptions.difficulties}
                                selected={selectedDifficulties}
                                onSelect={setSelectedDifficulties}
                                placeholder="Select difficulties..."
                            />
                        </div>
                        <div className="space-y-2">
                            <Label
                                htmlFor="status-filter"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                Status
                            </Label>
                            <Select
                                value={statusFilter}
                                onValueChange={setStatusFilter}
                            >
                                <SelectTrigger
                                    id="status-filter"
                                    className="h-10"
                                >
                                    <SelectValue placeholder="Filter by status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Statuses
                                    </SelectItem>
                                    <SelectItem value="active">
                                        Active
                                    </SelectItem>
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="paused">
                                        Paused
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label
                                htmlFor="price-min"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                Min Price
                            </Label>
                            <Input
                                id="price-min"
                                type="number"
                                placeholder="Min price"
                                value={priceRange.min}
                                onChange={(e) =>
                                    setPriceRange((prev) => ({
                                        ...prev,
                                        min: e.target.value,
                                    }))
                                }
                                className="h-10"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label
                                htmlFor="price-max"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                Max Price
                            </Label>
                            <Input
                                id="price-max"
                                type="number"
                                placeholder="Max price"
                                value={priceRange.max}
                                onChange={(e) =>
                                    setPriceRange((prev) => ({
                                        ...prev,
                                        max: e.target.value,
                                    }))
                                }
                                className="h-10"
                            />
                        </div>
                        <div className="flex items-end">
                            <div className="flex items-center border rounded-md h-10">
                                <Button
                                    variant={
                                        viewMode === "grid"
                                            ? "secondary"
                                            : "ghost"
                                    }
                                    size="sm"
                                    className="rounded-r-none h-10 px-3"
                                    onClick={() => setViewMode("grid")}
                                >
                                    <Grid className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant={
                                        viewMode === "list"
                                            ? "secondary"
                                            : "ghost"
                                    }
                                    size="sm"
                                    className="rounded-l-none h-10 px-3"
                                    onClick={() => setViewMode("list")}
                                >
                                    <List className="h-4 w-4" />
                                </Button>
                            </div>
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
                            {filteredBatchListings.length}
                        </span>{" "}
                        of{" "}
                        <span className="font-medium text-foreground">
                            {getBatchListings().length}
                        </span>{" "}
                        batches
                    </div>
                    <div className="flex items-center gap-2">
                        {(selectedSourceCities.length > 0 ||
                            selectedDestinations.length > 0 ||
                            selectedTrekTypes.length > 0 ||
                            selectedDifficulties.length > 0 ||
                            priceRange.min ||
                            priceRange.max) && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    setSelectedSourceCities([]);
                                    setSelectedDestinations([]);
                                    setSelectedTrekTypes([]);
                                    setSelectedDifficulties([]);
                                    setPriceRange({ min: "", max: "" });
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
            ) : filteredBatchListings.length === 0 ? (
                <Card>
                    <CardContent className="text-center py-16">
                        <div className="space-y-4">
                            <div className="text-6xl">🏔️</div>
                            <div className="space-y-2">
                                <h3 className="text-lg font-semibold">
                                    {getBatchListings().length === 0
                                        ? "No batches found"
                                        : "No matching batches"}
                                </h3>
                                <p className="text-muted-foreground">
                                    {getBatchListings().length === 0
                                        ? "Create your first trek and add batches to get started!"
                                        : "Try adjusting your search criteria."}
                                </p>
                            </div>
                            {getBatchListings().length === 0 && (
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
                            {filteredBatchListings.map((batch) => (
                                <TrekCard
                                    key={batch.id}
                                    batch={batch}
                                    getTrekImage={getTrekImage}
                                    onEdit={(batch) =>
                                        navigate(
                                            `/vendor/edit-trek/${batch.trekId}`
                                        )
                                    }
                                    onView={viewTrekDetails}
                                    onDelete={(batch) => {
                                        setSelectedTrek(batch);
                                        setIsDeleteDialogOpen(true);
                                    }}
                                    onToggleStatus={handleStatusToggle}
                                />
                            ))}
                        </div>
                    ) : (
                        <TrekTable
                            batchListings={filteredBatchListings}
                            loading={loading}
                            onEdit={(batch) =>
                                navigate(`/vendor/edit-trek/${batch.trekId}`)
                            }
                            onView={viewTrekDetails}
                            onDelete={(batch) => {
                                setSelectedTrek(batch);
                                setIsDeleteDialogOpen(true);
                            }}
                            onToggleStatus={handleStatusToggle}
                        />
                    )}
                </div>
            )}

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Trek</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        <p>
                            Are you sure you want to delete "
                            {selectedTrek?.trekTitle}"? This action cannot be
                            undone.
                        </p>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsDeleteDialogOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDeleteTrek}
                        >
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* View Trek Details Dialog */}
            <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-3">
                            <span>{selectedTrek?.trekTitle}</span>
                            {selectedTrek?.tbr_id && (
                                <Badge variant="outline" className="font-mono">
                                    {selectedTrek.tbr_id}
                                </Badge>
                            )}
                        </DialogTitle>
                    </DialogHeader>
                    {selectedTrek && (
                        <div className="space-y-6">
                            {/* Trek Images */}
                            {selectedTrek.trekImages &&
                            selectedTrek.trekImages.length > 0 ? (
                                <div>
                                    <h3 className="font-semibold mb-3 flex items-center">
                                        <span>
                                            Images (
                                            {selectedTrek.trekImages.length})
                                        </span>
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {selectedTrek.trekImages.map(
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
                                                    Difficulty:
                                                </span>
                                                <Badge
                                                    variant={
                                                        selectedTrek.difficulty ===
                                                        "easy"
                                                            ? "default"
                                                            : selectedTrek.difficulty ===
                                                              "moderate"
                                                            ? "secondary"
                                                            : "destructive"
                                                    }
                                                >
                                                    {selectedTrek.difficulty}
                                                </Badge>
                                            </div>
                                            <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                                <span className="font-medium text-gray-600">
                                                    Price:
                                                </span>
                                                <span className="font-semibold">
                                                    ₹{selectedTrek.base_price}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                                <span className="font-medium text-gray-600">
                                                    Trek Type:
                                                </span>
                                                <span>
                                                    {selectedTrek.trek_type}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Batch Information */}
                                    {selectedTrek.batches &&
                                        selectedTrek.batches.length > 0 && (
                                            <div>
                                                <h3 className="font-semibold mb-3 text-lg">
                                                    Batch Information
                                                </h3>
                                                <div className="space-y-3">
                                                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                                        <span className="font-medium text-gray-600">
                                                            Total Capacity:
                                                        </span>
                                                        <span>
                                                            {selectedTrek.batches.reduce(
                                                                (sum, batch) =>
                                                                    sum +
                                                                    (batch.capacity ||
                                                                        0),
                                                                0
                                                            )}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                                        <span className="font-medium text-gray-600">
                                                            Total Booked:
                                                        </span>
                                                        <span>
                                                            {selectedTrek.batches.reduce(
                                                                (sum, batch) =>
                                                                    sum +
                                                                    (batch.booked_slots ||
                                                                        0),
                                                                0
                                                            )}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                                        <span className="font-medium text-gray-600">
                                                            Available Slots:
                                                        </span>
                                                        <span>
                                                            {selectedTrek.batches.reduce(
                                                                (sum, batch) =>
                                                                    sum +
                                                                    (batch.available_slots ||
                                                                        0),
                                                                0
                                                            )}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                                        <span className="font-medium text-gray-600">
                                                            Number of Batches:
                                                        </span>
                                                        <span>
                                                            {
                                                                selectedTrek
                                                                    .batches
                                                                    .length
                                                            }
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                </div>

                                <div className="space-y-4">
                                    {/* Activities */}
                                    {selectedTrek.activityDetails &&
                                        selectedTrek.activityDetails.length >
                                            0 && (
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
                                            selectedTrek.inclusions.length >
                                                0 && (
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
                                            selectedTrek.exclusions.length >
                                                0 && (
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
                            </div>

                            {/* Description */}
                            <div>
                                <h3 className="font-semibold mb-2 text-lg">
                                    Description
                                </h3>
                                <p className="text-gray-600 leading-relaxed">
                                    {selectedTrek.trekDescription}
                                </p>
                            </div>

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
                    <DialogFooter>
                        <Button onClick={() => setIsViewDialogOpen(false)}>
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

// Trek Card Component
const TrekCard = ({
    batch,
    getTrekImage,
    onEdit,
    onView,
    onDelete,
    onToggleStatus,
}) => {
    // Calculate total capacity and booked slots from batches
    const totalCapacity = batch.capacity || 0;
    const totalBooked = batch.booked_slots || 0;
    const availableSlots = totalCapacity - totalBooked;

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
        batch.trekImages && batch.trekImages.length > 0
            ? getTrekImageUrl(getBestTrekImage(batch.trekImages))
            : null;

    return (
        <Card className="hover:shadow-lg transition-all duration-200 group overflow-hidden">
            <CardContent className="p-0">
                <div className="relative">
                    {batch.trekImages && batch.trekImages.length > 0 ? (
                        <img
                            src={finalImageUrl}
                            alt={batch.trekTitle}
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
                            batch.trekStatus === "active"
                                ? "default"
                                : "secondary"
                        }
                        className="absolute top-3 right-3"
                    >
                        {batch.trekStatus}
                    </Badge>

                    {/* TBR ID Badge */}
                    {batch.tbr_id && (
                        <Badge
                            variant="outline"
                            className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm font-mono text-xs"
                        >
                            {batch.tbr_id}
                        </Badge>
                    )}

                    {/* Image Count Badge */}
                    {batch.trekImages && batch.trekImages.length > 1 && (
                        <Badge
                            variant="secondary"
                            className="absolute bottom-3 left-3 bg-black/70 text-white text-xs"
                        >
                            +{batch.trekImages.length - 1} more
                        </Badge>
                    )}
                </div>

                <div className="p-5 space-y-4">
                    {/* Title and Description */}
                    <div className="space-y-2">
                        <h3 className="font-semibold text-lg leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                            {batch.trekTitle}
                        </h3>
                        <p className="text-gray-600 text-sm line-clamp-2 leading-relaxed">
                            {batch.trekDescription}
                        </p>
                    </div>

                    {/* Key Information Grid */}
                    <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center text-gray-600">
                            <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
                            <span className="truncate">
                                {batch.destinationData?.name || "Not specified"}
                            </span>
                        </div>
                        <div className="flex items-center text-gray-600">
                            <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
                            <span>{batch.duration}</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                            <DollarSign className="h-4 w-4 mr-2 flex-shrink-0" />
                            <span className="font-medium">
                                ₹{batch.base_price}
                            </span>
                        </div>
                        <div className="flex items-center text-gray-600">
                            <Users className="h-4 w-4 mr-2 flex-shrink-0" />
                            <span>
                                {availableSlots}/{totalCapacity}
                            </span>
                        </div>
                    </div>

                    {/* Batch Details (if available) */}
                    {!batch.hasNoBatches && batch.start_date && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                            <div className="flex items-center justify-between text-xs text-blue-700 font-medium mb-2">
                                <span>BATCH SCHEDULE</span>
                                <span className="text-blue-600">
                                    {batch.tbr_id}
                                </span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                                <div>
                                    <span className="text-gray-600">
                                        Start:
                                    </span>
                                    <div className="font-medium text-gray-800">
                                        {new Date(
                                            batch.start_date
                                        ).toLocaleDateString()}
                                    </div>
                                </div>
                                <div>
                                    <span className="text-gray-600">End:</span>
                                    <div className="font-medium text-gray-800">
                                        {new Date(
                                            batch.end_date
                                        ).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* No Batches Warning */}
                    {batch.hasNoBatches && (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                            <div className="flex items-center text-xs text-amber-700 font-medium">
                                <span>⚠️ NO BATCHES CREATED</span>
                            </div>
                            <div className="text-xs text-amber-600 mt-1">
                                Create batches to start accepting bookings
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2 pt-2">
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onView(batch)}
                            className="flex-1 h-8"
                        >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onEdit(batch)}
                            className="flex-1 h-8"
                        >
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                        </Button>
                        <Button
                            size="sm"
                            variant={
                                batch.trekStatus === "active"
                                    ? "secondary"
                                    : "default"
                            }
                            onClick={() => onToggleStatus(batch)}
                            className="flex-1 h-8"
                        >
                            {batch.trekStatus === "active"
                                ? "Deactivate"
                                : "Activate"}
                        </Button>
                        <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => onDelete(batch)}
                            className="flex-1 h-8"
                        >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Delete
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

// Trek Table Component
const TrekTable = ({
    batchListings,
    loading,
    onEdit,
    onView,
    onDelete,
    onToggleStatus,
}) => {
    if (loading) {
        return (
            <Card>
                <CardContent className="flex justify-center items-center h-64">
                    <div className="text-center space-y-2">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                        <div className="text-lg text-muted-foreground">
                            Loading batches...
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
                                Trek & Batch Info
                            </TableHead>
                            <TableHead className="font-semibold">
                                Schedule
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
                        {batchListings.map((batch) => {
                            const totalCapacity = batch.capacity || 0;
                            const totalBooked = batch.booked_slots || 0;
                            const availableSlots = totalCapacity - totalBooked;

                            return (
                                <TableRow
                                    key={batch.id}
                                    className="hover:bg-muted/50 transition-colors"
                                >
                                    <TableCell className="max-w-[300px]">
                                        <div className="space-y-2">
                                            <div>
                                                <div className="font-medium text-sm leading-tight">
                                                    {batch.trekTitle}
                                                </div>
                                                <div className="text-xs text-muted-foreground mt-1">
                                                    {batch.duration} •{" "}
                                                    {batch.difficulty}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-muted-foreground">
                                                    Batch ID:{" "}
                                                    {batch.hasNoBatches
                                                        ? "N/A"
                                                        : batch.id}
                                                </span>
                                                {batch.tbr_id && (
                                                    <Badge
                                                        variant="outline"
                                                        className="text-xs px-1.5 py-0.5 font-mono"
                                                    >
                                                        {batch.tbr_id}
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="whitespace-nowrap">
                                        {batch.start_date ? (
                                            <div className="text-sm">
                                                <div className="font-medium">
                                                    {new Date(
                                                        batch.start_date
                                                    ).toLocaleDateString()}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    to{" "}
                                                    {new Date(
                                                        batch.end_date
                                                    ).toLocaleDateString()}
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-muted-foreground text-sm">
                                                Not scheduled
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell className="max-w-[200px]">
                                        <div className="space-y-1">
                                            <div className="text-sm font-medium">
                                                {batch.destinationData?.name ||
                                                    "Not specified"}
                                            </div>
                                            {batch.cityDetails &&
                                                batch.cityDetails.length >
                                                    0 && (
                                                    <div className="text-xs text-muted-foreground">
                                                        {batch.cityDetails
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
                                                ₹{batch.base_price}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {availableSlots}/{totalCapacity}{" "}
                                                available
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={
                                                batch.trekStatus === "active"
                                                    ? "default"
                                                    : batch.trekStatus ===
                                                      "draft"
                                                    ? "secondary"
                                                    : "outline"
                                            }
                                            className="whitespace-nowrap"
                                        >
                                            {batch.trekStatus}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => onView(batch)}
                                                className="h-8 w-8 p-0"
                                                title="View Details"
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => onEdit(batch)}
                                                className="h-8 w-8 p-0"
                                                title="Edit Trek"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant={
                                                    batch.trekStatus ===
                                                    "active"
                                                        ? "secondary"
                                                        : "default"
                                                }
                                                onClick={() =>
                                                    onToggleStatus(batch)
                                                }
                                                className="h-8 px-2 text-xs"
                                                title={
                                                    batch.trekStatus ===
                                                    "active"
                                                        ? "Deactivate"
                                                        : "Activate"
                                                }
                                            >
                                                {batch.trekStatus === "active"
                                                    ? "Deactivate"
                                                    : "Activate"}
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="destructive"
                                                onClick={() => onDelete(batch)}
                                                className="h-8 w-8 p-0"
                                                title="Delete Trek"
                                            >
                                                <Trash2 className="h-4 w-4" />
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
