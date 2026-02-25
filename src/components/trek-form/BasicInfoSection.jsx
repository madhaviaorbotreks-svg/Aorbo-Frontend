import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, } from "@/components/ui/form";
import {
    Loader2,
    MapPin,
    User,
    UserCheck,
    Search,
    ChevronDown,
    X,
    Plus, AlertCircle, Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTrekForm } from "@/contexts/TrekFormContext";
import { useTrekFormValidation } from "@/hooks/useTrekFormValidation";
import { apiVendor } from "@/lib/api";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

// Simple debounce utility
const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(null, args), delay);
    };
};

// Validation schema for captain form
const captainSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email"),
    phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
});

const BasicInfoSection = () => {
    const { formData, updateField, validationErrors } = useTrekForm();
    const { validateTitle, validateDescription } = useTrekFormValidation();

    // Local state
    const [destinationSuggestions, setDestinationSuggestions] = useState([]);
    const [destinationLoading, setDestinationLoading] = useState(false);
    const [captains, setCaptains] = useState([]);
    const [citySearchTerm, setCitySearchTerm] = useState("");
    const [showCityDropdown, setShowCityDropdown] = useState(false);
    const [citySearchResults, setCitySearchResults] = useState([]);
    const [selectedCitiesData, setSelectedCitiesData] = useState([]);
    const [cities, setCities] = useState([]);
    const [citiesLoading, setCitiesLoading] = useState(true);
    // Captain dialog state
    const [isCreateCaptainDialogOpen, setIsCreateCaptainDialogOpen] = useState(false);
    const [isSubmittingCaptain, setIsSubmittingCaptain] = useState(false);
    // Pickup point functionality
    const [showPickupPointModal, setShowPickupPointModal] = useState(false);
    const [selectedCityForPickup, setSelectedCityForPickup] = useState(null);
    const [newPickupPoint, setNewPickupPoint] = useState("");
    const [pickupPointSearchTerm, setPickupPointSearchTerm] = useState("");
    const [pickupPointSearchResults, setPickupPointSearchResults] = useState([]);
    const [showPickupPointDropdown, setShowPickupPointDropdown] = useState(false);

    // Add new city modal states
    const [showAddCityModal, setShowAddCityModal] = useState(false);
    const [newCityName, setNewCityName] = useState("");
    const [selectedStateId, setSelectedStateId] = useState("");
    const [availableStates, setAvailableStates] = useState([]);
    const [statesLoading, setStatesLoading] = useState(false);
    const [newStateRequest, setNewStateRequest] = useState("");
    const [showNewStateRequest, setShowNewStateRequest] = useState(false);
    const [stateValidation, setStateValidation] = useState({
        isValid: null,
        message: "",
        isChecking: false,
    });

    // Captain form setup
    const captainForm = useForm({
        resolver: zodResolver(captainSchema),
        defaultValues: {
            name: "",
            email: "",
            phone: "",
        },
    });

    // Fetch captains and cities on component mount
    useEffect(() => {
        const fetchCaptains = async () => {
            try {
                const response = await apiVendor.getTrekCaptains();
                const activeCaptains = Array.isArray(response.data)
                    ? response.data.filter((captain) => captain.is_active !== false)
                    : [];
                setCaptains(activeCaptains);
            } catch (error) {
                console.error("Error fetching captains:", error);
            }
        };

        const fetchCities = async () => {
            try {
                setCitiesLoading(true);
                const response = await apiVendor.getCities();
                if (response.success && response.data) {
                    setCities(response.data.cities || []);
                }
            } catch (error) {
            } finally {
                setCitiesLoading(false);
            }
        };

        fetchCaptains();
        fetchCities();
        fetchStates();
    }, []);

    const fetchStates = async () => {
        try {
            setStatesLoading(true);
            const response = await apiVendor.getStates();
            if (response.success && response.data) {
                setAvailableStates(response.data || []);
            }
        } catch (error) {
        } finally {
            setStatesLoading(false);
        }
    };

    // City search functionality
    useEffect(() => {
        const searchCities = async () => {
            if (!citySearchTerm.trim()) {
                setCitySearchResults([]);
                setShowCityDropdown(false);
                return;
            }

            if (citySearchTerm.length >= 2) {
                try {
                    const response = await apiVendor.searchCities(
                        citySearchTerm,
                        10
                    );

                    if (response.success && response.data) {
                        const selectedCityIds = formData.selectedCities || [];
                        const filteredCities = response.data.cities.filter(
                            (city) => !selectedCityIds.includes(city.id)
                        );

                        setCitySearchResults(filteredCities.slice(0, 5));
                        setShowCityDropdown(true);
                    } else {
                        setCitySearchResults([]);
                        setShowCityDropdown(false);
                    }
                } catch (error) {
                    setCitySearchResults([]);
                    setShowCityDropdown(false);
                }
            } else {
                setCitySearchResults([]);
            }
        };

        const debounceTimer = setTimeout(searchCities, 300);
        return () => clearTimeout(debounceTimer);
    }, [citySearchTerm, formData.selectedCities]);

    // Handle click outside for city dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!event.target.closest(".city-search-container")) {
                setShowCityDropdown(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    // Handle pickup point search (debounced)
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            searchPickupPoints(pickupPointSearchTerm);
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [pickupPointSearchTerm, selectedCityForPickup]);

    // Handle click outside for pickup point dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                showPickupPointDropdown &&
                !event.target.closest(".pickup-point-search-container")
            ) {
                setShowPickupPointDropdown(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showPickupPointDropdown]);

    // Handle captain creation
    const handleCreateCaptain = async (data) => {
        try {
            setIsSubmittingCaptain(true);
            const response = await apiVendor.createTrekCaptain(data);
            if (response.success) {
                toast.success("Captain created successfully!");
                setIsCreateCaptainDialogOpen(false);
                captainForm.reset();
                const captainsResponse = await apiVendor.getTrekCaptains();
                const activeCaptains = Array.isArray(captainsResponse.data)
                    ? captainsResponse.data.filter((captain) => captain.is_active !== false)
                    : [];
                setCaptains(activeCaptains);
            } else {
                toast.error(response.message || "Failed to create captain");
            }
        } catch (error) {
            console.error("Error creating captain:", error);
            toast.error("Failed to create captain: " + error.message);
        } finally {
            setIsSubmittingCaptain(false);
        }
    };

    // Handle destination search
    const searchDestinations = async (searchTerm) => {
        if (!searchTerm || searchTerm.length < 2) {
            setDestinationSuggestions([]);
            return;
        }

        try {
            setDestinationLoading(true);
            const response = await apiVendor.searchDestinations(searchTerm, 10);
            if (response.success) {
                setDestinationSuggestions(response.data.destinations || []);
            } else {
                setDestinationSuggestions([]);
            }
        } catch (error) {
            console.error("Error searching destinations:", error);
            setDestinationSuggestions([]);
        } finally {
            setDestinationLoading(false);
        }
    };

    // Handle destination selection
    const handleDestinationSelect = (destination) => {
        updateField("destination", destination.name);
        updateField("destination_id", destination.id);
        setDestinationSuggestions([]);
    };

    // Handle input changes with validation
    const handleInputChange = (field, value) => {
        let validatedValue = value;

        if (field === "title") {
            if (value && !/^[a-zA-Z0-9\s\-_.,!?()]+$/.test(value)) {
                validatedValue = value.replace(/[^a-zA-Z0-9\s\-_.,!?()]/g, "");
            }
        } else if (field === "short_description") {
            if (value && value.length > 200) {
                validatedValue = value.substring(0, 200);
            }
        }

        updateField(field, validatedValue);
    };

    // Handle destination input change
    const handleDestinationChange = (value) => {
        updateField("destination", value);
        if (value !== formData.destination) {
            updateField("destination_id", "");
            searchDestinations(value);
        }
    };

    // Handle city checkbox change
    const handleCityCheckboxChange = (city, checked) => {
        if (checked) {
            if ((formData.selectedCities?.length || 0) >= 5) {
                toast.error(
                    "Maximum 5 cities can be selected (1 mandatory + 4 optional)"
                );
                return;
            }
            const updatedCityIds = [
                ...(formData.selectedCities || []),
                city.id,
            ];
            const updatedCitiesData = [...selectedCitiesData, city];

            updateField("selectedCities", updatedCityIds);
            updateField("selectedCitiesData", updatedCitiesData);
            updateField("city_ids", updatedCityIds);
            setSelectedCitiesData(updatedCitiesData);
        } else {
            if ((formData.selectedCities?.length || 0) <= 1) {
                return;
            }
            const updatedCityIds = (formData.selectedCities || []).filter(
                (id) => id !== city.id
            );
            const updatedCitiesData = selectedCitiesData.filter(
                (c) => c.id !== city.id
            );

            const updatedBoardingPoints = (
                formData.selectedBoardingPoints || []
            ).filter((bp) => bp.cityId !== city.id);

            updateField("selectedCities", updatedCityIds);
            updateField("selectedCitiesData", updatedCitiesData);
            updateField("city_ids", updatedCityIds);
            updateField("selectedBoardingPoints", updatedBoardingPoints);
            setSelectedCitiesData(updatedCitiesData);

            if (
                updatedBoardingPoints.length <
                (formData.selectedBoardingPoints || []).length
            ) {
                toast.info("Stage 1 boarding point cleared (city removed)");
            }
        }
    };

    // Handle city selection from search
    const handleCitySelect = (city) => {
        if ((formData.selectedCities?.length || 0) >= 5) {
            return;
        }
        const updatedCityIds = [...(formData.selectedCities || []), city.id];
        const updatedCitiesData = [...selectedCitiesData, city];

        updateField("selectedCities", updatedCityIds);
        updateField("selectedCitiesData", updatedCitiesData);
        updateField("city_ids", updatedCityIds);
        setSelectedCitiesData(updatedCitiesData);
        setCitySearchTerm("");
        setShowCityDropdown(false);
    };

    // Handle city removal from badges
    const handleCityRemove = (cityId) => {
        const updatedCityIds = (formData.selectedCities || []).filter(
            (id) => id !== cityId
        );
        const updatedCitiesData = selectedCitiesData.filter(
            (city) => city.id !== cityId
        );

        updateField("selectedCities", updatedCityIds);
        updateField("selectedCitiesData", updatedCitiesData);
        updateField("city_ids", updatedCityIds);
        setSelectedCitiesData(updatedCitiesData);
    };

    // Handle add new city - open modal
    const handleAddNewCity = () => {
        if (!citySearchTerm.trim()) return;
        setNewCityName(citySearchTerm.trim());
        setSelectedStateId("");
        setNewStateRequest("");
        setShowNewStateRequest(false);
        setShowAddCityModal(true);
        setShowCityDropdown(false);
    };

    // Real-time state validation
    const validateStateNameDebounced = React.useCallback(
        debounce(async (name) => {
            if (!name || name.trim().length < 2) {
                setStateValidation({
                    isValid: null,
                    message: "",
                    isChecking: false,
                });
                return;
            }

            setStateValidation((prev) => ({ ...prev, isChecking: true }));

            try {
                const response = await apiVendor.validateStateName(name.trim());
                if (response.success) {
                    setStateValidation({
                        isValid: response.valid,
                        message: response.message,
                        isChecking: false,
                    });
                } else {
                    setStateValidation({
                        isValid: false,
                        message: "Validation failed",
                        isChecking: false,
                    });
                }
            } catch (error) {
                setStateValidation({
                    isValid: false,
                    message: "Validation failed",
                    isChecking: false,
                });
            }
        }, 500),
        []
    );

    // Handle state name input change
    const handleStateNameChange = (value) => {
        setNewStateRequest(value);
        setStateValidation({ isValid: null, message: "", isChecking: false });
        if (value.trim().length >= 2) {
            validateStateNameDebounced(value);
        }
    };

    // Handle create new state
    const handleCreateNewState = async () => {
        if (!newStateRequest.trim()) {
            toast.error("State name is required");
            return;
        }

        if (stateValidation.isValid === false) {
            toast.error(stateValidation.message);
            return;
        }

        try {
            const response = await apiVendor.createState({
                name: newStateRequest.trim(),
            });

            if (response.success && response.data) {
                const newState = response.data;
                toast.success(`State '${newState.name}' created successfully!`);

                const statesResponse = await apiVendor.getStates();
                if (statesResponse.success && statesResponse.data) {
                    setAvailableStates(statesResponse.data || []);
                    setSelectedStateId(newState.id.toString());
                    setShowNewStateRequest(false);
                    setNewStateRequest("");
                    setStateValidation({
                        isValid: null,
                        message: "",
                        isChecking: false,
                    });
                }
            } else {
                toast.error(`Failed to create state: ${response.message}`);
            }
        } catch (error) {
            toast.error(`Error creating state: ${error.message}`);
        }
    };

    // Handle create new city from modal
    const handleCreateNewCity = async () => {
        if (!newCityName.trim() || !selectedStateId) {
            return;
        }

        if (selectedStateId === "request-new") {
            if (!newStateRequest.trim()) {
                toast.error("Please enter the new state name first");
                return;
            }
            if (stateValidation.isValid === false) {
                toast.error(stateValidation.message);
                return;
            }
            await handleCreateNewState();
            return;
        }

        try {
            const response = await apiVendor.createCity({
                cityName: newCityName.trim(),
                stateId: parseInt(selectedStateId),
                isPopular: false,
            });

            if (response.success && response.data) {
                const newCity = response.data.city || response.data;

                if (!newCity || !newCity.id) {
                    throw new Error("City data missing in API response");
                }

                handleCitySelect(newCity);
                toast.success(
                    `City '${newCity.cityName || newCity.name || ""}' created successfully.`
                );
                setShowAddCityModal(false);
                setCitySearchTerm("");
                const citiesResponse = await apiVendor.getCities();
                if (citiesResponse.success && citiesResponse.data) {
                    setCities(citiesResponse.data.cities || []);
                }
            } else {
                toast.error(`Failed to create city: ${response.message}`);
            }
        } catch (error) {
            toast.error(`Error creating city: ${error.message}`);
        }
    };

    // Handle state selection change
    const handleStateChange = (stateId) => {
        setSelectedStateId(stateId);
        if (stateId === "request-new") {
            setShowNewStateRequest(true);
        } else {
            setShowNewStateRequest(false);
        }
    };

    // Pickup point functionality
    const handleAddPickupPoint = (city) => {
        setSelectedCityForPickup(city);
        setNewPickupPoint("");
        setPickupPointSearchTerm("");
        setPickupPointSearchResults([]);
        setShowPickupPointDropdown(false);
        setShowPickupPointModal(true);
    };

    const searchPickupPoints = async (searchTerm) => {
        if (!searchTerm.trim() || !selectedCityForPickup) {
            setPickupPointSearchResults([]);
            setShowPickupPointDropdown(false);
            return;
        }

        try {
            const response = await apiVendor.getBoardingPointsByCity(
                selectedCityForPickup.id
            );

            if (response.success && response.data) {
                const matchingBoardingPoints = response.data.filter((bp) =>
                    bp.name.toLowerCase().includes(searchTerm.toLowerCase())
                );

                setPickupPointSearchResults(matchingBoardingPoints);
                setShowPickupPointDropdown(matchingBoardingPoints.length > 0);
            } else {
                setPickupPointSearchResults([]);
                setShowPickupPointDropdown(false);
            }
        } catch (error) {
            setPickupPointSearchResults([]);
            setShowPickupPointDropdown(false);
        }
    };

    const handlePickupPointSelect = (boardingPoint) => {
        const newBoardingPoint = {
            id: boardingPoint.id,
            name: boardingPoint.name,
            cityId: selectedCityForPickup.id,
            cityName: selectedCityForPickup.cityName,
        };

        const currentBoardingPoints = formData.selectedBoardingPoints || [];
        const isAlreadySelected = currentBoardingPoints.some(
            (bp) =>
                bp.id === boardingPoint.id &&
                bp.cityId === selectedCityForPickup.id
        );

        if (!isAlreadySelected) {
            updateField("selectedBoardingPoints", [
                ...currentBoardingPoints,
                newBoardingPoint,
            ]);
            toast.success(`Boarding point "${boardingPoint.name}" added`);
        } else {
            toast.info("This boarding point is already selected");
        }

        setNewPickupPoint("");
        setPickupPointSearchTerm("");
        setPickupPointSearchResults([]);
        setShowPickupPointDropdown(false);
        setShowPickupPointModal(false);
        setSelectedCityForPickup(null);
    };

    const handleCreatePickupPoint = async () => {
        if (!newPickupPoint.trim()) {
            toast.error("Please enter a pickup point name");
            return;
        }

        const existingPickupPoint = pickupPointSearchResults.find(
            (bp) =>
                bp.name.toLowerCase() === newPickupPoint.trim().toLowerCase()
        );

        if (existingPickupPoint) {
            toast.error(
                `Pickup point "${newPickupPoint.trim()}" already exists for this city`
            );
            return;
        }

        try {
            const boardingPointData = {
                cityId: selectedCityForPickup.id,
                name: newPickupPoint.trim(),
            };

            const boardingPointResponse = await apiVendor.createBoardingPoint(
                boardingPointData
            );

            if (boardingPointResponse.success) {
                const newBoardingPoint = {
                    id: boardingPointResponse.data.id,
                    name: newPickupPoint.trim(),
                    cityId: selectedCityForPickup.id,
                    cityName: selectedCityForPickup.cityName,
                };

                const currentBoardingPoints =
                    formData.selectedBoardingPoints || [];
                const updatedBoardingPoints = currentBoardingPoints.filter(
                    (bp) => bp.cityId !== selectedCityForPickup.id
                );
                updatedBoardingPoints.push(newBoardingPoint);

                updateField("selectedBoardingPoints", updatedBoardingPoints);

                setShowPickupPointModal(false);
                setSelectedCityForPickup(null);
                setNewPickupPoint("");
                setPickupPointSearchTerm("");
                setPickupPointSearchResults([]);
                setShowPickupPointDropdown(false);

                toast.success(
                    `Boarding point "${newPickupPoint.trim()}" created and selected for ${
                        selectedCityForPickup.cityName
                    }`
                );
            } else {
                toast.error(
                    boardingPointResponse.message ||
                        "Failed to create boarding point"
                );
            }
        } catch (error) {
            toast.error("Error creating boarding point");
        }
    };

    // Remove boarding point for a specific city
    const handleRemoveBoardingPoint = (boardingPointId, cityId) => {
        const currentBoardingPoints = formData.selectedBoardingPoints || [];
        const updatedBoardingPoints = currentBoardingPoints.filter(
            (bp) => !(bp.id === boardingPointId && bp.cityId === cityId)
        );
        updateField("selectedBoardingPoints", updatedBoardingPoints);
        toast.success("Boarding point removed");
    };

    // Get boarding points for a specific city
    const getBoardingPointsForCity = (cityId) => {
        const boardingPoints = formData.selectedBoardingPoints || [];
        return boardingPoints.filter((bp) => bp.cityId === cityId);
    };

    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <MapPin className="h-5 w-5" />
                        Basic Information
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Trek Name */}
                    <div className="space-y-2">
                        <Label htmlFor="title">Trek Name *</Label>
                        <Input
                            id="title"
                            name="title"
                            value={formData.title || ""}
                            onChange={(e) =>
                                handleInputChange("title", e.target.value)
                            }
                            placeholder="Enter trek name"
                            className={
                                validationErrors.title ? "border-red-500" : ""
                            }
                        />
                        {validationErrors.title && (
                            <p className="text-red-500 text-xs mt-1">
                                {validationErrors.title}
                            </p>
                        )}
                    </div>

                    {/* Destination */}
                    <div className="space-y-2">
                        <Label htmlFor="destination">Destination *</Label>
                        <div className="relative">
                            <Input
                                id="destination"
                                name="destination"
                                value={formData.destination || ""}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    updateField("destination", value);
                                    if (formData.destination_id) {
                                        updateField("destination_id", "");
                                    }
                                    if (value.length >= 2) {
                                        searchDestinations(value);
                                    } else {
                                        setDestinationSuggestions([]);
                                    }
                                }}
                                onFocus={() => {
                                    if (formData.destination?.length >= 2) {
                                        searchDestinations(
                                            formData.destination
                                        );
                                    }
                                }}
                                placeholder="Start typing to search destinations..."
                                className={
                                    validationErrors.destination
                                        ? "border-red-500 pr-10"
                                        : "pr-10"
                                }
                            />
                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                {destinationLoading ? (
                                    <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                                ) : (
                                    <ChevronDown className="h-4 w-4 text-gray-400" />
                                )}
                            </div>

                            {/* Autocomplete Dropdown */}
                            {destinationSuggestions.length > 0 && (
                                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
                                    {destinationSuggestions.map((dest) => (
                                        <div
                                            key={dest.id}
                                            className="px-4 py-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                                            onClick={() => {
                                                updateField(
                                                    "destination",
                                                    dest.name
                                                );
                                                updateField(
                                                    "destination_id",
                                                    dest.id
                                                );
                                                setDestinationSuggestions([]);
                                                document
                                                    .getElementById(
                                                        "destination"
                                                    )
                                                    ?.blur();
                                            }}
                                        >
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="font-medium text-gray-900">
                                                        {dest.name}
                                                    </p>
                                                    {dest.state && (
                                                        <p className="text-sm text-gray-500">
                                                            {dest.state}
                                                        </p>
                                                    )}
                                                </div>
                                                {dest.isPopular && (
                                                    <Badge className="bg-orange-100 text-orange-800 text-xs">
                                                        Popular
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        {validationErrors.destination && (
                            <p className="text-red-500 text-xs mt-1">
                                {validationErrors.destination}
                            </p>
                        )}
                        {validationErrors.destination_id && (
                            <p className="text-red-500 text-xs mt-1">
                                {validationErrors.destination_id}
                            </p>
                        )}
                    </div>

                    {/* Assign Trek Captain */}
                    <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <UserCheck className="h-5 w-5 text-blue-600" />
                                    <div>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            Assign Trek Captain
                                            <span className="text-red-500 font-bold text-lg">*</span>
                                        </CardTitle>
                                        <p className="text-sm text-gray-600 mt-1">
                                            Select an experienced trek leader for this adventure.
                                            <span className="font-semibold"> This is required</span> before you can create the trek.
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setIsCreateCaptainDialogOpen(true)}
                                    className="border-2 border-blue-300 hover:bg-blue-100 whitespace-nowrap"
                                >
                                    <Plus className="h-4 w-4 text-blue-600 mr-2" />
                                    Add Captain
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                                    Select Trek Captain
                                    <span className="text-red-500 text-lg">*</span>
                                </Label>
                                <Select
                                    value={formData.captain_id || ""}
                                    onValueChange={(value) =>
                                        updateField("captain_id", value)
                                    }
                                >
                                    <SelectTrigger className={`mt-2 h-12 border-2 transition-colors ${
                                        validationErrors.captain_id 
                                            ? "border-red-500 bg-red-50" 
                                            : formData.captain_id 
                                            ? "border-green-500 bg-green-50" 
                                            : "border-gray-300 focus:border-blue-500"
                                    }`}>
                                        <SelectValue 
                                            placeholder={
                                                validationErrors.captain_id 
                                                    ? "🔴 Captain is required" 
                                                    : "🔍 Choose a trek captain"
                                            } 
                                        />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {captains.length > 0 ? (
                                            captains.map((captain) => (
                                                <SelectItem
                                                    key={captain.id}
                                                    value={captain.id.toString()}
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <User className="h-4 w-4" />
                                                        <span className="font-medium">{captain.name}</span>
                                                        <Badge
                                                            variant="outline"
                                                            className="text-xs ml-2"
                                                        >
                                                            {captain.email}
                                                        </Badge>
                                                    </div>
                                                </SelectItem>
                                            ))
                                        ) : (
                                            <SelectItem value="no-captains" disabled>
                                                <div className="flex items-center gap-2 text-amber-700">
                                                    <AlertCircle className="h-4 w-4" />
                                                    <span>No captains available - Please create one first</span>
                                                </div>
                                            </SelectItem>
                                        )}
                                    </SelectContent>
                                </Select>
                                {validationErrors.captain_id && (
                                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                                        <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-red-700 font-semibold text-sm">
                                                Trek Captain Required
                                            </p>
                                            <p className="text-red-600 text-xs mt-1">
                                                {validationErrors.captain_id}
                                            </p>
                                        </div>
                                    </div>
                                )}
                                {formData.captain_id && !validationErrors.captain_id && (
                                    <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                                        <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-green-700 font-semibold text-sm">
                                                Captain Selected
                                            </p>
                                            <p className="text-green-600 text-xs mt-1">
                                                {captains.find(c => c.id.toString() === formData.captain_id)?.name}
                                                {" • "}
                                                {captains.find(c => c.id.toString() === formData.captain_id)?.email}
                                            </p>
                                        </div>
                                    </div>
                                )}
                                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
                                    <p className="text-xs">
                                        <span className="font-semibold">💡 Tip:</span> Only active captains are shown. 
                                        Click "Add Captain" to create a new one if needed.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Trek Location & Coverage */}
                    <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <MapPin className="h-5 w-5 text-green-600" />
                                        Trek Location & Coverage
                                    </CardTitle>
                                    <p className="text-sm text-gray-600 mt-2">
                                        Select cities where this trek is
                                        available. Choose one boarding point per
                                        city for Stage 1: Boarding.
                                    </p>
                                </div>
                                <div className="relative city-search-container">
                                    <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2 z-10" />
                                    <Input
                                        type="text"
                                        placeholder="Search cities..."
                                        value={citySearchTerm}
                                        onChange={(e) =>
                                            setCitySearchTerm(e.target.value)
                                        }
                                        className="pl-10 pr-4 h-8 w-48 text-sm"
                                        onFocus={() =>
                                            setShowCityDropdown(true)
                                        }
                                    />
                                    {showCityDropdown && (
                                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-48 overflow-y-auto">
                                            {citySearchResults.length > 0 ? (
                                                <>
                                                    {citySearchResults.map(
                                                        (city) => (
                                                            <div
                                                                key={city.id}
                                                                className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                                onClick={() =>
                                                                    handleCitySelect(
                                                                        city
                                                                    )
                                                                }
                                                            >
                                                                {city.cityName}
                                                                {city.isPopular && (
                                                                    <Badge className="ml-2 bg-orange-100 text-orange-800 text-xs">
                                                                        Popular
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        )
                                                    )}
                                                    <div className="border-t border-gray-200">
                                                        <div
                                                            className="px-3 py-2 hover:bg-blue-50 cursor-pointer text-sm text-blue-600 font-medium"
                                                            onClick={
                                                                handleAddNewCity
                                                            }
                                                        >
                                                            ➕ Add "
                                                            {citySearchTerm}" as
                                                            new city
                                                        </div>
                                                    </div>
                                                </>
                                            ) : (
                                                citySearchTerm.trim() && (
                                                    <div className="px-3 py-2">
                                                        <div className="text-sm text-gray-500 mb-2">
                                                            No cities found for
                                                            "{citySearchTerm}"
                                                        </div>
                                                        <div
                                                            className="px-2 py-1 bg-blue-50 hover:bg-blue-100 cursor-pointer rounded text-sm text-blue-600 font-medium"
                                                            onClick={
                                                                handleAddNewCity
                                                            }
                                                        >
                                                            ➕ Add "
                                                            {citySearchTerm}" as
                                                            new city
                                                        </div>
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label className="text-sm font-semibold text-gray-700">
                                    Available Cities * (1 mandatory + 4
                                    optional)
                                </Label>

                                {/* Popular Cities Checkboxes */}
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mt-3">
                                    {!citiesLoading ? (
                                        cities
                                            .filter((city) => city.isPopular)
                                            .slice(0, 10)
                                            .map((city) => (
                                                <div
                                                    key={city.id}
                                                    className="flex items-center space-x-2"
                                                >
                                                    <Checkbox
                                                        id={`city-${city.id}`}
                                                        checked={(
                                                            formData.selectedCities ||
                                                            []
                                                        ).includes(city.id)}
                                                        disabled={
                                                            !(
                                                                formData.selectedCities ||
                                                                []
                                                            ).includes(
                                                                city.id
                                                            ) &&
                                                            (formData
                                                                .selectedCities
                                                                ?.length ||
                                                                0) >= 5
                                                        }
                                                        onCheckedChange={(
                                                            checked
                                                        ) =>
                                                            handleCityCheckboxChange(
                                                                city,
                                                                checked
                                                            )
                                                        }
                                                    />
                                                    <Label
                                                        htmlFor={`city-${city.id}`}
                                                        className={`text-sm ${
                                                            !(
                                                                formData.selectedCities ||
                                                                []
                                                            ).includes(
                                                                city.id
                                                            ) &&
                                                            (formData
                                                                .selectedCities
                                                                ?.length ||
                                                                0) >= 5
                                                                ? "cursor-not-allowed text-gray-400"
                                                                : "cursor-pointer"
                                                        }`}
                                                    >
                                                        {city.cityName}
                                                        {city.isPopular && (
                                                            <Badge className="ml-1 bg-orange-100 text-orange-800 text-xs">
                                                                Popular
                                                            </Badge>
                                                        )}
                                                    </Label>
                                                </div>
                                            ))
                                    ) : (
                                        <div className="col-span-full text-center py-4">
                                            <div className="flex items-center justify-center gap-2 text-gray-500">
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                <span className="text-sm">
                                                    Loading cities...
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Selected Cities Display */}
                                {selectedCitiesData.length > 0 && (
                                    <div className="mt-4">
                                        <h4 className="text-sm font-semibold text-gray-700 mb-2">
                                            Selected Cities (
                                            {selectedCitiesData.length}/5):
                                        </h4>
                                        <div className="space-y-4">
                                            {selectedCitiesData.map((city) => {
                                                const cityBoardingPoints =
                                                    getBoardingPointsForCity(
                                                        city.id
                                                    );
                                                return (
                                                    <div
                                                        key={city.id}
                                                        className="bg-green-50 border border-green-200 rounded-lg p-3"
                                                    >
                                                        {/* City Header */}
                                                        <div className="flex items-center space-x-2 mb-2">
                                                            <Checkbox
                                                                checked={true}
                                                                disabled={
                                                                    (formData
                                                                        .selectedCities
                                                                        ?.length ||
                                                                        0) <= 1
                                                                }
                                                                onCheckedChange={(
                                                                    checked
                                                                ) =>
                                                                    handleCityCheckboxChange(
                                                                        city,
                                                                        checked
                                                                    )
                                                                }
                                                            />
                                                            <Label className="text-sm cursor-pointer flex-1 font-semibold">
                                                                {city.cityName}
                                                                {city.isPopular && (
                                                                    <Badge className="ml-1 bg-orange-100 text-orange-800 text-xs">
                                                                        Popular
                                                                    </Badge>
                                                                )}
                                                            </Label>
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                className="text-xs py-1 px-2 h-6"
                                                                onClick={() =>
                                                                    handleAddPickupPoint(
                                                                        city
                                                                    )
                                                                }
                                                                disabled={
                                                                    cityBoardingPoints.length >
                                                                    0
                                                                }
                                                            >
                                                                {cityBoardingPoints.length >
                                                                0
                                                                    ? "✓ Selected"
                                                                    : "+ Boarding Point"}
                                                            </Button>
                                                        </div>

                                                        {/* Boarding Points Display */}
                                                        {cityBoardingPoints.length >
                                                        0 ? (
                                                            <div className="ml-6">
                                                                <div className="flex flex-wrap gap-2">
                                                                    {cityBoardingPoints.map(
                                                                        (
                                                                            bp
                                                                        ) => (
                                                                            <Badge
                                                                                key={`${bp.id}-${bp.cityId}`}
                                                                                className="bg-orange-100 text-orange-800 text-xs flex items-center gap-1 font-medium"
                                                                            >
                                                                                {
                                                                                    bp.name
                                                                                }
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() =>
                                                                                        handleRemoveBoardingPoint(
                                                                                            bp.id,
                                                                                            bp.cityId
                                                                                        )
                                                                                    }
                                                                                    className="ml-1 hover:bg-orange-200 rounded-full p-0.5"
                                                                                >
                                                                                    <X className="h-3 w-3" />
                                                                                </button>
                                                                            </Badge>
                                                                        )
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="ml-6 text-xs text-gray-500">
                                                                No boarding
                                                                point selected
                                                                for Stage 1
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </CardContent>
            </Card>

            {/* Add Trek Captain Dialog */}
            <Dialog open={isCreateCaptainDialogOpen} onOpenChange={setIsCreateCaptainDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <UserCheck className="h-5 w-5 text-blue-600" />
                            Add New Trek Captain
                        </DialogTitle>
                    </DialogHeader>
                    <Form {...captainForm}>
                        <form
                            onSubmit={captainForm.handleSubmit(handleCreateCaptain)}
                            className="space-y-4"
                        >
                            <FormField
                                control={captainForm.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Full Name *</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="Enter captain name"
                                                {...field}
                                                disabled={isSubmittingCaptain}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={captainForm.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email Address *</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="Enter email address"
                                                type="email"
                                                {...field}
                                                disabled={isSubmittingCaptain}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={captainForm.control}
                                name="phone"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Phone Number *</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="tel"
                                                placeholder="Enter phone number"
                                                className="w-full  pr-4 py-3 bg-white border border-slate-200 
                                                            rounded-lg focus:ring-2 focus:ring-green-500 
                                                            focus:border-transparent outline-none transition-all 
                                                            font-medium text-slate-900 placeholder:text-slate-400"
                                                {...field}
                                                onChange={(e) => {
                                                    let val = e.target.value.replace(/\D/g, "");
                                                    if (val === "") {
                                                    field.onChange("");
                                                    return;
                                                    }
                                                    if (val.length === 1 && !/^[6-9]$/.test(val)) {
                                                    return;
                                                    }
                                                    if (/^[6-9]/.test(val) && val.length <= 10) {
                                                    field.onChange(val);
                                                    }
                                                }}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <DialogFooter className="gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setIsCreateCaptainDialogOpen(false);
                                        captainForm.reset();
                                    }}
                                    disabled={isSubmittingCaptain}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={isSubmittingCaptain}
                                    className="bg-blue-600 hover:bg-blue-700"
                                >
                                    {isSubmittingCaptain ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                            Creating...
                                        </>
                                    ) : (
                                        <>
                                            <Plus className="h-4 w-4 mr-2" />
                                            Create Captain
                                        </>
                                    )}
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>

            {/* Pickup Point Modal */}
            {showPickupPointModal && selectedCityForPickup && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold">
                                Select Stage 1 Boarding Point -{" "}
                                {selectedCityForPickup.cityName}
                            </h3>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setShowPickupPointModal(false)}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label
                                    htmlFor="pickup-point"
                                    className="text-sm font-medium"
                                >
                                    Stage 1 Boarding Point Name *
                                </Label>
                                <div className="relative pickup-point-search-container">
                                    <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2 z-10" />
                                    <Input
                                        id="pickup-point"
                                        type="text"
                                        placeholder="e.g., Central Station, Airport Terminal, Main Square"
                                        value={newPickupPoint}
                                        onChange={(e) => {
                                            setNewPickupPoint(e.target.value);
                                            setPickupPointSearchTerm(
                                                e.target.value
                                            );
                                        }}
                                        className="pl-10"
                                        onFocus={() =>
                                            setShowPickupPointDropdown(true)
                                        }
                                    />
                                    {showPickupPointDropdown && (
                                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-48 overflow-y-auto">
                                            {pickupPointSearchResults.length > 0
                                                ? pickupPointSearchResults.map(
                                                      (boardingPoint) => (
                                                          <div
                                                              key={
                                                                  boardingPoint.id
                                                              }
                                                              className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                              onClick={() =>
                                                                  handlePickupPointSelect(
                                                                      boardingPoint
                                                                  )
                                                              }
                                                          >
                                                              {
                                                                  boardingPoint.name
                                                              }
                                                          </div>
                                                      )
                                                  )
                                                : pickupPointSearchTerm.trim() && (
                                                      <div className="px-3 py-2 text-sm text-gray-500">
                                                          No matching pickup
                                                          points found
                                                      </div>
                                                  )}
                                        </div>
                                    )}
                                </div>
                                <p className="text-xs text-orange-600 bg-orange-50 p-2 rounded mt-1">
                                    🎯 This boarding point will be used for{" "}
                                    <strong>Stage 1: Boarding</strong>. One
                                    boarding point can be selected per city.
                                </p>
                            </div>
                        </div>

                        <div className="flex justify-end space-x-2 mt-6">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setShowPickupPointModal(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                onClick={handleCreatePickupPoint}
                                disabled={!newPickupPoint.trim()}
                            >
                                Add Pickup Point
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add New City Modal */}
            {showAddCityModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold">
                                Add New City
                            </h3>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setShowAddCityModal(false);
                                    setNewCityName("");
                                    setSelectedStateId("");
                                    setNewStateRequest("");
                                    setShowNewStateRequest(false);
                                }}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>

                        <div className="space-y-4">
                            {/* City Name */}
                            <div>
                                <Label
                                    htmlFor="new-city-name"
                                    className="text-sm font-medium"
                                >
                                    City Name *
                                </Label>
                                <Input
                                    id="new-city-name"
                                    type="text"
                                    placeholder="e.g., Mumbai, Delhi, Bangalore"
                                    value={newCityName}
                                    onChange={(e) =>
                                        setNewCityName(e.target.value)
                                    }
                                    className="mt-1"
                                />
                            </div>

                            {/* State Selection */}
                            <div>
                                <Label
                                    htmlFor="state-select"
                                    className="text-sm font-medium"
                                >
                                    Select State *
                                </Label>
                                <Select
                                    value={selectedStateId}
                                    onValueChange={handleStateChange}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="Choose a state" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {statesLoading ? (
                                            <SelectItem
                                                value="loading"
                                                disabled
                                            >
                                                Loading states...
                                            </SelectItem>
                                        ) : (
                                            <>
                                                {availableStates.map(
                                                    (state) => (
                                                        <SelectItem
                                                            key={state.id}
                                                            value={state.id.toString()}
                                                        >
                                                            {state.name}
                                                        </SelectItem>
                                                    )
                                                )}
                                                <SelectItem
                                                    value="request-new"
                                                    className="text-green-600 font-medium"
                                                >
                                                    ➕ Create New State
                                                </SelectItem>
                                            </>
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* New State Creation */}
                            {showNewStateRequest && (
                                <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                                    <Label
                                        htmlFor="new-state-request"
                                        className="text-sm font-medium text-green-800"
                                    >
                                        Create New State
                                    </Label>
                                    <Input
                                        id="new-state-request"
                                        type="text"
                                        placeholder="Enter new state name (e.g., Goa, Kerala)"
                                        value={newStateRequest}
                                        onChange={(e) =>
                                            handleStateNameChange(
                                                e.target.value
                                            )
                                        }
                                        className={`mt-1 ${
                                            stateValidation.isValid === false
                                                ? "border-red-500"
                                                : stateValidation.isValid ===
                                                  true
                                                ? "border-green-500"
                                                : ""
                                        }`}
                                    />
                                    {/* Real-time validation feedback */}
                                    {(stateValidation.isChecking ||
                                        (stateValidation.message &&
                                            stateValidation.isValid ===
                                                false)) && (
                                        <div className="mt-2 flex items-center gap-2">
                                            {stateValidation.isChecking && (
                                                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
                                            )}
                                            <p
                                                className={`text-xs ${
                                                    stateValidation.isValid ===
                                                    false
                                                        ? "text-red-600"
                                                        : "text-gray-600"
                                                }`}
                                            >
                                                {stateValidation.isChecking
                                                    ? "Checking availability..."
                                                    : stateValidation.message}
                                            </p>
                                        </div>
                                    )}
                                    <div className="flex justify-between items-center mt-2">
                                        <p className="text-xs text-green-600">
                                            ✅ The new state will be created and
                                            available immediately.
                                        </p>
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={handleCreateNewState}
                                            disabled={
                                                !newStateRequest.trim() ||
                                                stateValidation.isChecking ||
                                                stateValidation.isValid ===
                                                    false
                                            }
                                            className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-xs px-2 py-1"
                                        >
                                            {stateValidation.isChecking
                                                ? "Checking..."
                                                : "Create State"}
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {/* Info Message */}
                            <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                                <p className="text-sm text-gray-600">
                                    <strong>Note:</strong> Both new cities and
                                    states will be available immediately for
                                    your trek locations. Make sure to check for
                                    duplicates before creating.
                                </p>
                            </div>
                        </div>

                        <div className="flex justify-end space-x-2 mt-6">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setShowAddCityModal(false);
                                    setNewCityName("");
                                    setSelectedStateId("");
                                    setNewStateRequest("");
                                    setShowNewStateRequest(false);
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                onClick={handleCreateNewCity}
                                disabled={
                                    !newCityName.trim() ||
                                    !selectedStateId ||
                                    (selectedStateId === "request-new" &&
                                        (!newStateRequest.trim() ||
                                            stateValidation.isChecking ||
                                            stateValidation.isValid === false))
                                }
                                className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400"
                            >
                                {selectedStateId === "request-new"
                                    ? "Create State & City"
                                    : "Add City"}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default BasicInfoSection;
