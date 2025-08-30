import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TimePickerComponent } from '@/components/ui/time-picker';
import { 
    Route,
    MapPin, 
    ArrowLeft, 
    Train,
    AlertCircle
} from 'lucide-react';
import { useTrekForm } from '@/contexts/TrekFormContext';
import { apiVendor } from '@/lib/api';
import { toast } from 'sonner';

const TrekStagesSection = () => {
    const { formData, updateField, validationErrors } = useTrekForm();
    const [boardingPointsByCity, setBoardingPointsByCity] = useState({});
    const [loadingBoardingPoints, setLoadingBoardingPoints] = useState({});
    const [cities, setCities] = useState([]);
    const requestedCities = useRef(new Set());

    // Initialize maxStages if not set
    useEffect(() => {
        if (!formData.maxStages) {
            const boardingCount = formData.trekStages?.filter(
                (stage) => stage.type === "boarding"
            ).length || 0;
            const minStages = Math.max(3, boardingCount + 1);
            updateField('maxStages', minStages);
        }
    }, [formData.maxStages, formData.trekStages, updateField]);

    // Load cities from selected cities data
    useEffect(() => {
        if (formData.selectedCitiesData && Array.isArray(formData.selectedCitiesData)) {
            setCities(formData.selectedCitiesData);
        } else if (formData.selectedCities && Array.isArray(formData.selectedCities)) {
            // Fallback: Create city objects from selected city IDs
            const cityObjects = formData.selectedCities.map(cityId => {
                const existingCity = cities.find(c => c.id === cityId);
                return existingCity || {
                    id: cityId,
                    cityName: `City ${cityId}`,
                    name: `City ${cityId}`
                };
            });
            setCities(cityObjects);
        }
    }, [formData.selectedCitiesData, formData.selectedCities]);

    // Update stages count when called
    const updateStagesCount = (maxStages) => {
        if (!maxStages || maxStages < 1) return;
        
        const boardingCount = formData.selectedCities?.length || 0;
        const minRequired = Math.max(3, boardingCount + 1);
        
        if (maxStages < minRequired) {
            toast.error(`Minimum ${minRequired} stages required`);
            return;
        }

        // Create boarding stages for each selected city
        const boardingStages = (formData.selectedCities || []).map(cityId => {
            const existingStage = formData.trekStages?.find(
                stage => stage.type === "boarding" && stage.city_id === cityId
            );
            
            // Find city name from selectedCitiesData
            const cityData = (formData.selectedCitiesData || []).find(city => city.id === cityId);
            const cityName = cityData?.cityName || `City ${cityId}`;
            
            return existingStage || {
                type: "boarding",
                time: "",
                ampm: "AM",
                destination: "",
                transport: "",
                city_id: cityId,
                cityName: cityName
            };
        });

        // Calculate how many meeting stages we can have
        const meetingStagesCount = maxStages - boardingStages.length - 1; // -1 for return stage
        
        // Preserve existing meeting stages or create new ones
        const existingMeetingStages = formData.trekStages?.filter(
            stage => stage.type === "meeting"
        ) || [];
        
        const meetingStages = [];
        for (let i = 0; i < meetingStagesCount && i < 5; i++) {
            meetingStages.push(existingMeetingStages[i] || {
                type: "meeting",
                time: "",
                ampm: "AM",
                destination: "",
                transport: ""
            });
        }

        // Always have one return stage
        const returnStage = formData.trekStages?.find(
            stage => stage.type === "return"
        ) || {
            type: "return",
            time: "",
            ampm: "PM",
            destination: "Home Location",
            transport: ""
        };

        const newStages = [...boardingStages, ...meetingStages, returnStage];
        updateField('trekStages', newStages);
        toast.success('Stages updated successfully');
    };

    // Fetch boarding points for a specific city
    const fetchBoardingPointsForCity = async (cityId) => {
        if (loadingBoardingPoints[cityId] || boardingPointsByCity[cityId]) {
            return;
        }

        setLoadingBoardingPoints(prev => ({ ...prev, [cityId]: true }));
        
        try {
            const response = await apiVendor.getBoardingPointsByCity(cityId);
            if (response.success && response.data) {
                setBoardingPointsByCity(prev => ({
                    ...prev,
                    [cityId]: Array.isArray(response.data) ? response.data : []
                }));
            }
        } catch (error) {
            console.error('Error fetching boarding points:', error);
            setBoardingPointsByCity(prev => ({ ...prev, [cityId]: [] }));
            toast.error('Failed to load boarding points');
        } finally {
            setLoadingBoardingPoints(prev => ({ ...prev, [cityId]: false }));
        }
    };

    // Update stage time
    const updateStageTime = (stageIndex, timeData) => {
        
        if (stageIndex < 0 || !formData.trekStages || stageIndex >= formData.trekStages.length) {
            console.error('Invalid stage index:', stageIndex);
            return;
        }
        
        const stages = [...formData.trekStages];
        
        stages[stageIndex] = {
            ...stages[stageIndex],
            time: timeData.time,
            ampm: timeData.ampm
        };
        
        updateField('trekStages', stages);
    };

    // Update stage field
    const updateStageField = (stageIndex, field, value) => {
        if (stageIndex < 0 || !formData.trekStages || stageIndex >= formData.trekStages.length) {
            console.error('Invalid stage index:', stageIndex);
            return;
        }
        const stages = [...formData.trekStages];
        stages[stageIndex] = {
            ...stages[stageIndex],
            [field]: value
        };
        updateField('trekStages', stages);
    };

    // Helper functions
    const hasFieldErrors = (fieldName) => {
        return validationErrors[fieldName] && validationErrors[fieldName].length > 0;
    };

    const getFieldErrors = (fieldName) => {
        return validationErrors[fieldName] || [];
    };

    // Get status for stages section
    const getStagesStatus = () => {
        if (!formData.trekStages || formData.trekStages.length === 0) {
            return { status: 'Empty', isComplete: false };
        }

        const requiredFields = ['time', 'destination', 'transport'];
        const allStagesValid = formData.trekStages.every(stage => 
            requiredFields.every(field => stage[field] && stage[field].trim() !== '')
        );

        return {
            status: allStagesValid ? 'Complete' : 'Incomplete',
            isComplete: allStagesValid
        };
    };

    // Get stage breakdown
    const getStageBreakdown = () => {
        const boardingStages = formData.trekStages?.filter(
            (stage) => stage.type === "boarding"
        ) || [];
        const meetingStages = formData.trekStages?.filter(
            (stage) => stage.type === "meeting"
        ) || [];
        const returnStages = formData.trekStages?.filter(
            (stage) => stage.type === "return"
        ) || [];

        return {
            boarding: boardingStages.length,
            meeting: meetingStages.length, 
            return: returnStages.length,
            total: boardingStages.length + meetingStages.length + returnStages.length
        };
    };

    // Get completed stages for preview
    const getCompletedStages = () => {
        return (formData.trekStages || []).filter(stage => 
            stage.time && stage.destination && stage.transport
        );
    };

    // Format date time for display
    const formatDateTime = (time, ampm) => {
        if (!time) return "";
        const [hours, minutes] = time.split(":");
        return `${hours}:${minutes} ${ampm}`;
    };

    // Function to get transport type label
    const getTransportLabel = (transport) => {
        switch (transport) {
            case "train":
                return "Train";
            case "bus":
                return "Bus";
            case "minibus":
                return "Minibus";
            case "car":
                return "Car";
            default:
                return "";
        }
    };


    // Initialize stages if needed
    useEffect(() => {
        if (formData.selectedCities && formData.selectedCities.length > 0 && !formData.trekStages) {
            updateStagesCount(formData.maxStages || 3);
        }
    }, [formData.selectedCities]);

    // Update boarding stages when cities change
    useEffect(() => {
        if (formData.selectedCities && formData.trekStages && formData.selectedCities.length > 0) {
            const currentBoardingStages = formData.trekStages.filter(stage => stage.type === "boarding");
            const cityIds = formData.selectedCities;
            
            // Check if boarding stages need to be updated
            const needsUpdate = 
                currentBoardingStages.length !== cityIds.length ||
                !cityIds.every(cityId => currentBoardingStages.some(stage => stage.city_id === cityId));
            
            if (needsUpdate) {
                // Regenerate boarding stages while preserving existing data
                const newBoardingStages = cityIds.map(cityId => {
                    const existingStage = currentBoardingStages.find(stage => stage.city_id === cityId);
                    
                    // Find city name from selectedCitiesData
                    const cityData = (formData.selectedCitiesData || []).find(city => city.id === cityId);
                    const cityName = cityData?.cityName || `City ${cityId}`;
                    
                    return existingStage ? {
                        ...existingStage,
                        cityName: cityName // Update city name in case it changed
                    } : {
                        type: "boarding",
                        time: "",
                        ampm: "AM",
                        destination: "",
                        transport: "",
                        city_id: cityId,
                        cityName: cityName
                    };
                });

                // Keep existing meeting and return stages
                const meetingStages = formData.trekStages.filter(stage => stage.type === "meeting");
                const returnStages = formData.trekStages.filter(stage => stage.type === "return");
                
                const updatedStages = [...newBoardingStages, ...meetingStages, ...returnStages];
                updateField('trekStages', updatedStages);
            }
        }
    }, [formData.selectedCities]); // Removed formData.trekStages from dependencies

    return (
        <div className="space-y-8">
            {/* Number of Stages */}
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-6 rounded-xl border border-purple-200">
                <Label className="text-sm font-semibold text-gray-700">
                    Number of Stages (
                    {(() => {
                        const boardingCount = formData.trekStages?.filter(
                            (stage) => stage.type === "boarding"
                        ).length || 0;
                        const min = Math.max(3, boardingCount + 1);
                        return `${min}-10`;
                    })()}
                    ) - Auto-updated based on selected cities
                </Label>
                <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center gap-2">
                        <Input
                            type="number"
                            min="1"
                            max="10"
                            value={formData.maxStages || ''}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (value === "") {
                                    updateField('maxStages', "");
                                } else {
                                    const numValue = Number.parseInt(value);
                                    if (!isNaN(numValue) && numValue >= 1 && numValue <= 10) {
                                        updateField('maxStages', numValue);
                                    }
                                }
                            }}
                            onBlur={(e) => {
                                const value = e.target.value;
                                if (value === "" || isNaN(Number.parseInt(value))) {
                                    const boardingCount = formData.trekStages?.filter(
                                        (stage) => stage.type === "boarding"
                                    ).length || 0;
                                    const minStages = Math.max(3, boardingCount + 1);
                                    updateField('maxStages', minStages);
                                }
                            }}
                            className={`w-20 h-10 border-2 focus:border-purple-500 ${
                                hasFieldErrors("maxStages") ? "border-red-500" : ""
                            }`}
                        />
                    </div>
                    <Button
                        type="button"
                        onClick={() => updateStagesCount(formData.maxStages)}
                        className="bg-purple-600 hover:bg-purple-700"
                    >
                        Update Stages
                    </Button>
                </div>
                {/* Stage Breakdown */}
                <div className="mt-3 text-xs text-gray-600">
                    {(() => {
                        const breakdown = getStageBreakdown();
                        const breakdownKey = formData.trekStages?.length + breakdown.total;
                        return (
                            <div key={breakdownKey} className="flex gap-4">
                                <span>Boarding: {breakdown.boarding}</span>
                                <span>Meeting: {breakdown.meeting}</span>
                                <span>Return: {breakdown.return}</span>
                                <span className="font-semibold">Total: {breakdown.total}</span>
                            </div>
                        );
                    })()}
                </div>
                <div className="mt-2 text-xs text-gray-500">
                    💡 Boarding points are automatically created for each selected city with
                    Time and Transportation fields. Select one boarding point per city
                    from the dropdown. Meeting and return stages are shown separately.
                </div>
                {hasFieldErrors("maxStages") && (
                    <div className="mt-2">
                        {getFieldErrors("maxStages").map((error, index) => (
                            <p key={index} className="text-sm text-red-600">
                                {error}
                            </p>
                        ))}
                    </div>
                )}
            </div>

            {/* Trek Stages */}
            <div className="space-y-6">
                <p className="text-sm text-gray-500">
                    * Dates are auto-generated from the scheduling system.
                </p>
                {hasFieldErrors("trekStages") && (
                    <Alert className="border-red-200 bg-red-50">
                        <AlertCircle className="h-4 w-4 text-red-600" />
                        <AlertDescription className="text-red-800">
                            {getFieldErrors("trekStages").map((error, index) => (
                                <p key={index}>{error}</p>
                            ))}
                        </AlertDescription>
                    </Alert>
                )}

                {/* Boarding Points Section */}
                {(() => {
                    // Get boarding stages with their original indices
                    const boardingStagesWithIndex = [];
                    formData.trekStages?.forEach((stage, originalIndex) => {
                        if (stage.type === "boarding") {
                            boardingStagesWithIndex.push({ stage, originalIndex });
                        }
                    });
                    
                    if (boardingStagesWithIndex.length > 0) {
                        return (
                            <div className="space-y-4 border-2 border-blue-300 rounded-lg p-6 bg-gradient-to-br from-blue-50 to-indigo-50">
                                <div className="flex items-center gap-2">
                                    <Train className="h-5 w-5 text-blue-600" />
                                    <h3 className="text-lg font-semibold text-gray-800">
                                        Stage 1: Boarding Points
                                    </h3>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {boardingStagesWithIndex.map(({ stage, originalIndex }, index) => {
                                        const stageIndex = originalIndex;
                                        return (
                                            <Card
                                                key={`boarding-${stage.city_id}-${index}`}
                                                className="border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50"
                                            >
                                                <CardHeader className="pb-3">
                                                    <CardTitle className="text-md flex items-center gap-2">
                                                        <MapPin className="h-4 w-4 text-blue-600" />
                                                        {stage.cityName || cities.find(c => c.id == stage.city_id)?.cityName || `City ${stage.city_id || index + 1}`}
                                                    </CardTitle>
                                                </CardHeader>
                                                <CardContent className="space-y-4">
                                                    {/* Time */}
                                                    <div>
                                                        <Label className="text-sm font-medium">
                                                            Time
                                                        </Label>
                                                        <div className="mt-1">
                                                            <div className="flex gap-2">
                                                                {/* Hour */}
                                                                <select
                                                                    value={stage.time ? stage.time.split(':')[0] || '' : ''}
                                                                    onChange={(e) => {
                                                                        const currentMinute = stage.time ? stage.time.split(':')[1] || '00' : '00';
                                                                        updateStageTime(stageIndex, {
                                                                            time: `${e.target.value}:${currentMinute}`,
                                                                            ampm: stage.ampm || "AM"
                                                                        });
                                                                    }}
                                                                    className="px-2 py-2 border rounded w-16 text-center"
                                                                >
                                                                    <option value="">Hr</option>
                                                                    {Array.from({ length: 12 }, (_, i) => {
                                                                        const hour = (i + 1).toString().padStart(2, '0');
                                                                        return <option key={hour} value={hour}>{hour}</option>
                                                                    })}
                                                                </select>
                                                                
                                                                {/* Minute */}
                                                                <select
                                                                    value={stage.time ? stage.time.split(':')[1] || '' : ''}
                                                                    onChange={(e) => {
                                                                        const currentHour = stage.time ? stage.time.split(':')[0] || '01' : '01';
                                                                        updateStageTime(stageIndex, {
                                                                            time: `${currentHour}:${e.target.value}`,
                                                                            ampm: stage.ampm || "AM"
                                                                        });
                                                                    }}
                                                                    className="px-2 py-2 border rounded w-16 text-center"
                                                                >
                                                                    <option value="">Min</option>
                                                                    {Array.from({ length: 60 }, (_, i) => {
                                                                        const minute = i.toString().padStart(2, '0');
                                                                        return <option key={minute} value={minute}>{minute}</option>
                                                                    })}
                                                                </select>
                                                                
                                                                {/* AM/PM */}
                                                                <select
                                                                    value={stage.ampm || "AM"}
                                                                    onChange={(e) => {
                                                                        updateStageTime(stageIndex, {
                                                                            time: stage.time || "",
                                                                            ampm: e.target.value
                                                                        });
                                                                    }}
                                                                    className="px-2 py-2 border rounded w-16 text-center"
                                                                >
                                                                    <option value="AM">AM</option>
                                                                    <option value="PM">PM</option>
                                                                </select>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {/* Boarding Points */}
                                                    <div>
                                                        <div>
                                                            <Label className="text-sm font-medium">
                                                                Boarding Points
                                                            </Label>
                                                        </div>
                                                        <div className="mt-1">
                                                            {(() => {
                                                                // Find the city for this stage
                                                                const city = cities.find(
                                                                    (c) => c.id == stage.city_id
                                                                );

                                                                // Get boarding points for this city
                                                                const boardingPoints =
                                                                    boardingPointsByCity[stage.city_id] || [];
                                                                const isLoading =
                                                                    loadingBoardingPoints[stage.city_id] || false;
                                                                

                                                                // Trigger boarding points fetch if not already loaded
                                                                if (
                                                                    stage.city_id &&
                                                                    !boardingPointsByCity[stage.city_id] &&
                                                                    !isLoading &&
                                                                    !requestedCities.current.has(stage.city_id)
                                                                ) {
                                                                    requestedCities.current.add(stage.city_id);
                                                                    // Use setTimeout to avoid calling during render
                                                                    setTimeout(() => {
                                                                        fetchBoardingPointsForCity(stage.city_id);
                                                                    }, 0);
                                                                }

                                                                if (isLoading) {
                                                                    return (
                                                                        <div className="text-sm text-gray-500 italic">
                                                                            Loading boarding points...
                                                                        </div>
                                                                    );
                                                                }

                                                                return (
                                                                    <Select
                                                                        value={(() => {
                                                                            // Find the boarding point that matches the current destination
                                                                            const matchingBp = boardingPoints.find(bp => bp.name === stage.destination);
                                                                            return matchingBp ? matchingBp.id.toString() : "";
                                                                        })()}
                                                                        onValueChange={(value) => {
                                                                            // Find the boarding point by ID
                                                                            const selectedBp = boardingPoints.find(bp => bp.id === parseInt(value));
                                                                            if (selectedBp) {
                                                                                // Store both the ID and name
                                                                                updateStageField(stageIndex, "boarding_point_id", selectedBp.id);
                                                                                updateStageField(stageIndex, "destination", selectedBp.name);
                                                                            }
                                                                        }}
                                                                    >
                                                                        <SelectTrigger className="mt-1 border-2 focus:border-blue-500">
                                                                            <SelectValue placeholder={`Select boarding point for ${stage.cityName || city?.cityName || "this city"}`} />
                                                                        </SelectTrigger>
                                                                        <SelectContent>
                                                                            {boardingPoints
                                                                                .filter(
                                                                                    (bp) =>
                                                                                        bp.name &&
                                                                                        bp.name.trim() !== ""
                                                                                )
                                                                                .map((bp, bpIndex) => (
                                                                                    <SelectItem
                                                                                        key={`${
                                                                                            stage.city_id || "unknown"
                                                                                        }-${bp.id}-${bpIndex}`}
                                                                                        value={bp.id.toString()}
                                                                                    >
                                                                                        📍 {bp.name}
                                                                                    </SelectItem>
                                                                                ))}
                                                                        </SelectContent>
                                                                    </Select>
                                                                );
                                                            })()}
                                                        </div>
                                                    </div>
                                                    {/* Transportation */}
                                                    <div>
                                                        <Label className="text-sm font-medium">
                                                            Transportation
                                                        </Label>
                                                        <Select
                                                            value={stage.transport || ""}
                                                            onValueChange={(value) =>
                                                                updateStageField(stageIndex, "transport", value)
                                                            }
                                                        >
                                                            <SelectTrigger className="mt-1 border-2 focus:border-blue-500">
                                                                <SelectValue placeholder="Select mode" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="train">
                                                                    🚂 Train
                                                                </SelectItem>
                                                                <SelectItem value="bus">
                                                                    🚌 Bus
                                                                </SelectItem>
                                                                <SelectItem value="minibus">
                                                                    🚐 Minibus
                                                                </SelectItem>
                                                                <SelectItem value="car">
                                                                    🚗 Car
                                                                </SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    }
                    return null;
                })()}

                {/* Meeting and Return Stages */}
                {formData.trekStages?.filter((stage) => stage.type !== "boarding").map((stage, index) => {
                    const stageIndex = formData.trekStages.findIndex((s) => s === stage);
                    return (
                        <Card
                            key={index}
                            className="border-2 border-purple-200 bg-gradient-to-br from-white to-purple-50"
                        >
                            <CardHeader className="pb-4">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    {stage.type === "meeting" && (
                                        <MapPin className="h-5 w-5 text-green-600" />
                                    )}
                                    {stage.type === "return" && (
                                        <ArrowLeft className="h-5 w-5 text-orange-600" />
                                    )}
                                    Stage {index + 2}: {stage.type === "meeting" ? "Next Stage" : "Return Journey"}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {/* Time */}
                                    <div>
                                        <Label className="text-sm font-medium">Time</Label>
                                        <div className="mt-1 flex gap-2">
                                            {/* Hour */}
                                            <select
                                                value={stage.time ? stage.time.split(':')[0] || '' : ''}
                                                onChange={(e) => {
                                                    const currentMinute = stage.time ? stage.time.split(':')[1] || '00' : '00';
                                                    updateStageTime(stageIndex, {
                                                        time: `${e.target.value}:${currentMinute}`,
                                                        ampm: stage.ampm || "AM"
                                                    });
                                                }}
                                                className="px-2 py-2 border rounded w-16 text-center"
                                            >
                                                <option value="">Hr</option>
                                                {Array.from({ length: 12 }, (_, i) => {
                                                    const hour = (i + 1).toString().padStart(2, '0');
                                                    return <option key={hour} value={hour}>{hour}</option>
                                                })}
                                            </select>
                                            
                                            {/* Minute */}
                                            <select
                                                value={stage.time ? stage.time.split(':')[1] || '' : ''}
                                                onChange={(e) => {
                                                    const currentHour = stage.time ? stage.time.split(':')[0] || '01' : '01';
                                                    updateStageTime(stageIndex, {
                                                        time: `${currentHour}:${e.target.value}`,
                                                        ampm: stage.ampm || "AM"
                                                    });
                                                }}
                                                className="px-2 py-2 border rounded w-16 text-center"
                                            >
                                                <option value="">Min</option>
                                                {Array.from({ length: 60 }, (_, i) => {
                                                    const minute = i.toString().padStart(2, '0');
                                                    return <option key={minute} value={minute}>{minute}</option>
                                                })}
                                            </select>
                                            
                                            {/* AM/PM */}
                                            <select
                                                value={stage.ampm || "AM"}
                                                onChange={(e) => {
                                                    updateStageTime(stageIndex, {
                                                        time: stage.time || "",
                                                        ampm: e.target.value
                                                    });
                                                }}
                                                className="px-2 py-2 border rounded w-16 text-center"
                                            >
                                                <option value="AM">AM</option>
                                                <option value="PM">PM</option>
                                            </select>
                                        </div>
                                    </div>
                                    {/* Location/Destination */}
                                    <div>
                                        <Label className="text-sm font-medium">
                                            {stage.type === "return" ? "Destination" : "Location"}
                                        </Label>
                                        <Input
                                            placeholder={
                                                stage.type === "return"
                                                    ? "Home Location"
                                                    : "Meeting Point"
                                            }
                                            className="mt-1 border-2 focus:border-purple-500"
                                            readOnly={stage.type === "return"}
                                            value={stage.destination || ""}
                                            onChange={
                                                stage.type === "meeting"
                                                    ? (e) => updateStageField(
                                                        stageIndex,
                                                        "destination",
                                                        e.target.value
                                                    )
                                                    : undefined
                                            }
                                        />
                                    </div>
                                    {/* Transportation */}
                                    <div>
                                        <Label className="text-sm font-medium">
                                            Transportation
                                        </Label>
                                        <Select
                                            value={stage.transport || ""}
                                            onValueChange={(value) =>
                                                updateStageField(stageIndex, "transport", value)
                                            }
                                        >
                                            <SelectTrigger className="mt-1 border-2 focus:border-purple-500">
                                                <SelectValue placeholder="Select mode" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="train">
                                                    🚂 Train
                                                </SelectItem>
                                                <SelectItem value="bus">
                                                    🚌 Bus
                                                </SelectItem>
                                                <SelectItem value="minibus">
                                                    🚐 Minibus
                                                </SelectItem>
                                                <SelectItem value="car">
                                                    🚗 Car
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Live Preview */}
            {getCompletedStages().length > 0 && (
                <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Route className="h-5 w-5 text-blue-600" />
                            Trek Route Preview
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-6">
                            {/* Boarding Points Section */}
                            {(() => {
                                const boardingStages = getCompletedStages().filter(stage => stage.type === 'boarding');
                                if (boardingStages.length === 0) return null;
                                
                                return (
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900 mb-3">
                                            Boarding Points
                                        </h3>
                                        <p className="text-sm text-gray-600 mb-4">
                                            Showing all selected source cities with their boarding points
                                        </p>
                                        <div className="space-y-4">
                                            {boardingStages.map((stage, index) => (
                                                <div key={index} className="bg-white rounded-lg p-4 border border-gray-200">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <h4 className="font-semibold text-gray-900">
                                                                {stage.cityName || 'City'}
                                                            </h4>
                                                            <p className="text-gray-600 font-medium">
                                                                {stage.destination}
                                                            </p>
                                                            <p className="text-sm text-gray-500">
                                                                {stage.destination}
                                                            </p>
                                                        </div>
                                                        <div className="text-right text-sm">
                                                            <p className="text-gray-900 font-medium">
                                                                {formatDateTime(stage.time, stage.ampm)} • {getTransportLabel(stage.transport)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })()}

                            {/* Meeting Points Section */}
                            {(() => {
                                const meetingStages = getCompletedStages().filter(stage => stage.type === 'meeting');
                                if (meetingStages.length === 0) return null;
                                
                                return (
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900 mb-4">
                                            Meeting Point
                                        </h3>
                                        <div className="space-y-4">
                                            {meetingStages.map((stage, index) => (
                                                <div key={index} className="bg-white rounded-lg p-4 border border-gray-200">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <p className="text-gray-900 font-semibold">
                                                                {stage.destination}
                                                            </p>
                                                        </div>
                                                        <div className="text-right text-sm">
                                                            <p className="text-gray-900 font-medium">
                                                                {formatDateTime(stage.time, stage.ampm)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })()}

                            {/* Return Journey Section */}
                            {(() => {
                                const returnStages = getCompletedStages().filter(stage => stage.type === 'return');
                                if (returnStages.length === 0) return null;
                                
                                return (
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900 mb-4">
                                            Return Journey
                                        </h3>
                                        <div className="space-y-4">
                                            {returnStages.map((stage, index) => (
                                                <div key={index} className="bg-white rounded-lg p-4 border border-gray-200">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <p className="text-gray-900 font-semibold">
                                                                {stage.destination}
                                                            </p>
                                                        </div>
                                                        <div className="text-right text-sm">
                                                            <p className="text-gray-900 font-medium">
                                                                {formatDateTime(stage.time, stage.ampm)} • {getTransportLabel(stage.transport)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};

export default TrekStagesSection;