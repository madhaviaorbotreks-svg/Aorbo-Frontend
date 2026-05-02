import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
    Plus,
    Search,
    Filter,
    Calendar,
    MapPin,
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
    User,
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
    DropdownMenuSeparator,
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
import BatchCancellationRequestModal from "@/components/trek/BatchCancellationRequestModal";
import TbrEditRequestModal from "@/components/vendor/TbrEditRequestModal";
import PendingBalanceCollection from "@/components/trek/PendingBalanceCollection";
import { DatePicker } from "@/components/ui/date-picker";
import {
    formatISTDate,
    formatDisplayDate,
    getCurrentISTDate,
    addDaysIST,
    toISTDate,
    startOfDayIST,
    endOfDayIST
} from "@/lib/istDateUtils";

// BUG FIX: Removed getBatchStatus function - use backend-provided status instead
// Backend correctly calculates status based on approval status AND dates
// Frontend was overriding this with date-only logic, causing incorrect status display

const getStatusColor = (status) => {
    switch(status) {
        case "Pending":   return "bg-yellow-100 text-yellow-700"; // Pending approval
        case "Completed": return "bg-gray-100 text-gray-600";
        case "Ongoing":   return "bg-green-100 text-green-700";
        case "Upcoming":  return "bg-blue-100 text-blue-700";
        default:          return "bg-gray-100 text-gray-600";
    }
};

// Helper function to format dates in dd-mm-yyyy format
const formatDateDDMMYYYY = (dateString) => {
    if (!dateString) return "Not set";
    const date = toISTDate(dateString);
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
// processBatchesWithCityNames function removed - backend now returns actual city names directly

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
    const [loading, setLoading] = useState(true);
    const [selectedTrek, setSelectedTrek] = useState(null);
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

    const [mainTab, setMainTab] = useState("booking-records"); // booking-records, listings

    // Trek Booking Records filter states
    const [bookingTimePeriod, setBookingTimePeriod] = useState("present");
    const [bookingFromDate, setBookingFromDate] = useState(null);
    const [bookingToDate, setBookingToDate] = useState(null);
    const [isCustomDateRange, setIsCustomDateRange] = useState(false);
    const [tabsDisabled, setTabsDisabled] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);
    const [bookingDestinationGroup, setBookingDestinationGroup] =
        useState("all");
    const [bookingSearchTerm, setBookingSearchTerm] = useState("");
    const [bookingSlotStatus, setBookingSlotStatus] = useState("all");
    const [bookingApprovalStatus, setBookingApprovalStatus] = useState("all");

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

    // TBR Edit Request modal state
    const [isTbrEditRequestOpen, setIsTbrEditRequestOpen] = useState(false);
    const [selectedRecordForEdit, setSelectedRecordForEdit] = useState(null);

    const [isBatchCancellationOpen, setIsBatchCancellationOpen] = useState(false);
    const [selectedRecordForCancellation, setSelectedRecordForCancellation] = useState(null);
    
    // Inclusion/Exclusion lookup data for resolving IDs
    const [availableInclusions, setAvailableInclusions] = useState([]);
    const [availableExclusions, setAvailableExclusions] = useState([]);

    // Fetch available inclusions and exclusions for ID resolution
    useEffect(() => {
        const fetchInclusionExclusionData = async () => {
            try {
                // Fetch inclusions
                const inclusionsResponse = await apiVendor.getInclusions();
                if (inclusionsResponse.success) {
                    setAvailableInclusions(inclusionsResponse.data || []);
                }
                
                // Fetch exclusions
                const exclusionsResponse = await apiVendor.getExclusions();
                if (exclusionsResponse.success) {
                    setAvailableExclusions(exclusionsResponse.data || []);
                }
            } catch (error) {
                console.error('Error fetching inclusion/exclusion data:', error);
            }
        };

        fetchInclusionExclusionData();
    }, []);

    // Helper functions to resolve inclusion/exclusion IDs to names
    const resolveInclusionName = (inclusionValue) => {
        // Check if it's a numeric ID
        const numericId = parseInt(inclusionValue);
        if (!isNaN(numericId)) {
            const inclusion = availableInclusions.find(inc => inc.id === numericId);
            return inclusion ? inclusion.name : `Inclusion ${numericId}`;
        }
        // If it's not a number, return as is (could be custom text)
        return inclusionValue;
    };

    const resolveExclusionName = (exclusionValue) => {
        // Check if it's a numeric ID
        const numericId = parseInt(exclusionValue);
        if (!isNaN(numericId)) {
            const exclusion = availableExclusions.find(exc => exc.id === numericId);
            return exclusion ? exclusion.name : `Exclusion ${numericId}`;
        }
        // If it's not a number, return as is (could be custom text)
        return exclusionValue;
    };

    // Set default dates for past period (January 1 to yesterday)
    const setDefaultPastDates = () => {
        const today = startOfDayIST(getCurrentISTDate());

        const yesterday = addDaysIST(today, -1);

        const januaryFirst = new Date(today.getFullYear(), 0, 1);

        const fromDateString = formatISTDate(januaryFirst);
        const toDateString = formatISTDate(yesterday);

        setBookingFromDate(fromDateString);
        setBookingToDate(toDateString);
        setIsCustomDateRange(false); // These are tab dates, not custom
        setTabsDisabled(false); // Re-enable tabs when using tab defaults
    };

    // Set default dates for present period (today to next 7 days)
    const setDefaultPresentDates = () => {
        const today = startOfDayIST(getCurrentISTDate());

        const nextWeek = addDaysIST(today, 7);

        const todayString = formatISTDate(today);
        const nextWeekString = formatISTDate(nextWeek);

        setBookingFromDate(todayString);
        setBookingToDate(nextWeekString);
        setIsCustomDateRange(false); // These are tab dates, not custom
        setTabsDisabled(false); // Re-enable tabs when using tab defaults
    };

    // Set default dates for future period (8 days from today to December 31)
    const setDefaultFutureDates = () => {
        const today = startOfDayIST(getCurrentISTDate());

        const eightDaysFromToday = addDaysIST(today, 8);

        const decemberThirtyFirst = new Date(today.getFullYear(), 11, 31);

        const fromDateString = formatISTDate(eightDaysFromToday);
        const toDateString = formatISTDate(decemberThirtyFirst);

        setBookingFromDate(fromDateString);
        setBookingToDate(toDateString);
        setIsCustomDateRange(false); // These are tab dates, not custom
        setTabsDisabled(false); // Re-enable tabs when using tab defaults
    };


    // Load booking records from API
    const loadBookingRecords = async (page = 1, append = false) => {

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
                approvalStatus: bookingApprovalStatus,
                page: page,
                limit: 20,
            };

            const response = await apiVendor.getVendorBatches(params);

            if (response.success && response.data) {
                // Backend now returns actual city names, no need for additional processing
                const batches = response.data.batches || [];

                if (append) {
                    // Append new records to existing ones
                    setBookingRecords((prev) => [...prev, ...batches]);
                } else {
                    // Replace all records (new search/filter)
                    setBookingRecords(batches);
                }

                // Update pagination - preserve current page when appending
                if (append) {
                    setBookingPagination(prev => ({
                        ...response.data.pagination,
                        page: page // Use the page that was requested
                    }));
                } else {
                    setBookingPagination(response.data.pagination || { total: 0, page: 1, limit: 20 });
                }
                setBookingDestinations(response.data.filters?.destinations || []);

                // Check if there are more records to load
                const totalLoaded = append
                    ? bookingRecords.length + batches.length
                    : batches.length;
                setHasMoreRecords(totalLoaded < (response.data.pagination?.total || 0));

            } else {
                console.error(
                    "Failed to load booking records:",
                    response.message || "Unknown error"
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
                setLoading(false); // Set main loading to false after first data load
            }
        }
    };

    // Load more records (View More functionality)
    const loadMoreRecords = async () => {
        const nextPage = bookingPagination.page + 1;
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
                // Clear dates when tab changes - user will select them manually
                setBookingFromDate(null);
                setBookingToDate(null);
                setIsCustomDateRange(false);
                setTabsDisabled(false); // Re-enable tabs when switching tabs
                break;
            case "fromDate":
                setBookingFromDate(value);
                setIsCustomDateRange(true); // User manually selected date
                setTabsDisabled(true); // Disable tabs when custom date is selected
                break;
            case "toDate":
                setBookingToDate(value);
                setIsCustomDateRange(true); // User manually selected date
                setTabsDisabled(true); // Disable tabs when custom date is selected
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
            case "approvalStatus":
                setBookingApprovalStatus(value);
                break;
            default:
                break;
        }
    };

    // Reset all filters and re-enable tabs
    const resetAllFilters = () => {
        setBookingTimePeriod("present");
        setBookingFromDate(null);
        setBookingToDate(null);
        setIsCustomDateRange(false);
        setTabsDisabled(false);
        setBookingDestinationGroup("all");
        setBookingSearchTerm("");
        setBookingSlotStatus("all");
        setBookingApprovalStatus("all");
        setBookingPagination((prev) => ({ ...prev, page: 1 }));
        setHasMoreRecords(true);
        // Reset initialization flag to allow fresh data load
        setIsInitialized(false);
        // Set default dates and reload
        setTimeout(() => {
            setDefaultPresentDates();
            setIsInitialized(true);
        }, 100);
    };

    // Handle tab selection with automatic date range setting
    const handleTabSelection = (period) => {
        setBookingTimePeriod(period);
        setTabsDisabled(false);
        setIsCustomDateRange(false);
        
        // Automatically set date ranges based on tab selection
        switch (period) {
            case "past":
                setDefaultPastDates();
                break;
            case "present":
                setDefaultPresentDates();
                break;
            case "future":
                setDefaultFutureDates();
                break;
            default:
                setBookingFromDate(null);
                setBookingToDate(null);
        }
        
        // Reset pagination and load records
        setBookingPagination((prev) => ({ ...prev, page: 1 }));
        setHasMoreRecords(true);
    };


    // Single consolidated useEffect for loading booking records
    useEffect(() => {
        // Skip if not on booking records tab
        if (mainTab !== "booking-records") {
            return;
        }

        // Initial load flag
        let isInitialLoad = !isInitialized;
        
        // For initial load, set up defaults
        if (isInitialLoad) {
            setBookingTimePeriod("present");
            setTabsDisabled(false);
            setIsCustomDateRange(false);
            setDefaultPresentDates();
        }

        // Create a debounced load function for search term changes
        const loadWithDebounce = bookingSearchTerm && !isInitialLoad;
        const delay = loadWithDebounce ? 500 : (isInitialLoad ? 200 : 0);

        const timer = setTimeout(() => {

            // Reset view more state when filters change
            setHasMoreRecords(true);
            loadBookingRecords(1);

            // Mark as initialized after first successful load
            if (isInitialLoad) {
                setIsInitialized(true);
            }
        }, delay);

        return () => clearTimeout(timer);
    }, [
        mainTab,
        bookingTimePeriod,
        bookingFromDate,
        bookingToDate,
        bookingDestinationGroup,
        bookingSlotStatus,
        bookingApprovalStatus,
        bookingSearchTerm,
    ]);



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
        
        // Convert trek to batch format for TBR Edit Request Modal
        const batchData = {
            id: trek.batches?.[0]?.id,
            tbr_id: trek.batches?.[0]?.tbr_id,
            start_date: trek.batches?.[0]?.start_date,
            end_date: trek.batches?.[0]?.end_date,
            captain_id: trek.captain?.id,
            captain: trek.captain,
            trek: {
                id: trek.id,
                title: trek.title,
                mtr_id: trek.mtr_id
            }
        };
        
        setSelectedRecordForEdit(batchData);
        setIsTbrEditRequestOpen(true);
    };


    // View TBR details - fetch complete trek details from backend
    const viewTBRDetails = async (record) => {
        try {
            setLoading(true);

            // Fetch complete trek details using the trekId
            const trekId = record.trekId;
            if (!trekId) {
                throw new Error("Trek ID not found in record");
            }

            const response = await apiVendor.getTrekById(trekId);

            let assignedBadges = [];
            try {
                const badgeResponse = await apiVendor.getTrekBadge(trekId);
                if (badgeResponse.success && badgeResponse.data) {
                    assignedBadges = badgeResponse.data;
                }
            } catch (badgeErr) {
                console.error("Failed to fetch trek badges", badgeErr);
            }

            if (response.success && response.data) {
                const trek = response.data;

                // BUG FIX #16.6: Trek route map should show ALL stages, not filtered by batch
                // The trek route itself doesn't change per batch - only dates and accommodations change
                // Keep all trek stages for route map display
                const allTrekStages = trek.trek_stages || [];

                // Filter accommodations for this specific batch
                let filteredAccommodations = [];
                if (trek.accommodations && trek.accommodations.length > 0) {
                    filteredAccommodations = trek.accommodations.filter(accommodation => {
                        // Match by batch_id if available
                        if (accommodation.batch_id) {
                            return accommodation.batch_id === record.id;
                        }
                        // If no batch_id, include all accommodations (fallback)
                        return true;
                    });
                }

                // Process the trek data with batch-specific filtered data
                const processedTrek = {
                    ...trek,
                    inclusions: Array.isArray(trek.inclusions) ? trek.inclusions : [],
                    exclusions: Array.isArray(trek.exclusions) ? trek.exclusions : [],
                    // BUG FIX #16.6: Use all trek stages for route map (route doesn't change per batch)
                    trek_stages: allTrekStages,
                    // Only accommodations are batch-specific
                    accommodations: filteredAccommodations,
                    badges: assignedBadges,
                    // FIX: Deduplicate itinerary items by id to prevent repeating entries
                    itinerary_items: Array.isArray(trek.itinerary_items) 
                        ? trek.itinerary_items.filter((item, index, self) => 
                            index === self.findIndex(t => t.id === item.id)
                          )
                        : [],
                    // Add batch-specific information from the record
                    selectedBatch: {
                        tbr_id: record.tbrId,
                        departure: record.departure,
                        arrival: record.arrival,
                        bookedSlots: record.bookedSlots,
                        totalSlots: record.totalSlots,
                        availableSlots: record.availableSlots,
                        sourceCities: record.sourceCities
                    }
                };

                setSelectedTrek(processedTrek);
                setIsViewDialogOpen(true);
            } else {
                throw new Error(response.message || "Failed to fetch trek details");
            }
        } catch (error) {
            console.error("Error viewing TBR details:", error);
            toast.error("Failed to load trek details");
        } finally {
            setLoading(false);
        }
    };

    // Check if a record can be edited (3 days before departure, only once)
    const canEditRecord = (record) => {
        // Check if departure date is at least 3 days in the future
        const today = startOfDayIST(getCurrentISTDate());

        const departureDate = startOfDayIST(toISTDate(record.departure));

        const daysDifference = Math.ceil((departureDate - today) / (1000 * 60 * 60 * 24));

        // Must be at least 3 days before departure
        if (daysDifference < 3) {
            return false;
        }

        // Check if already edited (has_been_edited flag)
        if (record.has_been_edited) {
            return false;
        }

        return true;
    };

    // Get reason why edit is disabled
    const getEditDisabledReason = (record) => {
        const today = startOfDayIST(getCurrentISTDate());

        const departureDate = startOfDayIST(toISTDate(record.departure));

        const daysDifference = Math.ceil((departureDate - today) / (1000 * 60 * 60 * 24));

        if (daysDifference < 3) {
            return "< 3 days";
        }

        if (record.has_been_edited) {
            return "Already edited";
        }

        return "Not allowed";
    };

    // Handle edit record click
    const handleEditRecord = async (record) => {
        try {
            // Fetch complete trek details to get captain information
            const trekId = record.trekId;
            if (!trekId) {
                throw new Error("Trek ID not found in record");
            }

            const response = await apiVendor.getTrekById(trekId);

            if (response.success && response.data) {
                const trek = response.data;
                
                // Convert record to batch format for TBR Edit Request Modal
                const batchData = {
                    id: record.id,
                    tbr_id: record.tbrId,
                    start_date: record.departure,
                    end_date: record.arrival,
                    captain_id: trek.captain?.id,
                    captain: trek.captain,
                    trek: {
                        id: trek.id,
                        title: trek.title,
                        mtr_id: trek.mtr_id
                    }
                };
                
                setSelectedRecordForEdit(batchData);
                setIsTbrEditRequestOpen(true);
            } else {
                throw new Error(response.message || "Failed to fetch trek details");
            }
        } catch (error) {
            console.error("Error opening edit dialog:", error);
            toast.error("Failed to load trek data for editing");
        }
    };

    // Handle booking details click - navigate to separate page
    const handleBookingDetails = (record) => {
        // The batch ID is stored in record.id
        navigate(`/vendor/bookings/batch/${record.id}`);
    };

    // Handle batch cancellation request
    const handleRequestBatchCancellation = (record) => {
        // Ensure the record has both tbrId (for display) and batchId (for API)
        const recordWithBatchId = {
            ...record,
            batchId: record.id, // The batch ID is record.id
            // Modal expects totalBookings; our list item uses bookedSlots
            totalBookings: record.bookedSlots ?? record.totalBookings ?? 0,
        };
        setSelectedRecordForCancellation(recordWithBatchId);
        setIsBatchCancellationOpen(true);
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
                        <span>Loading...</span>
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
                <TabsList className="grid w-full sm:w-auto grid-cols-1 h-12">
                    <TabsTrigger
                        value="booking-records"
                        className="flex items-center gap-2 text-base font-medium"
                    >
                        <Users className="h-5 w-5" />
                        Trek Booking Records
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
                                            // Disable tabs when custom dates are selected or tabs are disabled
                                            const isDisabled = tabsDisabled || 
                                                (isCustomDateRange && bookingTimePeriod !== period);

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
                                                        handleTabSelection(period)
                                                    }
                                                    disabled={isDisabled}
                                                    className={`flex-1 ${
                                                        isDisabled
                                                            ? "opacity-50 cursor-not-allowed"
                                                            : ""
                                                    }`}
                                                    title={
                                                        isDisabled
                                                            ? "Custom date range is active. Use 'Reset All' to re-enable tabs."
                                                            : period === "past" 
                                                                ? "January 1 to yesterday"
                                                                : period === "present"
                                                                    ? "Today to next 7 days"
                                                                    : "8 days from today to December 31"
                                                    }
                                                >
                                                    {period === "past" ? "Past" : 
                                                     period === "present" ? "Present" : 
                                                     "Future"}
                                                </Button>
                                            );
                                        }
                                    )}
                                </div>
                            </div>

                            {/* Custom Date Range Indicator */}
                            {bookingFromDate && bookingToDate && isCustomDateRange && (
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
                                                resetAllFilters();
                                            }}
                                            className="h-7 text-xs text-blue-700 border-blue-300 hover:bg-blue-100"
                                        >
                                            Clear & Use Present Tab
                                        </Button>
                                    </div>
                                    <p className="text-xs text-blue-700 mt-1">
                                        Custom date range selected. Time period tabs are disabled. 
                                        Use "Reset All" to re-enable tabs.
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
                                                // Format date as YYYY-MM-DD in IST timezone
                                                const dateString = formatISTDate(date);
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
                                                // Format date as YYYY-MM-DD in IST timezone
                                                const dateString = formatISTDate(date);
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
                                            resetAllFilters();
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
                                    {tabsDisabled ? (
                                        <span className="text-blue-600">
                                            Custom date range selected - tabs disabled. Use "Reset All" to re-enable.
                                        </span>
                                    ) : (
                                        <span>
                                            Using {bookingTimePeriod} tab - all tabs active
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
                                    {/* BUGFIX [TBR-8]: Show server total from pagination, not loaded array length. */}
                                    <div className="text-green-600 font-medium">
                                        Total Records: {bookingPagination?.total || bookingRecords.length}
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
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
                                                        value={String(destination.id)}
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

                                <div className="space-y-2">
                                    <Label className="text-sm font-medium">
                                        Approval Status
                                    </Label>
                                    <Select
                                        value={bookingApprovalStatus}
                                        onValueChange={(value) =>
                                            handleFilterChange(
                                                "approvalStatus",
                                                value
                                            )
                                        }
                                    >
                                        <SelectTrigger className="h-10">
                                            <SelectValue placeholder="Select approval status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                All Status
                                            </SelectItem>
                                            <SelectItem value="pending">
                                                Pending
                                            </SelectItem>
                                            <SelectItem value="approved">
                                                Approved/Upcoming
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
                                                            {formatDisplayDate(record.departure)}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm">
                                                            {formatDisplayDate(record.arrival)}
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
                                                            variant="outline"
                                                            className={`text-xs ${getStatusColor(record.status)}`}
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
                                                                    onClick={() => handleEditRecord(record)}
                                                                    disabled={!canEditRecord(record)}
                                                                    className="flex items-center gap-2"
                                                                >
                                                                    <Edit className="h-4 w-4" />
                                                                    Edit Record
                                                                    {!canEditRecord(record) && (
                                                                        <span className="text-xs text-muted-foreground ml-auto">
                                                                            {getEditDisabledReason(record)}
                                                                        </span>
                                                                    )}
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem
                                                                    onClick={() => handleBookingDetails(record)}
                                                                    className="flex items-center gap-2"
                                                                >
                                                                    <Users className="h-4 w-4" />
                                                                    Booking Details
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem
                                                                    onClick={() => navigate(`/vendor/treks/${record.trek_id}/coupons`)}
                                                                    className="flex items-center gap-2"
                                                                >
                                                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                                                    </svg>
                                                                    Manage Coupons
                                                                </DropdownMenuItem>
                                                                <DropdownMenuSeparator />
                                                                <DropdownMenuItem
                                                                    onClick={() => handleRequestBatchCancellation(record)}
                                                                    className="flex items-center gap-2 text-red-600"
                                                                >
                                                                    <XCircle className="h-4 w-4" />
                                                                    Request Batch Cancellation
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
                    {/* Pending Balance Collection Section */}
                    <PendingBalanceCollection />
                </TabsContent>

            </Tabs>

            {/* TBR Edit Request Modal */}
            <TbrEditRequestModal
                isOpen={isTbrEditRequestOpen}
                onOpenChange={setIsTbrEditRequestOpen}
                batchData={selectedRecordForEdit}
                onSuccess={() => {
                    toast.success("Change request submitted successfully! Admin will review your request.");
                    setIsTbrEditRequestOpen(false);
                    setSelectedRecordForEdit(null);
                    // Reload booking records to reflect any changes
                    loadBookingRecords(1);
                }}
            />

            {/* Batch Cancellation Request Modal */}
            <BatchCancellationRequestModal
                isOpen={isBatchCancellationOpen}
                onOpenChange={setIsBatchCancellationOpen}
                record={selectedRecordForCancellation}
                onSuccess={() => {
                    // Optionally refresh the booking records
                    handleFilterChange("refresh", true);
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
                                            {selectedTrek.duration}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <span className="text-lg font-semibold">₹</span>
                                            {selectedTrek.base_price || 'Not set'}
                                        </div>
                                        {selectedTrek.has_discount && selectedTrek.discount_value && (
                                            <div className="flex items-center gap-1 text-green-600 text-sm">
                                                <span>🏷️</span>
                                                {selectedTrek.discount_type === 'percentage' 
                                                    ? `${selectedTrek.discount_value}% off` 
                                                    : `₹${selectedTrek.discount_value} off`}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {selectedTrek.badge && (
                                        <Badge 
                                            key={selectedTrek.badge.id} 
                                            variant="outline"
                                            style={{ backgroundColor: `${selectedTrek.badge.color}20`, color: selectedTrek.badge.color, borderColor: selectedTrek.badge.color }}
                                            className="px-2 py-1"
                                        >
                                            {selectedTrek.badge.icon && <span className="mr-1">{selectedTrek.badge.icon}</span>}
                                            {selectedTrek.badge.name}
                                        </Badge>
                                    )}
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

                            {/* Batch-specific Information (when viewed from TBR) */}
                            {selectedTrek.selectedBatch && (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <h3 className="text-lg font-semibold mb-3 text-blue-800">
                                        Batch Information
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        <div>
                                            <p className="text-sm font-medium text-blue-700">TBR ID</p>
                                            <p className="font-mono text-sm bg-white px-2 py-1 rounded border">
                                                {selectedTrek.selectedBatch.tbr_id}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-blue-700">Departure</p>
                                            <p className="text-sm">
                                                {formatDisplayDate(selectedTrek.selectedBatch.departure)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-blue-700">Return</p>
                                            <p className="text-sm">
                                                {formatDisplayDate(selectedTrek.selectedBatch.arrival)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-blue-700">Slots Status</p>
                                            <p className="text-sm">
                                                <span className="font-semibold">{selectedTrek.selectedBatch.bookedSlots}</span> booked /
                                                <span className="font-semibold"> {selectedTrek.selectedBatch.totalSlots}</span> total
                                                <span className="text-green-600 ml-2">
                                                    ({selectedTrek.selectedBatch.availableSlots} available)
                                                </span>
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-blue-700">Source Cities</p>
                                            <div className="flex flex-wrap gap-1 mt-1">
                                                {selectedTrek.selectedBatch.sourceCities && selectedTrek.selectedBatch.sourceCities.map((city, index) => (
                                                    <Badge key={index} variant="outline" className="text-xs">
                                                        {city}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Trek Images Gallery - BUG FIX #16: Display all images instead of just one */}
                            {selectedTrek.images &&
                                selectedTrek.images.length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-semibold mb-3">Trek Images</h3>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                            {selectedTrek.images.map((image, index) => (
                                                <div key={index} className="relative h-48 rounded-lg overflow-hidden border hover:border-blue-500 transition-colors">
                                                    <img
                                                        src={getTrekImageUrl(image.url || image)}
                                                        alt={`${selectedTrek.title} - Image ${index + 1}`}
                                                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                                                        onError={(e) => {
                                                            e.target.src =
                                                                "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?q=80&w=500&auto=format&fit=crop";
                                                        }}
                                                    />
                                                    {image.is_cover && (
                                                        <div className="absolute top-2 left-2">
                                                            <Badge className="bg-blue-600 text-white text-xs">Cover</Badge>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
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

                            {/* BUG FIX #16: SECTION 1 - Source Cities */}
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

                            {/* BUG FIX #16: SECTION 2 - Day-wise Itineraries */}
                            {selectedTrek.itinerary_items && selectedTrek.itinerary_items.length > 0 && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                                        <Calendar className="h-5 w-5 text-green-600" />
                                        Day-wise Itinerary
                                    </h3>
                                    <div className="space-y-3">
                                        {selectedTrek.itinerary_items.map((item, index) => (
                                            <div key={item.id || index} className="border rounded-lg p-4 bg-green-50/20">
                                                <div className="flex items-start gap-3">
                                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold text-sm">
                                                        {index + 1}
                                                    </div>
                                                    <div className="flex-1">
                                                        {item.activities && (
                                                            <p className="text-sm text-muted-foreground leading-relaxed">
                                                                {(() => {
                                                                    // Parse and filter activities similar to the main activities section
                                                                    let activitiesData = item.activities;
                                                                    
                                                                    // If it's a string, try to parse it
                                                                    if (typeof activitiesData === 'string') {
                                                                        try {
                                                                            activitiesData = JSON.parse(activitiesData);
                                                                        } catch {
                                                                            // If parsing fails, treat as comma-separated string
                                                                            activitiesData = activitiesData.split(',').map(s => s.trim()).filter(Boolean);
                                                                        }
                                                                    }
                                                                    
                                                                    // Handle different data structures
                                                                    if (typeof activitiesData === 'object' && !Array.isArray(activitiesData)) {
                                                                        // If it's an object, try to extract values
                                                                        try {
                                                                            activitiesData = Object.values(activitiesData).flat();
                                                                        } catch {
                                                                            activitiesData = [];
                                                                        }
                                                                    }
                                                                    
                                                                    // Ensure it's an array
                                                                    if (!Array.isArray(activitiesData)) {
                                                                        activitiesData = [];
                                                                    }
                                                                    
                                                                    // Filter out numeric values and only keep strings
                                                                    const validActivities = activitiesData.filter(item => 
                                                                        typeof item === 'string' && 
                                                                        item.trim() !== '' && 
                                                                        isNaN(Number(item))
                                                                    );
                                                                    
                                                                    return validActivities.length > 0 ? validActivities.join(', ') : 'No activities specified';
                                                                })()}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}


                            {/* BUG FIX #16: SECTION 3 - Trek Stages and Routes (Filtered by Selected Batch) */}
                            {selectedTrek.trek_stages && selectedTrek.trek_stages.length > 0 && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                                        <MapPin className="h-5 w-5 text-blue-600" />
                                        Trek Stages
                                        {selectedTrek.selectedBatch && (
                                            <span className="text-sm text-muted-foreground font-normal">
                                                ({formatDateDDMMYYYY(selectedTrek.selectedBatch.departure)} - {formatDateDDMMYYYY(selectedTrek.selectedBatch.arrival)})
                                            </span>
                                        )}
                                    </h3>
                                    <div className="space-y-4">
                                        {/* Group stages by type - Filter by selected batch if available */}
                                        {(() => {
                                            // Filter stages by selected batch if batch information is available
                                            let stagesToShow = selectedTrek.trek_stages;
                                            
                                            // If we have selected batch information, filter stages by batch dates
                                            if (selectedTrek.selectedBatch) {
                                                // Normalize dates to start of day for accurate comparison
                                                const batchStartDate = new Date(selectedTrek.selectedBatch.departure);
                                                batchStartDate.setHours(0, 0, 0, 0);
                                                
                                                const batchEndDate = new Date(selectedTrek.selectedBatch.arrival);
                                                batchEndDate.setHours(23, 59, 59, 999);
                                                
                                                // First, filter stages within batch range
                                                const stagesInRange = selectedTrek.trek_stages.filter(stage => {
                                                    if (!stage.date_time) return false;
                                                    const stageDate = new Date(stage.date_time);
                                                    return stageDate >= batchStartDate && stageDate <= batchEndDate;
                                                });
                                                
                                                // Group by stage type and keep only first occurrence of each type
                                                const stagesByType = {};
                                                
                                                stagesInRange.forEach(stage => {
                                                    const stageDate = new Date(stage.date_time);
                                                    const stageDateOnly = new Date(stageDate);
                                                    stageDateOnly.setHours(0, 0, 0, 0);
                                                    
                                                    const stageType = stage.stage_name || 'other';
                                                    
                                                    // For BOARDING: only departure date
                                                    if (stageType === 'boarding' || stage.is_boarding_point) {
                                                        if (stageDateOnly.getTime() === batchStartDate.getTime()) {
                                                            if (!stagesByType['boarding']) {
                                                                stagesByType['boarding'] = [];
                                                            }
                                                            stagesByType['boarding'].push(stage);
                                                        }
                                                    }
                                                    // For MEETING: only first date occurrence
                                                    else if (stageType === 'meeting') {
                                                        if (!stagesByType['meeting']) {
                                                            stagesByType['meeting'] = [];
                                                        }
                                                        // Check if we already have a stage from this date
                                                        const hasDateAlready = stagesByType['meeting'].some(s => {
                                                            const existingDate = new Date(s.date_time);
                                                            existingDate.setHours(0, 0, 0, 0);
                                                            return existingDate.getTime() === stageDateOnly.getTime();
                                                        });
                                                        if (!hasDateAlready) {
                                                            stagesByType['meeting'].push(stage);
                                                        }
                                                    }
                                                    // For DESTINATION: show all within batch range (trek destinations)
                                                    else if (stageType === 'destination') {
                                                        if (!stagesByType['destination']) {
                                                            stagesByType['destination'] = [];
                                                        }
                                                        // Check if we already have a stage from this date
                                                        const hasDateAlready = stagesByType['destination'].some(s => {
                                                            const existingDate = new Date(s.date_time);
                                                            existingDate.setHours(0, 0, 0, 0);
                                                            return existingDate.getTime() === stageDateOnly.getTime();
                                                        });
                                                        if (!hasDateAlready) {
                                                            stagesByType['destination'].push(stage);
                                                        }
                                                    }
                                                    // For RETURN: only return date (last date)
                                                    else if (stageType === 'return') {
                                                        if (stageDateOnly.getTime() === batchEndDate.getTime()) {
                                                            if (!stagesByType['return']) {
                                                                stagesByType['return'] = [];
                                                            }
                                                            stagesByType['return'].push(stage);
                                                        }
                                                    }
                                                    // For other types: include all
                                                    else {
                                                        if (!stagesByType[stageType]) {
                                                            stagesByType[stageType] = [];
                                                        }
                                                        stagesByType[stageType].push(stage);
                                                    }
                                                });
                                                
                                                // Flatten back to array
                                                stagesToShow = Object.values(stagesByType).flat();
                                            }
                                            
                                            const groupedStages = stagesToShow.reduce((acc, stage) => {
                                                const type = stage.stage_name || 'other';
                                                if (!acc[type]) acc[type] = [];
                                                acc[type].push(stage);
                                                return acc;
                                            }, {});

                                            // Define display order: BOARDING → MEETING → DESTINATION → RETURN → others
                                            const stageOrder = ['boarding', 'meeting', 'destination', 'return'];
                                            const orderedEntries = [];
                                            
                                            // Add stages in defined order
                                            stageOrder.forEach(type => {
                                                if (groupedStages[type]) {
                                                    orderedEntries.push([type, groupedStages[type]]);
                                                }
                                            });
                                            
                                            // Add any remaining types not in the order
                                            Object.entries(groupedStages).forEach(([type, stages]) => {
                                                if (!stageOrder.includes(type)) {
                                                    orderedEntries.push([type, stages]);
                                                }
                                            });

                                            return orderedEntries.map(([stageType, stages]) => (
                                                <div key={stageType} className="border rounded-lg p-4">
                                                    <h4 className="font-semibold mb-2 text-sm uppercase tracking-wide text-muted-foreground">
                                                        {stageType.replace('_', ' ')}
                                                        <span className="ml-2 text-xs normal-case">({stages.length})</span>
                                                    </h4>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                        {stages.map((stage, index) => (
                                                            <div key={index} className="bg-gray-50 rounded p-3 space-y-1">
                                                                <div className="flex items-center gap-2">
                                                                    {stage.is_boarding_point && (
                                                                        <div className="font-medium text-sm">
                                                                            {typeof stage.city === 'object' ? stage.city?.cityName || stage.city?.name : stage.city}
                                                                        </div>
                                                                    )}
                                                                    {stage.destination && (
                                                                        <Badge variant="outline" className="text-xs">
                                                                            {typeof stage.destination === 'object' ? stage.destination?.name || 'Unknown Destination' : stage.destination}
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                                {stage.date_time && (
                                                                    <div className="text-xs text-muted-foreground">
                                                                        {new Date(stage.date_time).toLocaleString('en-US', {
                                                                            year: 'numeric',
                                                                            month: 'short',
                                                                            day: 'numeric',
                                                                            hour: '2-digit',
                                                                            minute: '2-digit'
                                                                        })}
                                                                    </div>
                                                                )}
                                                                {stage.means_of_transport && (
                                                                    <div className="text-xs text-blue-600 flex items-center gap-1">
                                                                        <span>🚌</span>
                                                                        {stage.means_of_transport}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ));
                                        })()}
                                    </div>
                                </div>
                            )}

                            {/* Trek Route Map - Styled Timeline (matching inventory panel) */}
                            {selectedTrek.trek_stages && selectedTrek.trek_stages.length > 0 && (
                                <div className="bg-[#111827] rounded-3xl p-8 text-white shadow-2xl border border-white/5">
                                    <div className="flex items-center justify-between mb-8 border-b border-white/10 pb-4">
                                        <h2 className="text-lg font-bold flex items-center space-x-3 text-blue-400 uppercase tracking-tight">
                                            <MapPin size={22} />
                                            <span>Route Map</span>
                                        </h2>
                                    </div>
                                    
                                    {/* Batch Information */}
                                    {selectedTrek.selectedBatch && (
                                        <div className="mb-6 p-4 bg-white/5 border border-white/10 rounded-2xl">
                                            <div className="text-xs text-blue-400 font-bold mb-2">Selected Batch:</div>
                                            <div className="text-white font-semibold">
                                                {formatDateDDMMYYYY(selectedTrek.selectedBatch.departure)} - {formatDateDDMMYYYY(selectedTrek.selectedBatch.arrival)}
                                            </div>
                                            <div className="text-xs text-slate-400 mt-1">
                                                TBR ID: {selectedTrek.selectedBatch.tbr_id} | 
                                                Slots: {selectedTrek.selectedBatch.bookedSlots}/{selectedTrek.selectedBatch.totalSlots}
                                            </div>
                                        </div>
                                    )}
                                    
                                    {/* Route Timeline */}
                                    <div className="w-full max-w-xl bg-white/5 border border-white/10 rounded-[2rem] p-8">
                                        {(() => {
                                            // Get stages from the selected batch only (to avoid cross-batch duplicates)
                                            // If no batch is selected, use the first batch's stages
                                            const selectedBatchId = selectedTrek.selectedBatch?.id;
                                            
                                            // Filter stages for the selected batch
                                            let batchStages = selectedTrek.trek_stages.filter(stage => 
                                                stage.batch_id === selectedBatchId
                                            );
                                            
                                            // If no stages found for selected batch, take first batch's stages
                                            if (batchStages.length === 0 && selectedTrek.trek_stages.length > 0) {
                                                const firstBatchId = selectedTrek.trek_stages[0].batch_id;
                                                batchStages = selectedTrek.trek_stages.filter(stage => 
                                                    stage.batch_id === firstBatchId
                                                );
                                            }
                                            
                                            // Remove exact duplicates based on stage_id (should not happen, but safety check)
                                            const uniqueStageIds = new Set();
                                            batchStages = batchStages.filter(stage => {
                                                if (uniqueStageIds.has(stage.id)) {
                                                    return false;
                                                }
                                                uniqueStageIds.add(stage.id);
                                                return true;
                                            });
                                            
                                            // Sort stages: boarding first, then trek/meeting points in order, then return last
                                            batchStages.sort((a, b) => {
                                                const aIsBoarding = a.is_boarding_point || a.stage_name === 'boarding';
                                                const bIsBoarding = b.is_boarding_point || b.stage_name === 'boarding';
                                                const aIsReturn = a.stage_name === 'return';
                                                const bIsReturn = b.stage_name === 'return';
                                                
                                                if (aIsBoarding && !bIsBoarding) return -1;
                                                if (!aIsBoarding && bIsBoarding) return 1;
                                                if (aIsReturn && !bIsReturn) return 1;
                                                if (!aIsReturn && bIsReturn) return -1;
                                                // For trek/meeting points, maintain original order (by id)
                                                return (a.id || 0) - (b.id || 0);
                                            });
                                            
                                            // Find boarding point to use for return destination
                                            const boardingStage = batchStages.find(s => s.is_boarding_point || s.stage_name === 'boarding');
                                            const boardingCity = boardingStage?.city?.cityName || boardingStage?.cityName || boardingStage?.destination;
                                            
                                            return batchStages.map((stage, sIdx) => {
                                                const isLast = sIdx === batchStages.length - 1;
                                                const isBoardingPoint = stage.is_boarding_point || stage.stage_name === 'boarding';
                                                const isReturnPoint = stage.stage_name === 'return' || isLast;
                                                
                                                // Get city name from various possible sources
                                                const cityName = stage.city?.cityName || stage.city?.city_name || stage.cityName;
                                                
                                                // Get transport icon
                                                const transport = stage.means_of_transport || stage.transport || 'none';
                                                const transportIcons = {
                                                    train: '🚂',
                                                    bus: '🚌',
                                                    'mini bus': '🚌',
                                                    car: '🚗',
                                                    trekking: '🥾',
                                                    walking: '🚶',
                                                    flight: '✈️',
                                                    none: null
                                                };
                                                
                                                return (
                                                    <div key={stage.id || sIdx} className="flex flex-col">
                                                        <div className="relative flex items-start space-x-4 animate-in fade-in slide-in-from-left-2 duration-300">
                                                            <div className={`mt-2 w-2.5 h-2.5 rounded-full shrink-0 ${
                                                                isBoardingPoint ? 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)]' :
                                                                isReturnPoint ? 'bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.5)]' :
                                                                'bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.5)]'
                                                            }`}></div>
                                                            <div className="flex-1">
                                                                <div className="flex items-center justify-between">
                                                                    <div className="flex items-center space-x-2">
                                                                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                                                                            {isBoardingPoint ? 'Boarding' : isReturnPoint ? 'Return' : 'Trek Point'}
                                                                        </p>
                                                                        {transport && transport !== 'none' && (
                                                                            <div className="flex items-center space-x-1 bg-white/5 px-1.5 py-0.5 rounded text-[8px] font-bold text-slate-400 uppercase">
                                                                                <span>{transportIcons[transport] || transport}</span>
                                                                                <span>{transport}</span>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                                <div className="mt-1 space-y-1">
                                                                    <p className="text-sm font-bold text-white leading-tight">
                                                                        {isReturnPoint && (!stage.destination || stage.destination === 'Home Location' || stage.destination === 'Return Location')
                                                                            ? (boardingCity || cityName || 'Return to Boarding Point')
                                                                            : stage.destination}
                                                                        {cityName && !isReturnPoint && <span className="text-slate-400 font-medium">, {cityName}</span>}
                                                                        {isReturnPoint && boardingCity && <span className="text-slate-400 font-medium">, {boardingCity}</span>}
                                                                    </p>
                                                                    <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                                                                        {stage.date_time || stage.dateTime || stage.stage_name || stage.stageName || ''}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        {!isReturnPoint && <div className="h-10 border-l border-dashed border-white/20 ml-1.25 my-2"></div>}
                                                    </div>
                                                );
                                            });
                                        })()}
                                    </div>
                                </div>
                            )}

                            {/* BUG FIX #16: SECTION 4 - Accommodations */}
                            {selectedTrek.accommodations && selectedTrek.accommodations.length > 0 && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                                        <span className="text-orange-600">🏨</span>
                                        Accommodations
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {selectedTrek.accommodations
                                            .sort((a, b) => {
                                                const nightA = a.details?.night || 0;
                                                const nightB = b.details?.night || 0;
                                                return nightA - nightB;
                                            })
                                            .map((accommodation, index) => (
                                                <div key={index} className="border rounded-lg p-4 space-y-2">
                                                    <div className="flex items-center justify-between">
                                                        <div className="font-medium text-sm">
                                                            {accommodation.details?.night ?
                                                                `Night ${accommodation.details.night}` :
                                                                `Accommodation ${index + 1}`
                                                            }
                                                        </div>
                                                        <Badge variant="secondary" className="text-xs">
                                                            {accommodation.type}
                                                        </Badge>
                                                    </div>
                                                    {accommodation.details?.location && (
                                                        <div className="text-sm text-muted-foreground flex items-center gap-1">
                                                            <MapPin className="h-3 w-3" />
                                                            {accommodation.details.location}
                                                        </div>
                                                    )}
                                                    {accommodation.details && Object.keys(accommodation.details).length > 2 && (
                                                        <div className="text-xs text-muted-foreground">
                                                            {Object.entries(accommodation.details)
                                                                .filter(([key]) => !['night', 'location'].includes(key))
                                                                .map(([key, value]) => `${key}: ${value}`)
                                                                .join(', ')
                                                            }
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            )}

                            {/* BUG FIX #16: SECTION 5 - Inclusions and Exclusions */}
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
                                                            {resolveInclusionName(inclusion)}
                                                        </span>
                                                    </li>
                                                )
                                            )}
                                        </ul>
                                    </div>
                                )}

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
                                                            {resolveExclusionName(exclusion)}
                                                        </span>
                                                    </li>
                                                )
                                            )}
                                        </ul>
                                    </div>
                                )}

                            {/* BUG FIX #16: SECTION 6 - Activities (NEW) - Production Ready */}
                            {(selectedTrek.activityDetails && selectedTrek.activityDetails.length > 0) && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-2">
                                        Activities
                                    </h3>
                                    <div className="space-y-4">
                                        {(() => {
                                            // Use the resolved activity details from backend
                                            const activitiesData = selectedTrek.activityDetails;
                                            
                                            // Backend returns resolved activity details with id, name, category_name
                                            if (Array.isArray(activitiesData) && activitiesData.length > 0) {
                                                return (
                                                    <div className="bg-white p-4 rounded-lg border border-slate-100 shadow-sm">
                                                        <p className="text-xs font-bold text-blue-600 uppercase tracking-wide mb-2">Activities</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {activitiesData.map((activity, idx) => (
                                                                <Badge key={idx} variant="outline" className="text-sm bg-slate-100 text-slate-600">
                                                                    {activity.name || activity}
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    </div>
                                                );
                                            }
                                            
                                            // If no valid activities found, don't show anything
                                            return null;
                                        })()}
                                    </div>
                                </div>
                            )}

                            {/* BUG FIX #16: SECTION 7 - Trek Captain */}
                            {selectedTrek.captain && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                                        <User className="h-5 w-5 text-purple-600" />
                                        Trek Captain
                                    </h3>
                                    <div className="border rounded-lg p-4 bg-purple-50/30">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            <div>
                                                <p className="text-sm font-medium text-purple-700">Name</p>
                                                <p className="text-sm">{selectedTrek.captain.name}</p>
                                            </div>
                                            {selectedTrek.captain.email && (
                                                <div>
                                                    <p className="text-sm font-medium text-purple-700">Email</p>
                                                    <p className="text-sm">{selectedTrek.captain.email}</p>
                                                </div>
                                            )}
                                            {selectedTrek.captain.phone && (
                                                <div>
                                                    <p className="text-sm font-medium text-purple-700">Phone</p>
                                                    <p className="text-sm">{selectedTrek.captain.phone}</p>
                                                </div>
                                            )}
                                            {selectedTrek.captain.status && (
                                                <div>
                                                    <p className="text-sm font-medium text-purple-700">Status</p>
                                                    <Badge variant={selectedTrek.captain.status === 'active' ? 'default' : 'secondary'} className="text-xs">
                                                        {selectedTrek.captain.status}
                                                    </Badge>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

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
    const threeDaysBefore = addDaysIST(toISTDate(earliestBatch), -3);

    // Check if current date is before the 3-day cutoff
    const today = startOfDayIST(getCurrentISTDate());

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
    const threeDaysBefore = addDaysIST(toISTDate(earliestBatch), -3);

    const today = startOfDayIST(getCurrentISTDate());

    if (today >= threeDaysBefore) {
        return `Editing closed (deadline: ${formatDisplayDate(threeDaysBefore)})`;
    } else {
        const daysLeft = Math.ceil(
            (threeDaysBefore - today) / (1000 * 60 * 60 * 24)
        );
        return `Edit by: ${formatDisplayDate(threeDaysBefore)} (${daysLeft} days left)`;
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
                            Loading...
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
