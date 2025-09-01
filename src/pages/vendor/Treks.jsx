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
    MoreHorizontal,
    RefreshCw,
    RotateCcw,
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
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { DatePicker } from "@/components/ui/date-picker";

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

// Helper function to get city names from city IDs or values
const getCityNames = (cityIds) => {
    if (!cityIds || !Array.isArray(cityIds)) return "No cities";

    // If cityIds are already city names, return them
    if (
        cityIds.every(
            (city) => typeof city === "string" && !city.match(/^City \d+$/)
        )
    ) {
        return cityIds.join(", ");
    }

    // If cityIds look like "City 22", show a better message
    if (
        cityIds.every(
            (city) => typeof city === "string" && city.match(/^City \d+$/)
        )
    ) {
        return `${cityIds.length} city${
            cityIds.length > 1 ? "ies" : "y"
        } configured`;
    }

    // If cityIds are numbers (IDs), show a generic message
    if (cityIds.every((city) => typeof city === "number" || !isNaN(city))) {
        return `${cityIds.length} city${
            cityIds.length > 1 ? "ies" : "y"
        } configured`;
    }

    return cityIds.join(", ");
};

// Process batches to get actual city names from trek data
const processBatchesWithCityNames = async (batches) => {
    if (!batches || !Array.isArray(batches)) return [];

    try {
        // Get unique trek IDs from batches
        const uniqueTrekIds = [
            ...new Set(batches.map((batch) => batch.trekId)),
        ];
        console.log("🔍 Fetching city names for trek IDs:", uniqueTrekIds);

        // Fetch trek details for each unique trek ID
        const trekDetails = {};
        for (const trekId of uniqueTrekIds) {
            try {
                const trekResponse = await apiVendor.getTrekById(trekId);
                if (trekResponse.success && trekResponse.data) {
                    trekDetails[trekId] = trekResponse.data;
                    console.log(
                        `🔍 Trek ${trekId} city details:`,
                        trekResponse.data.cityDetails
                    );
                }
            } catch (error) {
                console.warn(`Failed to fetch trek ${trekId}:`, error);
            }
        }

        // Process each batch with city names
        return batches.map((batch) => {
            const trekData = trekDetails[batch.trekId];
            let cityNames = batch.sourceCities;

            // If we have trek data with city details, use actual city names
            if (
                trekData &&
                trekData.cityDetails &&
                Array.isArray(trekData.cityDetails)
            ) {
                cityNames = trekData.cityDetails.map(
                    (city) => city.cityName || city.name || city
                );
                console.log(
                    `🔍 Batch ${batch.id}: Using actual city names:`,
                    cityNames
                );
            } else {
                console.log(
                    `🔍 Batch ${batch.id}: No trek data or city details, using fallback`
                );
            }

            return {
                ...batch,
                sourceCities: cityNames,
                originalSourceCities: batch.sourceCities, // Keep original for debugging
            };
        });
    } catch (error) {
        console.error("Error processing batches with city names:", error);
        return batches; // Return original batches if processing fails
    }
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
    const [mainTab, setMainTab] = useState("booking-records"); // booking-records, listings

    // Trek Booking Records filter states
    const [bookingTimePeriod, setBookingTimePeriod] = useState("present");
    const [bookingFromDate, setBookingFromDate] = useState(null);
    const [bookingToDate, setBookingToDate] = useState(null);
    const [bookingDestinationGroup, setBookingDestinationGroup] =
        useState("all");
    const [bookingSearchTerm, setBookingSearchTerm] = useState("");
    const [bookingSlotStatus, setBookingSlotStatus] = useState("all");

    // Dynamic data states for Trek Booking Records
    const [bookingRecords, setBookingRecords] = useState([]);
    const [bookingRecordsLoading, setBookingRecordsLoading] = useState(false);
    const [bookingDestinations, setBookingDestinations] = useState([]);
    const [bookingPagination, setBookingPagination] = useState({
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
    });
    const [hasMoreRecords, setHasMoreRecords] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    // Limited edit popup state
    const [isLimitedEditOpen, setIsLimitedEditOpen] = useState(false);
    const [selectedTrekForEdit, setSelectedTrekForEdit] = useState(null);

    // Set default dates for past period (January 1 to yesterday)
    const setDefaultPastDates = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);

        const januaryFirst = new Date(today.getFullYear(), 0, 1);

        const fromDateString = januaryFirst.toISOString().split("T")[0];
        const toDateString = yesterday.toISOString().split("T")[0];

        setBookingFromDate(fromDateString);
        setBookingToDate(toDateString);
    };

    // Set default dates for present period (current date to next 7 days)
    const setDefaultPresentDates = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const nextWeek = new Date(today);
        nextWeek.setDate(today.getDate() + 7);

        const todayString = today.toISOString().split("T")[0];
        const nextWeekString = nextWeek.toISOString().split("T")[0];

        setBookingFromDate(todayString);
        setBookingToDate(nextWeekString);
    };

    // Set default dates for future period (8 days from today to December 31)
    const setDefaultFutureDates = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const eightDaysFromToday = new Date(today);
        eightDaysFromToday.setDate(today.getDate() + 8);

        const decemberThirtyFirst = new Date(today.getFullYear(), 11, 31);

        const fromDateString = eightDaysFromToday.toISOString().split("T")[0];
        const toDateString = decemberThirtyFirst.toISOString().split("T")[0];

        setBookingFromDate(fromDateString);
        setBookingToDate(toDateString);
    };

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

    // Load booking records from API
    const loadBookingRecords = async (page = 1, append = false) => {
        console.log(
            "🔍 loadBookingRecords called with page:",
            page,
            "append:",
            append
        );
        console.log("🔍 Current filter state:", {
            timePeriod: bookingTimePeriod,
            fromDate: bookingFromDate,
            toDate: bookingToDate,
            destinationGroup: bookingDestinationGroup,
            searchTerm: bookingSearchTerm,
            slotStatus: bookingSlotStatus,
        });

        try {
            if (append) {
                setIsLoadingMore(true);
            } else {
                setBookingRecordsLoading(true);
            }

            const params = {
                timePeriod: bookingTimePeriod,
                fromDate: bookingFromDate,
                toDate: bookingToDate,
                destinationGroup: bookingDestinationGroup,
                searchTerm: bookingSearchTerm,
                slotStatus: bookingSlotStatus,
                page: page,
                limit: 20,
            };

            console.log("🔍 Making API call with params:", params);
            const response = await apiVendor.getVendorBatches(params);
            console.log("🔍 API response received:", response);

            if (response.success && response.data) {
                // Process batches to get city names from trek data instead of placeholder "City 22"
                const processedBatches = await processBatchesWithCityNames(
                    response.data.batches
                );

                if (append) {
                    // Append new records to existing ones
                    setBookingRecords((prev) => [...prev, ...processedBatches]);
                } else {
                    // Replace all records (new search/filter)
                    setBookingRecords(processedBatches);
                }

                setBookingPagination(response.data.pagination);
                setBookingDestinations(response.data.filters.destinations);

                // Check if there are more records to load
                const totalLoaded = append
                    ? bookingRecords.length + processedBatches.length
                    : processedBatches.length;
                setHasMoreRecords(totalLoaded < response.data.pagination.total);

                console.log(
                    "🔍 Successfully set booking records:",
                    processedBatches.length,
                    "Total loaded:",
                    totalLoaded,
                    "Has more:",
                    totalLoaded < response.data.pagination.total
                );
            } else {
                console.error(
                    "Failed to load booking records:",
                    response.message
                );
                toast.error("Failed to load booking records");
            }
        } catch (error) {
            console.error("❌ Error loading booking records:", error);
            toast.error("Error loading booking records");
        } finally {
            if (append) {
                setIsLoadingMore(false);
            } else {
                setBookingRecordsLoading(false);
            }
        }
    };

    // Load more records (View More functionality)
    const loadMoreRecords = async () => {
        const nextPage = Math.ceil(bookingRecords.length / 20) + 1;
        await loadBookingRecords(nextPage, true);
    };

    // Handle filter changes and reset pagination
    const handleFilterChange = (filterType, value) => {
        // Reset pagination when filters change
        setBookingPagination((prev) => ({ ...prev, page: 1 }));
        // Reset view more state when filters change
        setHasMoreRecords(true);

        switch (filterType) {
            case "timePeriod":
                setBookingTimePeriod(value);
                // Clear visible date fields when switching time periods
                // No default dates are set - backend will handle tab-based filtering
                setBookingFromDate(null);
                setBookingToDate(null);
                break;
            case "fromDate":
                setBookingFromDate(value);
                break;
            case "toDate":
                setBookingToDate(value);
                break;
            case "destinationGroup":
                setBookingDestinationGroup(value);
                break;
            case "searchTerm":
                setBookingSearchTerm(value);
                break;
            case "slotStatus":
                setBookingSlotStatus(value);
                break;
            default:
                break;
        }
    };

    useEffect(() => {
        loadTreks();
    }, []);

    // Component mount - no default dates set
    useEffect(() => {
        // No default dates are set on mount
        // Backend will handle tab-based filtering automatically
    }, []);

    // Load booking records when main tab changes or filters change
    useEffect(() => {
        console.log(
            "🔍 useEffect triggered - mainTab:",
            mainTab,
            "timePeriod:",
            bookingTimePeriod
        );
        if (mainTab === "booking-records") {
            console.log("🔍 Loading booking records due to mainTab change");
            // No default dates are set - backend handles tab-based filtering automatically
            // Reset view more state when filters change
            setHasMoreRecords(true);
            loadBookingRecords(1);
        }
    }, [
        mainTab,
        bookingTimePeriod,
        bookingFromDate,
        bookingToDate,
        bookingDestinationGroup,
        bookingSlotStatus,
        bookingSearchTerm,
    ]);

    // Load booking records when search term changes (with debounce)
    useEffect(() => {
        if (mainTab === "booking-records") {
            const timer = setTimeout(() => {
                // Reset view more state when search changes
                setHasMoreRecords(true);
                loadBookingRecords(1);
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [bookingSearchTerm]);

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

    // View TBR details - reuse the same logic as trek details
    const viewTBRDetails = async (record) => {
        try {
            // Create a trek structure from the booking record data
            const trekFromRecord = {
                id: record.trekId || record.id,
                title: record.serviceName,
                destination: record.destination,
                duration: record.duration,
                base_price: record.price || 0,
                status: record.status?.toLowerCase() || 'active',
                tbr_id: record.tbrId,
                departure: record.departure,
                arrival: record.arrival,
                sourceCity: record.sourceCities,
                bookedSlots: record.bookedSlots,
                totalSlots: record.totalSlots,
                // Set empty arrays for required fields
                inclusions: [],
                exclusions: [],
                images: [],
                // Add additional TBR-specific data
                destinationData: { name: record.destination },
                cityDetails: record.sourceCities ? [{ cityName: record.sourceCities }] : []
            };
            
            setSelectedTrek(trekFromRecord);
            setIsViewDialogOpen(true);
        } catch (error) {
            console.error("Error viewing TBR details:", error);
            toast.error("Failed to load trek details");
        }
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
            return coverImage.url;
        }

        // Fallback to first image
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

            {/* Main Tabs */}
            <Tabs value={mainTab} onValueChange={setMainTab} className="w-full">
                <TabsList className="grid w-full sm:w-auto grid-cols-2 h-12">
                    <TabsTrigger
                        value="booking-records"
                        className="flex items-center gap-2 text-base font-medium"
                    >
                        <Users className="h-5 w-5" />
                        Trek Booking Records
                    </TabsTrigger>
                    <TabsTrigger
                        value="listings"
                        className="flex items-center gap-2 text-base font-medium"
                    >
                        <List className="h-5 w-5" />
                        Trek Listings
                    </TabsTrigger>
                </TabsList>

                {/* Trek Booking Records Tab Content */}
                <TabsContent value="booking-records" className="space-y-6">
                    {/* Time Period Selection Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <Calendar className="h-5 w-5" />
                                Time Period Selection
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Time Period Tabs */}
                            <div className="space-y-3">
                                <Label className="text-sm font-medium">
                                    Time Period:
                                </Label>
                                <div className="flex space-x-1">
                                    {["past", "present", "future"].map(
                                        (period) => {
                                            // Only disable tabs when custom dates are selected AND search has been performed
                                            const hasCustomDates =
                                                bookingFromDate &&
                                                bookingToDate;
                                            const isDisabled =
                                                hasCustomDates &&
                                                bookingTimePeriod !== period;

                                            return (
                                                <Button
                                                    key={period}
                                                    variant={
                                                        bookingTimePeriod ===
                                                        period
                                                            ? "default"
                                                            : "outline"
                                                    }
                                                    size="sm"
                                                    onClick={() =>
                                                        handleFilterChange(
                                                            "timePeriod",
                                                            period
                                                        )
                                                    }
                                                    disabled={isDisabled}
                                                    className={`flex-1 ${
                                                        isDisabled
                                                            ? "opacity-50 cursor-not-allowed"
                                                            : ""
                                                    }`}
                                                    title={
                                                        isDisabled
                                                            ? "Custom date range is active. Clear dates to use time period tabs."
                                                            : ""
                                                    }
                                                >
                                                    {period
                                                        .charAt(0)
                                                        .toUpperCase() +
                                                        period.slice(1)}
                                                </Button>
                                            );
                                        }
                                    )}
                                </div>
                            </div>

                            {/* Custom Date Range Indicator */}
                            {bookingFromDate && bookingToDate && (
                                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-blue-800">
                                            <Calendar className="h-4 w-4" />
                                            <span className="text-sm font-medium">
                                                Custom Date Range Active
                                            </span>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                setBookingFromDate(null);
                                                setBookingToDate(null);
                                                // Reset to present tab - no default dates set
                                                setBookingTimePeriod("present");
                                            }}
                                            className="h-7 text-xs text-blue-700 border-blue-300 hover:bg-blue-100"
                                        >
                                            Clear & Use Present Tab
                                        </Button>
                                    </div>
                                    <p className="text-xs text-blue-700 mt-1">
                                        Time period tabs are disabled. Records
                                        will be filtered by your custom date
                                        selection.
                                    </p>
                                    <div className="text-xs text-blue-600 mt-2">
                                        {formatDateDDMMYYYY(bookingFromDate)} -{" "}
                                        {formatDateDDMMYYYY(bookingToDate)}
                                    </div>
                                </div>
                            )}

                            {/* Date Range Selection */}
                            <div className="flex flex-col md:flex-row gap-6 items-start">
                                <div className="space-y-3 flex-1 max-w-xs">
                                    <Label className="text-sm font-medium">
                                        From Date
                                    </Label>
                                    <DatePicker
                                        date={
                                            bookingFromDate
                                                ? new Date(
                                                      bookingFromDate +
                                                          "T00:00:00"
                                                  )
                                                : null
                                        }
                                        setDate={(date) => {
                                            if (date) {
                                                // Format date as YYYY-MM-DD in local timezone
                                                const year = date.getFullYear();
                                                const month = String(
                                                    date.getMonth() + 1
                                                ).padStart(2, "0");
                                                const day = String(
                                                    date.getDate()
                                                ).padStart(2, "0");
                                                const dateString = `${year}-${month}-${day}`;
                                                handleFilterChange(
                                                    "fromDate",
                                                    dateString
                                                );
                                            } else {
                                                handleFilterChange(
                                                    "fromDate",
                                                    null
                                                );
                                            }
                                        }}
                                        className="w-full"
                                        disabled={(date) => {
                                            // Date picker is always enabled for custom date selection
                                            // Only apply range validation when both dates are selected
                                            if (bookingToDate) {
                                                const toDate = new Date(
                                                    bookingToDate
                                                );
                                                return date > toDate;
                                            }
                                            return false;
                                        }}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Filter: Based on departure dates
                                        {bookingFromDate && bookingToDate && (
                                            <span className="block text-blue-600 font-medium">
                                                Custom date range active - no
                                                restrictions
                                            </span>
                                        )}
                                    </p>
                                </div>
                                <div className="space-y-3 flex-1 max-w-xs">
                                    <Label className="text-sm font-medium">
                                        To Date
                                    </Label>
                                    <DatePicker
                                        date={
                                            bookingToDate
                                                ? new Date(
                                                      bookingToDate +
                                                          "T00:00:00"
                                                  )
                                                : null
                                        }
                                        setDate={(date) => {
                                            if (date) {
                                                // Format date as YYYY-MM-DD in local timezone
                                                const year = date.getFullYear();
                                                const month = String(
                                                    date.getMonth() + 1
                                                ).padStart(2, "0");
                                                const day = String(
                                                    date.getDate()
                                                ).padStart(2, "0");
                                                const dateString = `${year}-${month}-${day}`;
                                                handleFilterChange(
                                                    "toDate",
                                                    dateString
                                                );
                                            } else {
                                                handleFilterChange(
                                                    "toDate",
                                                    null
                                                );
                                            }
                                        }}
                                        className="w-full"
                                        disabled={(date) => {
                                            // Date picker is always enabled for custom date selection
                                            // Only apply range validation when both dates are selected
                                            if (bookingFromDate) {
                                                const fromDate = new Date(
                                                    bookingFromDate
                                                );
                                                return date < fromDate;
                                            }
                                            return false;
                                        }}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Filter: Based on departure dates
                                        {bookingFromDate && bookingToDate && (
                                            <span className="block text-blue-600 font-medium">
                                                Custom date range active - no
                                                restrictions
                                            </span>
                                        )}
                                    </p>
                                </div>
                            </div>

                            {/* Search and Reset Buttons */}
                            <div className="flex items-center justify-between gap-4 pt-4 border-t">
                                <div className="flex items-center gap-3">
                                    <Button
                                        onClick={() => {
                                            // Reset pagination and load records
                                            setBookingPagination((prev) => ({
                                                ...prev,
                                                page: 1,
                                            }));
                                            setHasMoreRecords(true);
                                            loadBookingRecords(1);
                                        }}
                                        className="px-6"
                                    >
                                        <Search className="h-4 w-4 mr-2" />
                                        Search Records
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            // Reset all selections to defaults
                                            setBookingTimePeriod("present");
                                            // Clear all custom dates - no default dates set
                                            setBookingFromDate(null);
                                            setBookingToDate(null);
                                            setBookingDestinationGroup("all");
                                            setBookingSearchTerm("");
                                            setBookingSlotStatus("all");
                                            setBookingPagination((prev) => ({
                                                ...prev,
                                                page: 1,
                                            }));
                                            setHasMoreRecords(true);
                                            // Load records with default settings
                                            loadBookingRecords(1);
                                        }}
                                        className="px-6"
                                    >
                                        <RotateCcw className="h-4 w-4 mr-2" />
                                        Reset All
                                    </Button>
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    {bookingFromDate && bookingToDate ? (
                                        <span className="text-blue-600">
                                            Custom date range selected - tabs
                                            disabled
                                        </span>
                                    ) : (
                                        <span>
                                            Using {bookingTimePeriod} tab
                                            defaults - all tabs active
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Current Selection Summary */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-muted/50 rounded-lg">
                                <div className="space-y-1">
                                    <div className="text-sm font-medium">
                                        Showing:{" "}
                                        {bookingFromDate && bookingToDate
                                            ? `${formatDateDDMMYYYY(
                                                  bookingFromDate
                                              )} - ${formatDateDDMMYYYY(
                                                  bookingToDate
                                              )}`
                                            : `${
                                                  bookingTimePeriod
                                                      .charAt(0)
                                                      .toUpperCase() +
                                                  bookingTimePeriod.slice(1)
                                              } tab defaults`}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        Filter: Based on departure dates
                                        {bookingFromDate && bookingToDate ? (
                                            <span className="block text-blue-600 font-medium mt-1">
                                                Custom range:{" "}
                                                {formatDateDDMMYYYY(
                                                    bookingFromDate
                                                )}{" "}
                                                to{" "}
                                                {formatDateDDMMYYYY(
                                                    bookingToDate
                                                )}
                                            </span>
                                        ) : (
                                            <>
                                                {bookingTimePeriod ===
                                                    "present" && (
                                                    <span className="block text-blue-600 font-medium mt-1">
                                                        Tab range: Today to +7
                                                        days
                                                    </span>
                                                )}
                                                {bookingTimePeriod ===
                                                    "past" && (
                                                    <span className="block text-orange-600 font-medium mt-1">
                                                        Tab range: Jan 1 to
                                                        yesterday
                                                    </span>
                                                )}
                                                {bookingTimePeriod ===
                                                    "future" && (
                                                    <span className="block text-green-600 font-medium mt-1">
                                                        Tab range: +8 days to
                                                        Dec 31
                                                    </span>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 text-sm">
                                    <div className="text-green-600 font-medium">
                                        Total Records: {bookingRecords.length}
                                    </div>
                                    <div className="text-blue-600 font-medium">
                                        Days:{" "}
                                        {bookingFromDate && bookingToDate
                                            ? Math.ceil(
                                                  (new Date(bookingToDate) -
                                                      new Date(
                                                          bookingFromDate
                                                      )) /
                                                      (1000 * 60 * 60 * 24)
                                              ) + 1
                                            : 0}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Filters Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <Filter className="h-5 w-5" />
                                Filters
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium">
                                        Group by Destination
                                    </Label>
                                    <Select
                                        value={bookingDestinationGroup}
                                        onValueChange={(value) =>
                                            handleFilterChange(
                                                "destinationGroup",
                                                value
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="All Destinations" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                All Destinations
                                            </SelectItem>
                                            {bookingDestinations.map(
                                                (destination) => (
                                                    <SelectItem
                                                        key={destination.id}
                                                        value={destination.name}
                                                    >
                                                        {destination.name}
                                                    </SelectItem>
                                                )
                                            )}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-sm font-medium">
                                        Search TBR ID
                                    </Label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Search TBR ID or service name..."
                                            value={bookingSearchTerm}
                                            onChange={(e) =>
                                                handleFilterChange(
                                                    "searchTerm",
                                                    e.target.value
                                                )
                                            }
                                            className="pl-10 h-10 pr-10"
                                        />
                                        {bookingSearchTerm && (
                                            <button
                                                onClick={() =>
                                                    handleFilterChange(
                                                        "searchTerm",
                                                        ""
                                                    )
                                                }
                                                className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground hover:text-foreground"
                                                type="button"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-sm font-medium">
                                        Slot Status
                                    </Label>
                                    <Select
                                        value={bookingSlotStatus}
                                        onValueChange={(value) =>
                                            handleFilterChange(
                                                "slotStatus",
                                                value
                                            )
                                        }
                                    >
                                        <SelectTrigger className="h-10">
                                            <SelectValue placeholder="Select status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                All Status
                                            </SelectItem>
                                            <SelectItem value="available">
                                                Available
                                            </SelectItem>
                                            <SelectItem value="almost_full">
                                                Almost Full
                                            </SelectItem>
                                            <SelectItem value="full">
                                                Full
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Trek Booking Records Table */}
                    <Card>
                        <CardHeader>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <CardTitle className="flex items-center gap-2 text-lg">
                                        <Users className="h-5 w-5" />
                                        Trek Booking Records (TBR)
                                    </CardTitle>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        {bookingRecords.length} of{" "}
                                        {bookingPagination.total} records
                                    </p>
                                </div>
                                <Badge variant="outline" className="h-8 px-3">
                                    {bookingTimePeriod.charAt(0).toUpperCase() +
                                        bookingTimePeriod.slice(1)}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {/* Results Table */}
                            <div className="rounded-md border">
                                {bookingRecordsLoading ? (
                                    <div className="p-8 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                                            <span className="text-sm text-muted-foreground">
                                                Loading booking records...
                                            </span>
                                        </div>
                                    </div>
                                ) : bookingRecords.length === 0 ? (
                                    <div className="p-8 text-center">
                                        <div className="text-muted-foreground">
                                            No booking records found for the
                                            selected filters.
                                        </div>
                                    </div>
                                ) : (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-[180px]">
                                                    TBR ID
                                                </TableHead>
                                                <TableHead className="min-w-[200px]">
                                                    Service Name
                                                </TableHead>
                                                <TableHead className="min-w-[150px]">
                                                    Source City
                                                </TableHead>
                                                <TableHead className="w-[120px]">
                                                    Destination
                                                </TableHead>
                                                <TableHead className="w-[120px]">
                                                    Departure
                                                </TableHead>
                                                <TableHead className="w-[120px]">
                                                    Arrival
                                                </TableHead>
                                                <TableHead className="w-[100px]">
                                                    Slots
                                                </TableHead>
                                                <TableHead className="w-[100px]">
                                                    Duration
                                                </TableHead>
                                                <TableHead className="w-[100px]">
                                                    Status
                                                </TableHead>
                                                <TableHead className="w-[80px]">
                                                    Actions
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {bookingRecords.map((record) => (
                                                <TableRow key={record.id}>
                                                    <TableCell className="font-mono text-sm">
                                                        <Badge
                                                            variant="outline"
                                                            className="font-mono text-xs"
                                                        >
                                                            {record.tbrId}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="max-w-[200px]">
                                                            <div className="text-sm font-medium truncate">
                                                                {
                                                                    record.serviceName
                                                                }
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="max-w-[150px]">
                                                            <div className="text-sm truncate">
                                                                {getCityNames(
                                                                    record.sourceCities
                                                                )}
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <MapPin className="h-3 w-3 text-muted-foreground" />
                                                            <span className="text-sm">
                                                                {
                                                                    record.destination
                                                                }
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm">
                                                            {new Date(
                                                                record.departure
                                                            ).toLocaleDateString(
                                                                "en-US",
                                                                {
                                                                    month: "short",
                                                                    day: "numeric",
                                                                    year: "numeric",
                                                                }
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm">
                                                            {new Date(
                                                                record.arrival
                                                            ).toLocaleDateString(
                                                                "en-US",
                                                                {
                                                                    month: "short",
                                                                    day: "numeric",
                                                                    year: "numeric",
                                                                }
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm">
                                                            <div className="font-medium">
                                                                {
                                                                    record.bookedSlots
                                                                }
                                                                /
                                                                {
                                                                    record.totalSlots
                                                                }
                                                            </div>
                                                            <div className="text-muted-foreground text-xs">
                                                                (
                                                                {record.totalSlots -
                                                                    record.bookedSlots}{" "}
                                                                avail)
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            variant="outline"
                                                            className="text-xs"
                                                        >
                                                            {record.duration}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            variant={
                                                                record.status ===
                                                                "Active"
                                                                    ? "default"
                                                                    : "destructive"
                                                            }
                                                            className="text-xs"
                                                        >
                                                            {record.status}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className="h-8 w-8 p-0"
                                                                >
                                                                    <MoreHorizontal className="h-4 w-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <DropdownMenuItem 
                                                                    onClick={() => viewTBRDetails(record)}
                                                                    className="flex items-center gap-2"
                                                                >
                                                                    <Eye className="h-4 w-4" />
                                                                    View Details
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem 
                                                                    disabled
                                                                    className="flex items-center gap-2 opacity-50"
                                                                >
                                                                    <Edit className="h-4 w-4" />
                                                                    Edit Record
                                                                    <span className="text-xs text-muted-foreground ml-auto">Soon</span>
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem 
                                                                    disabled
                                                                    className="flex items-center gap-2 opacity-50"
                                                                >
                                                                    <Users className="h-4 w-4" />
                                                                    Booking Details
                                                                    <span className="text-xs text-muted-foreground ml-auto">Soon</span>
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                )}

                                {/* View More Button - positioned after the table */}
                                {!bookingRecordsLoading && hasMoreRecords && (
                                    <div className="flex justify-center p-4 border-t bg-muted/30">
                                        <Button
                                            variant="outline"
                                            size="lg"
                                            onClick={loadMoreRecords}
                                            disabled={isLoadingMore}
                                            className="px-8"
                                        >
                                            {isLoadingMore ? (
                                                <>
                                                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent mr-2"></div>
                                                    Loading More Records...
                                                </>
                                            ) : (
                                                <>
                                                    View More Records (
                                                    {bookingRecords.length} of{" "}
                                                    {bookingPagination.total})
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Trek Listings Tab Content */}
                <TabsContent value="listings" className="space-y-6">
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
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div>
                                    <CardTitle className="text-lg">
                                        Trek Listings
                                    </CardTitle>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        {bookingRecords.length} of{" "}
                                        {bookingPagination.total} records
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                {/* Clear Filters Button */}
                                {(bookingTimePeriod !== "present" ||
                                    bookingFromDate ||
                                    bookingToDate ||
                                    bookingDestinationGroup !== "all" ||
                                    bookingSearchTerm ||
                                    bookingSlotStatus !== "all") && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            // Reset view more state
                                            setHasMoreRecords(true);
                                            handleFilterChange(
                                                "timePeriod",
                                                "present"
                                            );
                                            handleFilterChange(
                                                "destinationGroup",
                                                "all"
                                            );
                                            handleFilterChange(
                                                "searchTerm",
                                                ""
                                            );
                                            handleFilterChange(
                                                "slotStatus",
                                                "all"
                                            );
                                        }}
                                        className="h-8"
                                    >
                                        Clear Filters
                                    </Button>
                                )}

                                {/* Refresh Button */}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => loadBookingRecords(1)}
                                    disabled={bookingRecordsLoading}
                                    className="h-8"
                                >
                                    <RefreshCw
                                        className={`h-4 w-4 ${
                                            bookingRecordsLoading
                                                ? "animate-spin"
                                                : ""
                                        }`}
                                    />
                                </Button>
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
                </TabsContent>
            </Tabs>

            {/* Limited Edit Dialog */}
            <LimitedTrekEdit
                trek={selectedTrekForEdit}
                isOpen={isLimitedEditOpen}
                onClose={() => {
                    setIsLimitedEditOpen(false);
                    setSelectedTrekForEdit(null);
                }}
                onSuccess={() => {
                    setIsLimitedEditOpen(false);
                    setSelectedTrekForEdit(null);
                    loadTreks();
                }}
            />

            {/* View Trek Dialog */}
            <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Eye className="h-5 w-5" />
                            Trek Details
                        </DialogTitle>
                    </DialogHeader>
                    {selectedTrek && (
                        <div className="space-y-6">
                            {/* Trek Header */}
                            <div className="flex flex-col sm:flex-row gap-4">
                                <div className="flex-1">
                                    <h2 className="text-2xl font-bold mb-2">
                                        {selectedTrek.title}
                                    </h2>
                                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-1">
                                            <MapPin className="h-4 w-4" />
                                            {selectedTrek.destinationData
                                                ?.name || "Unknown Destination"}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Calendar className="h-4 w-4" />
                                            {selectedTrek.duration} days
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <DollarSign className="h-4 w-4" />₹
                                            {selectedTrek.base_price}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge
                                        variant={
                                            selectedTrek.status === "active"
                                                ? "default"
                                                : "secondary"
                                        }
                                    >
                                        {selectedTrek.status === "active"
                                            ? "Active"
                                            : "Inactive"}
                                    </Badge>
                                </div>
                            </div>

                            {/* Trek Image */}
                            {selectedTrek.images &&
                                selectedTrek.images.length > 0 && (
                                    <div className="relative h-64 rounded-lg overflow-hidden">
                                        <img
                                            src={getTrekImageUrl(
                                                getBestTrekImage(
                                                    selectedTrek.images
                                                )
                                            )}
                                            alt={selectedTrek.title}
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                e.target.src =
                                                    "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?q=80&w=500&auto=format&fit=crop";
                                            }}
                                        />
                                    </div>
                                )}

                            {/* Trek Description */}
                            {selectedTrek.description && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-2">
                                        Description
                                    </h3>
                                    <p className="text-muted-foreground leading-relaxed">
                                        {selectedTrek.description}
                                    </p>
                                </div>
                            )}

                            {/* Source Cities */}
                            {selectedTrek.cityDetails &&
                                selectedTrek.cityDetails.length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-semibold mb-2">
                                            Source Cities
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedTrek.cityDetails.map(
                                                (city, index) => (
                                                    <Badge
                                                        key={index}
                                                        variant="outline"
                                                    >
                                                        {city.cityName ||
                                                            city.name ||
                                                            city}
                                                    </Badge>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}

                            {/* Inclusions */}
                            {selectedTrek.inclusions &&
                                selectedTrek.inclusions.length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-semibold mb-2">
                                            Inclusions
                                        </h3>
                                        <ul className="space-y-1">
                                            {selectedTrek.inclusions.map(
                                                (inclusion, index) => (
                                                    <li
                                                        key={index}
                                                        className="flex items-center gap-2"
                                                    >
                                                        <Check className="h-4 w-4 text-green-600" />
                                                        <span className="text-muted-foreground">
                                                            {inclusion.description ||
                                                                inclusion}
                                                        </span>
                                                    </li>
                                                )
                                            )}
                                        </ul>
                                    </div>
                                )}

                            {/* Exclusions */}
                            {selectedTrek.exclusions &&
                                selectedTrek.exclusions.length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-semibold mb-2">
                                            Exclusions
                                        </h3>
                                        <ul className="space-y-1">
                                            {selectedTrek.exclusions.map(
                                                (exclusion, index) => (
                                                    <li
                                                        key={index}
                                                        className="flex items-center gap-2"
                                                    >
                                                        <X className="h-4 w-4 text-red-600" />
                                                        <span className="text-muted-foreground">
                                                            {exclusion.description ||
                                                                exclusion}
                                                        </span>
                                                    </li>
                                                )
                                            )}
                                        </ul>
                                    </div>
                                )}

                            {/* Batches Summary */}
                            {selectedTrek.batches &&
                                selectedTrek.batches.length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-semibold mb-2">
                                            All Batches (
                                            {selectedTrek.batches.length})
                                        </h3>
                                        <div className="max-h-96 overflow-y-auto">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {selectedTrek.batches.map(
                                                    (batch, index) => (
                                                        <div
                                                            key={
                                                                batch.id ||
                                                                index
                                                            }
                                                            className="p-3 border rounded-lg space-y-2"
                                                        >
                                                            <div className="flex items-center justify-between">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="font-medium">
                                                                        Batch{" "}
                                                                        {index +
                                                                            1}
                                                                    </span>
                                                                    {batch.tbr_id && (
                                                                        <Badge
                                                                            variant="outline"
                                                                            className="text-xs font-mono bg-purple-100 text-purple-700"
                                                                        >
                                                                            {
                                                                                batch.tbr_id
                                                                            }
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                                <Badge
                                                                    variant={
                                                                        batch.booked_slots >=
                                                                        batch.capacity
                                                                            ? "destructive"
                                                                            : batch.booked_slots >
                                                                              0
                                                                            ? "default"
                                                                            : "secondary"
                                                                    }
                                                                >
                                                                    {batch.booked_slots ||
                                                                        0}
                                                                    /
                                                                    {batch.capacity ||
                                                                        0}
                                                                </Badge>
                                                            </div>
                                                            <div className="text-sm text-muted-foreground space-y-1">
                                                                <div className="flex items-center gap-1">
                                                                    <Calendar className="h-3 w-3 text-green-600" />
                                                                    <span className="text-xs text-muted-foreground">
                                                                        Start:
                                                                    </span>
                                                                    <span className="font-medium">
                                                                        {formatDateDDMMYYYY(
                                                                            batch.start_date
                                                                        )}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center gap-1">
                                                                    <Calendar className="h-3 w-3 text-red-600" />
                                                                    <span className="text-xs text-muted-foreground">
                                                                        End:
                                                                    </span>
                                                                    <span className="font-medium">
                                                                        {formatDateDDMMYYYY(
                                                                            batch.end_date
                                                                        )}
                                                                    </span>
                                                                </div>
                                                                {batch.status && (
                                                                    <div className="flex items-center gap-1">
                                                                        <div
                                                                            className={`h-2 w-2 rounded-full ${
                                                                                batch.status ===
                                                                                "active"
                                                                                    ? "bg-green-500"
                                                                                    : "bg-gray-400"
                                                                            }`}
                                                                        />
                                                                        <span className="text-xs capitalize">
                                                                            {
                                                                                batch.status
                                                                            }
                                                                        </span>
                                                                    </div>
                                                                )}
                                                                <div className="text-xs text-blue-600 font-medium">
                                                                    {(batch.capacity ||
                                                                        0) -
                                                                        (batch.booked_slots ||
                                                                            0)}{" "}
                                                                    slots
                                                                    available
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                            {/* Trek Statistics */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="text-center p-4 border rounded-lg">
                                    <div className="text-2xl font-bold text-primary">
                                        {selectedTrek.batches?.length || 0}
                                    </div>
                                    <div className="text-sm text-muted-foreground">
                                        Total Batches
                                    </div>
                                </div>
                                <div className="text-center p-4 border rounded-lg">
                                    <div className="text-2xl font-bold text-green-600">
                                        {selectedTrek.batches?.reduce(
                                            (sum, batch) =>
                                                sum + (batch.capacity || 0),
                                            0
                                        ) || 0}
                                    </div>
                                    <div className="text-sm text-muted-foreground">
                                        Total Capacity
                                    </div>
                                </div>
                                <div className="text-center p-4 border rounded-lg">
                                    <div className="text-2xl font-bold text-blue-600">
                                        {selectedTrek.batches?.reduce(
                                            (sum, batch) =>
                                                sum + (batch.booked_slots || 0),
                                            0
                                        ) || 0}
                                    </div>
                                    <div className="text-sm text-muted-foreground">
                                        Total Booked
                                    </div>
                                </div>
                                <div className="text-center p-4 border rounded-lg">
                                    <div className="text-2xl font-bold text-orange-600">
                                        {selectedTrek.batches?.reduce(
                                            (sum, batch) =>
                                                sum + (batch.capacity || 0),
                                            0
                                        ) -
                                            selectedTrek.batches?.reduce(
                                                (sum, batch) =>
                                                    sum +
                                                    (batch.booked_slots || 0),
                                                0
                                            ) || 0}
                                    </div>
                                    <div className="text-sm text-muted-foreground">
                                        Available Slots
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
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
