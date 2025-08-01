import React, { useState, useEffect, useMemo } from "react";
import { format } from "date-fns";
import {
    CalendarIcon,
    Save,
    MoreHorizontal,
    Edit,
    PauseCircle,
    Info,
    Clock,
    TrendingUp,
    Users,
    Calendar as CalendarIcon2,
    X,
    Check,
    ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { toast } from "sonner";
import { apiVendor } from "@/lib/api";
import { cn } from "@/lib/utils";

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

// Simple Trek Select Component
const TrekSelect = ({
    options,
    selected,
    onSelect,
    placeholder,
    className,
}) => {
    const [open, setOpen] = useState(false);

    const handleSelect = (value) => {
        console.log("🔍 TrekSelect handleSelect called with value:", value);
        const newSelected = selected.includes(value)
            ? selected.filter((item) => item !== value)
            : [...selected, value];
        console.log("🔍 New selected array:", newSelected);
        onSelect(newSelected);
    };

    const handleRemove = (value) => {
        onSelect(selected.filter((item) => item !== value));
    };

    return (
        <div className="space-y-2">
            <div className="flex flex-wrap gap-2 min-h-[40px] p-2 border rounded-md bg-background">
                {selected.length === 0 ? (
                    <span className="text-muted-foreground text-sm">
                        {placeholder || "Select treks..."}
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
                                    onClick={() => handleRemove(value)}
                                    className="ml-1 rounded-full hover:bg-muted-foreground/20"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </Badge>
                        );
                    })
                )}
            </div>

            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        className="w-full justify-between"
                        onClick={() => {
                            console.log(
                                "🔍 TrekSelect trigger clicked, open:",
                                open
                            );
                        }}
                    >
                        <span>Add Trek</span>
                        <ChevronDown className="h-4 w-4" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                    <div className="max-h-[200px] overflow-y-auto">
                        {options.length === 0 ? (
                            <div className="p-4 text-center text-sm text-muted-foreground">
                                No treks available
                            </div>
                        ) : (
                            <div className="p-1">
                                {options.map((option) => (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() => {
                                            console.log(
                                                "🔍 Trek option clicked:",
                                                option
                                            );
                                            handleSelect(option.value);
                                        }}
                                        className={`w-full text-left px-3 py-2 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors ${
                                            selected.includes(option.value)
                                                ? "bg-accent"
                                                : ""
                                        }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            {selected.includes(
                                                option.value
                                            ) && <Check className="h-4 w-4" />}
                                            <span>{option.label}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
};

// Stat Card Component
const StatCard = ({ title, value, description, trend }) => {
    return (
        <Card>
            <CardContent className="p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">
                            {title}
                        </p>
                        <p className="text-2xl font-bold">{value}</p>
                        <p className="text-xs text-muted-foreground">
                            {description}
                        </p>
                    </div>
                    {trend && (
                        <div
                            className={`text-sm ${
                                trend.isPositive
                                    ? "text-green-600"
                                    : "text-red-600"
                            }`}
                        >
                            {trend.isPositive ? "+" : "-"}
                            {trend.value}%
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};

const SlotManagement = () => {
    const [treks, setTreks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDates, setSelectedDates] = useState([]);
    const [blockedDates, setBlockedDates] = useState([]);
    const [activeTab, setActiveTab] = useState("calendar");

    // Hold Service Request states
    const [holdType, setHoldType] = useState("all");
    const [holdDateRange, setHoldDateRange] = useState({
        from: undefined,
        to: undefined,
    });
    const [reason, setReason] = useState("");
    const [selectedTreks, setSelectedTreks] = useState([]);
    const [isSubmittingHoldRequest, setIsSubmittingHoldRequest] =
        useState(false);

    // Hold requests state
    const [holdRequests, setHoldRequests] = useState([]);
    const [holdRequestsLoading, setHoldRequestsLoading] = useState(false);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Load treks from API
    const loadTreks = async () => {
        try {
            setLoading(true);
            const response = await apiVendor.getTreks();
            console.log("🔍 Treks API response:", response);

            // Handle different response structures
            const trekData = response.data || response.treks || response;
            console.log("🔍 Trek data to set:", trekData);

            setTreks(trekData);
        } catch (error) {
            console.error("Error loading treks:", error);
            toast.error("Failed to load treks. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTreks();
        loadHoldRequests();
    }, []);

    // Load hold requests from API
    const loadHoldRequests = async () => {
        try {
            setHoldRequestsLoading(true);
            const response = await apiVendor.getHoldRequests();
            setHoldRequests(response.data);
        } catch (error) {
            console.error("Error loading hold requests:", error);
            toast.error("Failed to load hold requests. Please try again.");
        } finally {
            setHoldRequestsLoading(false);
        }
    };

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

    const activeBatchListings = getBatchListings().filter(
        (batch) =>
            !batch.hasNoBatches &&
            batch.start_date &&
            new Date(batch.start_date) >= today
    );

    // Auto-select weekends for current year
    const autoSelectWeekends = () => {
        const year = new Date().getFullYear();
        const newSelectedDates = [];
        for (let month = 0; month < 12; month++) {
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            for (let day = 1; day <= daysInMonth; day++) {
                const currentDate = new Date(year, month, day);
                const dayOfWeek = currentDate.getDay();
                if (dayOfWeek === 4 || dayOfWeek === 5 || dayOfWeek === 6) {
                    // Thursday (4), Friday (5), Saturday (6)
                    newSelectedDates.push(currentDate);
                }
            }
        }
        setSelectedDates(newSelectedDates);
    };

    // Toggle blocked day
    const toggleBlockedDay = (day) => {
        if (blockedDates.some((d) => d.toDateString() === day.toDateString())) {
            setBlockedDates(
                blockedDates.filter(
                    (d) => d.toDateString() !== day.toDateString()
                )
            );
        } else {
            setBlockedDates([...blockedDates, day]);
        }
    };

    const modifiers = {
        selected: selectedDates,
        blocked: blockedDates,
    };

    const modifiersStyles = {
        selected: {
            backgroundColor: "hsl(var(--primary))",
            color: "hsl(var(--primary-foreground))",
            borderRadius: "0.375rem",
        },
        blocked: {
            backgroundColor: "hsl(var(--destructive))",
            color: "hsl(var(--destructive-foreground))",
            borderRadius: "0.375rem",
            textDecoration: "line-through",
        },
    };

    // Get unique trek options for hold request
    const activeTrekOptions = useMemo(() => {
        const uniqueTreks = new Map();

        console.log("🔍 Available treks:", treks);

        // Include all active treks (regardless of batches) for hold requests
        treks.forEach((trek) => {
            console.log("🔍 Processing trek:", trek);
            console.log("🔍 Trek status:", trek.status);
            // Check for any status that indicates the trek is available
            if (
                trek.status === "active" ||
                trek.status === "published" ||
                trek.status === "approved" ||
                !trek.status
            ) {
                uniqueTreks.set(trek.id, {
                    value: trek.id,
                    label: trek.title || trek.name || `Trek ${trek.id}`,
                });
            }
        });

        const options = Array.from(uniqueTreks.values());
        console.log("🔍 Generated trek options:", options);

        // If no active treks found, show all treks as fallback
        if (options.length === 0 && treks.length > 0) {
            console.log(
                "🔍 No active treks found, showing all treks as fallback"
            );
            treks.forEach((trek) => {
                uniqueTreks.set(trek.id, {
                    value: trek.id,
                    label: trek.title || trek.name || `Trek ${trek.id}`,
                });
            });
            return Array.from(uniqueTreks.values());
        }

        return options;
    }, [treks]);

    // Handle hold request submission
    const handleHoldRequestSubmit = async (e) => {
        e.preventDefault();
        setIsSubmittingHoldRequest(true);

        if (!holdDateRange?.from || !holdDateRange?.to) {
            toast.error(
                "Please select a 'From Date' and 'To Date' for the hold request."
            );
            setIsSubmittingHoldRequest(false);
            return;
        }

        if (reason.length < 15) {
            toast.error("Please provide a reason of at least 15 characters.");
            setIsSubmittingHoldRequest(false);
            return;
        }

        if (holdType === "specific" && selectedTreks.length === 0) {
            toast.error("Please select at least one trek to hold.");
            setIsSubmittingHoldRequest(false);
            return;
        }

        try {
            // Get all trek IDs and batch IDs for the selected date range
            const allBatchIds = [];
            const allTrekIds = [];

            if (holdType === "all") {
                // For "all treks", get all trek IDs and batch IDs from activeBatchListings
                const uniqueTrekIds = new Set();

                activeBatchListings.forEach((batch) => {
                    if (batch.start_date && batch.end_date) {
                        const batchStart = new Date(batch.start_date);
                        const batchEnd = new Date(batch.end_date);
                        const holdStart = new Date(holdDateRange.from);
                        const holdEnd = new Date(holdDateRange.to);

                        // Check if batch overlaps with hold period
                        if (batchStart <= holdEnd && batchEnd >= holdStart) {
                            allBatchIds.push(batch.id);
                            // Add trek ID to unique set
                            if (batch.trekId) {
                                uniqueTrekIds.add(batch.trekId);
                            }
                        }
                    }
                });

                // Convert Set to Array
                allTrekIds.push(...uniqueTrekIds);
            } else {
                // For specific treks, get batch IDs for selected treks
                selectedTreks.forEach((trekId) => {
                    const trekBatches = activeBatchListings.filter(
                        (batch) =>
                            batch.trekId === trekId &&
                            batch.start_date &&
                            batch.end_date
                    );
                    trekBatches.forEach((batch) => {
                        const batchStart = new Date(batch.start_date);
                        const batchEnd = new Date(batch.end_date);
                        const holdStart = new Date(holdDateRange.from);
                        const holdEnd = new Date(holdDateRange.to);

                        // Check if batch overlaps with hold period
                        if (batchStart <= holdEnd && batchEnd >= holdStart) {
                            allBatchIds.push(batch.id);
                        }
                    });
                });

                // For specific treks, use the selected trek IDs
                allTrekIds.push(...selectedTreks);
            }

            // Prepare hold request data
            const holdRequestData = {
                trek_ids: holdType === "all" ? allTrekIds : selectedTreks,
                batch_ids: allBatchIds,
                request_type: "date_hold",
                hold_start_date: holdDateRange.from,
                hold_end_date: holdDateRange.to,
                reason: reason,
            };

            // Submit hold request to API
            const response = await apiVendor.createHoldRequest(holdRequestData);

            toast.success(
                "Your hold service request has been submitted successfully and is pending admin review."
            );

            // Reset form
            setHoldType("all");
            setHoldDateRange({ from: undefined, to: undefined });
            setReason("");
            setSelectedTreks([]);

            // Refresh hold requests list
            await loadHoldRequests();
        } catch (error) {
            console.error("Error submitting hold request:", error);
            toast.error(
                error.message ||
                    "Failed to submit hold request. Please try again."
            );
        } finally {
            setIsSubmittingHoldRequest(false);
        }
    };

    // Cancel hold request
    const handleCancelHoldRequest = async (requestId) => {
        try {
            await apiVendor.cancelHoldRequest(requestId);
            toast.success("Hold request cancelled successfully.");
            loadHoldRequests(); // Reload the list
        } catch (error) {
            console.error("Error cancelling hold request:", error);
            toast.error(
                error.message ||
                    "Failed to cancel hold request. Please try again."
            );
        }
    };

    // Get status badge variant
    const getStatusBadgeVariant = (status) => {
        switch (status) {
            case "pending":
                return "secondary";
            case "approved":
                return "default";
            case "rejected":
                return "destructive";
            case "expired":
                return "outline";
            default:
                return "secondary";
        }
    };

    // Calculate statistics
    const stats = {
        availableSlots: activeBatchListings.length,
        bookedSlots: activeBatchListings.reduce(
            (sum, batch) => sum + (batch.booked_slots || 0),
            0
        ),
        blockedDates: blockedDates.length,
        fillRate:
            activeBatchListings.length > 0
                ? Math.round(
                      (activeBatchListings.reduce(
                          (sum, batch) => sum + (batch.booked_slots || 0),
                          0
                      ) /
                          activeBatchListings.reduce(
                              (sum, batch) => sum + (batch.capacity || 0),
                              0
                          )) *
                          100
                  )
                : 0,
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-center space-y-2">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <div className="text-lg text-muted-foreground">
                        Loading slot management...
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
                        Slot & Date Management
                    </h1>
                    <p className="text-muted-foreground">
                        Manage your trek dates and availability.
                    </p>
                </div>
            </div>

            {/* Statistics */}
            <div className="grid gap-4 md:grid-cols-4">
                <StatCard
                    title="Available Slots"
                    value={stats.availableSlots}
                    description="Active slots"
                />
                <StatCard
                    title="Booked Slots"
                    value={stats.bookedSlots}
                    description="Across active slots"
                />
                <StatCard
                    title="Blocked Dates"
                    value={stats.blockedDates.toString()}
                    description="Currently unavailable"
                />
                <StatCard
                    title="Fill Rate"
                    value={`${stats.fillRate}%`}
                    description="Average occupancy"
                    trend={{ value: 5, isPositive: true }}
                />
            </div>

            {/* Main Content */}
            <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="space-y-4"
            >
                <TabsList className="grid w-full md:w-auto grid-cols-3 lg:grid-cols-3">
                    <TabsTrigger
                        value="calendar"
                        className="flex items-center gap-2"
                    >
                        Calendar View <CalendarIcon2 className="h-4 w-4" />
                    </TabsTrigger>
                    <TabsTrigger
                        value="list"
                        className="flex items-center gap-2"
                    >
                        List View <Info className="h-4 w-4" />
                    </TabsTrigger>
                    <TabsTrigger
                        value="hold-request"
                        className="flex items-center gap-2"
                    >
                        Hold Service Request <PauseCircle className="h-4 w-4" />
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="calendar">
                    <Card className="overflow-hidden">
                        <CardHeader className="bg-muted/50">
                            <CardTitle>Slot Planner</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="flex flex-col lg:flex-row">
                                <div className="flex-1 p-6 border-r">
                                    <Calendar
                                        mode="multiple"
                                        selected={selectedDates}
                                        onSelect={setSelectedDates}
                                        modifiers={modifiers}
                                        modifiersStyles={modifiersStyles}
                                        className="rounded-md border shadow"
                                    />
                                    <div className="mt-4 flex gap-2">
                                        <Button onClick={autoSelectWeekends}>
                                            Auto-Select Thu, Fri, Sat
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={() => setSelectedDates([])}
                                        >
                                            Clear Selections
                                        </Button>
                                    </div>
                                </div>
                                <div className="flex-1 p-6 space-y-4 bg-muted/10">
                                    <h3 className="font-semibold">
                                        Manage Slots
                                    </h3>
                                    <Alert>
                                        <Info className="h-4 w-4" />
                                        <AlertTitle>
                                            Calendar Management
                                        </AlertTitle>
                                        <AlertDescription>
                                            Click on dates in the calendar to
                                            select them for your trek slots. Use
                                            the buttons below to manage your
                                            availability.
                                        </AlertDescription>
                                    </Alert>
                                    <div className="grid gap-2">
                                        <Label className="text-sm font-medium">
                                            Blocked/Unavailable Days
                                        </Label>
                                        <div className="flex flex-wrap gap-2 min-h-[100px] p-4 border rounded-md bg-background">
                                            {blockedDates.length === 0 && (
                                                <span className="text-muted-foreground text-sm">
                                                    No blocked days.
                                                </span>
                                            )}
                                            {blockedDates.map((date, index) => (
                                                <Badge
                                                    key={index}
                                                    variant="destructive"
                                                    className="flex items-center gap-1"
                                                >
                                                    {date.toLocaleDateString()}
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-4 w-4 p-0 text-destructive-foreground hover:bg-destructive-foreground/20"
                                                        onClick={() =>
                                                            toggleBlockedDay(
                                                                date
                                                            )
                                                        }
                                                    >
                                                        &times;
                                                    </Button>
                                                </Badge>
                                            ))}
                                        </div>
                                        <Button
                                            variant="outline"
                                            onClick={() =>
                                                toggleBlockedDay(new Date())
                                            }
                                        >
                                            Toggle Today as Blocked
                                        </Button>
                                    </div>
                                    <Button className="w-full mt-4">
                                        <Save className="h-4 w-4 mr-2" /> Save
                                        Slot Configuration
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="list">
                    <Card>
                        <CardHeader>
                            <CardTitle>All Available Trek Slots</CardTitle>
                            <CardDescription>
                                View and manage all your active trek slots.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>TBR ID</TableHead>
                                        <TableHead>Service Name</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>
                                            Slots (Booked/Total)
                                        </TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="w-[50px] text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {activeBatchListings.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={6}
                                                className="text-center text-muted-foreground py-8"
                                            >
                                                No active trek slots found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        activeBatchListings.map((batch) => (
                                            <TableRow
                                                key={batch.id}
                                                className="table-row-hover"
                                            >
                                                <TableCell className="font-medium">
                                                    {batch.tbr_id ? (
                                                        <Badge variant="outline" className="font-mono bg-purple-100 text-purple-700">
                                                            {batch.tbr_id}
                                                        </Badge>
                                                    ) : (
                                                        <span className="text-gray-400">N/A</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {batch.trekTitle}
                                                </TableCell>
                                                <TableCell>
                                                    {batch.start_date
                                                        ? formatDateDDMMYYYY(
                                                              batch.start_date
                                                          )
                                                        : "Not set"}
                                                </TableCell>
                                                <TableCell>
                                                    {batch.booked_slots || 0}/
                                                    {batch.capacity || 0}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Badge
                                                            variant={
                                                                batch.trekStatus ===
                                                                "active"
                                                                    ? "default"
                                                                    : "secondary"
                                                            }
                                                        >
                                                            {batch.trekStatus}
                                                        </Badge>
                                                        <Switch
                                                            checked={
                                                                batch.trekStatus ===
                                                                "active"
                                                            }
                                                            onCheckedChange={() => {
                                                                // Handle status toggle
                                                                toast.info(
                                                                    "Status toggle functionality to be implemented"
                                                                );
                                                            }}
                                                            aria-label={`Toggle status for ${batch.trekTitle}`}
                                                        />
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger
                                                            asChild
                                                        >
                                                            <Button
                                                                aria-haspopup="true"
                                                                size="icon"
                                                                variant="ghost"
                                                            >
                                                                <MoreHorizontal className="h-4 w-4" />
                                                                <span className="sr-only">
                                                                    Toggle menu
                                                                </span>
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem
                                                                onClick={() =>
                                                                    toast.info(
                                                                        "Edit functionality to be implemented"
                                                                    )
                                                                }
                                                            >
                                                                <Edit className="h-4 w-4 mr-2" />{" "}
                                                                Edit Slot
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() =>
                                                                    toast.info(
                                                                        "Hold/Stop functionality to be implemented"
                                                                    )
                                                                }
                                                            >
                                                                <PauseCircle className="h-4 w-4 mr-2" />{" "}
                                                                Request
                                                                Hold/Stop
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="hold-request">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Hold Service Request</CardTitle>
                                    <CardDescription>
                                        Request a temporary pause on your trek
                                        services for admin review.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Alert variant="default" className="mb-4">
                                        <Info className="h-4 w-4" />
                                        <AlertTitle>Heads Up!</AlertTitle>
                                        <AlertDescription>
                                            ⚠️ All hold requests are reviewed by
                                            admin manually. Expect a reply
                                            within 24h.
                                        </AlertDescription>
                                    </Alert>

                                    <form
                                        onSubmit={handleHoldRequestSubmit}
                                        className="space-y-6"
                                    >
                                        {/* Hold Type Selection */}
                                        <div className="space-y-2">
                                            <Label>Hold Type</Label>
                                            <Tabs
                                                value={holdType}
                                                onValueChange={setHoldType}
                                            >
                                                <TabsList className="grid w-full grid-cols-2">
                                                    <TabsTrigger value="all">
                                                        Hold All Trek Services
                                                    </TabsTrigger>
                                                    <TabsTrigger value="specific">
                                                        Hold Specific Trek(s)
                                                    </TabsTrigger>
                                                </TabsList>
                                            </Tabs>
                                        </div>

                                        {/* Date Range Picker */}
                                        <div className="space-y-2">
                                            <Label htmlFor="hold-date-range-picker">
                                                From Date - To Date
                                            </Label>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <Button
                                                        id="hold-date-range-picker"
                                                        variant={"outline"}
                                                        className={cn(
                                                            "w-full justify-start text-left font-normal",
                                                            !holdDateRange?.from &&
                                                                "text-muted-foreground"
                                                        )}
                                                    >
                                                        <CalendarIcon2 className="mr-2 h-4 w-4" />
                                                        {holdDateRange?.from ? (
                                                            holdDateRange.to ? (
                                                                <>
                                                                    {format(
                                                                        holdDateRange.from,
                                                                        "LLL dd, y"
                                                                    )}{" "}
                                                                    -{" "}
                                                                    {format(
                                                                        holdDateRange.to,
                                                                        "LLL dd, y"
                                                                    )}
                                                                </>
                                                            ) : (
                                                                format(
                                                                    holdDateRange.from,
                                                                    "LLL dd, y"
                                                                )
                                                            )
                                                        ) : (
                                                            <span>
                                                                Pick a date
                                                                range
                                                            </span>
                                                        )}
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent
                                                    className="w-auto p-0"
                                                    align="start"
                                                >
                                                    <Calendar
                                                        initialFocus
                                                        mode="range"
                                                        defaultMonth={
                                                            holdDateRange?.from
                                                        }
                                                        selected={holdDateRange}
                                                        onSelect={
                                                            setHoldDateRange
                                                        }
                                                        numberOfMonths={2}
                                                        disabled={(date) =>
                                                            date < today
                                                        }
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                            <p className="text-sm text-muted-foreground">
                                                You cannot request a hold on
                                                current or past trek days.
                                            </p>
                                        </div>

                                        {/* Reason Field */}
                                        <div className="space-y-2">
                                            <Label htmlFor="reason">
                                                Reason for Hold
                                            </Label>
                                            <Textarea
                                                id="reason"
                                                placeholder="e.g., Due to unforeseen weather conditions, we need to temporarily pause services..."
                                                value={reason}
                                                onChange={(e) =>
                                                    setReason(e.target.value)
                                                }
                                                rows={5}
                                                minLength={15}
                                                required
                                            />
                                            <p className="text-sm text-muted-foreground">
                                                Minimum 15 characters.
                                            </p>
                                        </div>

                                        {/* Specific Treks Selection (Conditional) */}
                                        {holdType === "specific" && (
                                            <div className="space-y-2">
                                                <Label htmlFor="specific-treks-select">
                                                    Active Trek Titles
                                                </Label>
                                                <TrekSelect
                                                    id="specific-treks-select"
                                                    options={activeTrekOptions}
                                                    selected={selectedTreks}
                                                    onSelect={setSelectedTreks}
                                                    placeholder="Select active treks..."
                                                />
                                            </div>
                                        )}

                                        <Button
                                            type="submit"
                                            className="w-full"
                                            disabled={isSubmittingHoldRequest}
                                        >
                                            {isSubmittingHoldRequest
                                                ? "Submitting Request..."
                                                : "Submit Request"}
                                        </Button>
                                    </form>
                                </CardContent>
                            </Card>

                            {/* Hold Requests Status */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Hold Requests Status</CardTitle>
                                    <CardDescription>
                                        Track the status of your service hold
                                        requests.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {holdRequestsLoading ? (
                                        <div className="flex justify-center items-center py-8">
                                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                                        </div>
                                    ) : holdRequests.length === 0 ? (
                                        <div className="rounded-lg border bg-muted/50 p-8 text-center">
                                            <h3 className="text-lg font-medium">
                                                No Hold Requests
                                            </h3>
                                            <p className="mt-2 text-sm text-muted-foreground">
                                                You haven't submitted any hold
                                                requests yet.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {holdRequests.map((request) => (
                                                <div
                                                    key={request.id}
                                                    className="flex items-center justify-between p-4 border rounded-lg"
                                                >
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <Badge
                                                                variant={getStatusBadgeVariant(
                                                                    request.status
                                                                )}
                                                            >
                                                                {request.status
                                                                    .charAt(0)
                                                                    .toUpperCase() +
                                                                    request.status.slice(
                                                                        1
                                                                    )}
                                                            </Badge>
                                                            <span className="text-sm text-muted-foreground">
                                                                #{request.id}
                                                            </span>
                                                        </div>
                                                        <div className="space-y-1">
                                                            <p className="text-sm font-medium">
                                                                {(() => {
                                                                    let trekIds =
                                                                        request.trek_ids;
                                                                    // Handle case where trek_ids might be a JSON string
                                                                    if (
                                                                        typeof trekIds ===
                                                                        "string"
                                                                    ) {
                                                                        try {
                                                                            trekIds =
                                                                                JSON.parse(
                                                                                    trekIds
                                                                                );
                                                                        } catch (e) {
                                                                            trekIds =
                                                                                null;
                                                                        }
                                                                    }

                                                                    if (
                                                                        trekIds &&
                                                                        Array.isArray(
                                                                            trekIds
                                                                        ) &&
                                                                        trekIds.length >
                                                                            0
                                                                    ) {
                                                                        return `${trekIds.length} Trek(s)`;
                                                                    } else if (
                                                                        trekIds &&
                                                                        !Array.isArray(
                                                                            trekIds
                                                                        )
                                                                    ) {
                                                                        return "1 Trek";
                                                                    } else {
                                                                        return "All Treks";
                                                                    }
                                                                })()}
                                                            </p>
                                                            <p className="text-sm text-muted-foreground">
                                                                Period:{" "}
                                                                {formatDateDDMMYYYY(
                                                                    request.hold_start_date
                                                                )}{" "}
                                                                -{" "}
                                                                {formatDateDDMMYYYY(
                                                                    request.hold_end_date
                                                                )}
                                                            </p>
                                                            <p className="text-sm text-muted-foreground">
                                                                Batches:{" "}
                                                                {request.batch_ids
                                                                    ? request
                                                                          .batch_ids
                                                                          .length
                                                                    : 0}{" "}
                                                                affected
                                                            </p>
                                                            <p className="text-sm text-muted-foreground">
                                                                Expires:{" "}
                                                                {formatDateDDMMYYYY(
                                                                    request.expires_at
                                                                )}
                                                            </p>
                                                            {request.reason && (
                                                                <p className="text-sm text-muted-foreground mt-2">
                                                                    {
                                                                        request.reason
                                                                    }
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        {request.status ===
                                                            "pending" && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() =>
                                                                    handleCancelHoldRequest(
                                                                        request.id
                                                                    )
                                                                }
                                                            >
                                                                Cancel
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Upcoming Treks Panel (Read-Only) */}
                        <div className="lg:col-span-1">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Your Upcoming Treks</CardTitle>
                                    <CardDescription>
                                        A quick overview of your active treks.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {activeBatchListings.length === 0 ? (
                                        <p className="text-muted-foreground text-sm">
                                            No upcoming treks found.
                                        </p>
                                    ) : (
                                        <ul className="space-y-3">
                                            {activeBatchListings
                                                .slice(0, 5)
                                                .map((batch) => (
                                                    <li
                                                        key={batch.id}
                                                        className="flex flex-col text-sm"
                                                    >
                                                        <span className="font-medium">
                                                            {batch.trekTitle}
                                                        </span>
                                                        <span className="text-muted-foreground">
                                                            {batch.start_date
                                                                ? formatDateDDMMYYYY(
                                                                      batch.start_date
                                                                  )
                                                                : "Date not set"}{" "}
                                                            (
                                                            {batch.booked_slots ||
                                                                0}
                                                            /
                                                            {batch.capacity ||
                                                                0}{" "}
                                                            booked)
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            TBR ID:{" "}
                                                            {batch.tbr_id ||
                                                                "N/A"}
                                                        </span>
                                                    </li>
                                                ))}
                                        </ul>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default SlotManagement;
