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
    AlertCircle,
    Calendar,
    Clock
} from 'lucide-react';
import { useTrekForm } from '@/contexts/TrekFormContext';
import { apiVendor } from '@/lib/api';
import { toast } from 'sonner';
import { DateTimePicker } from '@/components/ui/date-time-picker';
import { 
    calculateDayOffset, 
    extractStageTemplate, 
    parseDateTimeString, 
    combineDateTimeString,
    formatDateForDisplay 
} from '@/lib/trekDateUtils';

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

    // Auto-update boarding point dates when batch dates change
    useEffect(() => {
        if (formData.selectedServiceDates && formData.selectedServiceDates.length > 0 && formData.trekStages && formData.trekStages.length > 0) {
            const firstBatchDate = getFirstBatchStartDate();
            if (firstBatchDate) {
                // Check if any boarding stages need updating
                let needsUpdate = false;
                const updatedStages = formData.trekStages.map(stage => {
                    if (stage.type === 'boarding') {
                        const autoDateTime = getAutoSelectedDateTime(stage);
                        const currentDateTime = stage.date_time || '';
                        
                        // Only update if the date part is different (preserve time if set)
                        const currentDatePart = parseDateTimeString(currentDateTime).date;
                        const autoDatePart = parseDateTimeString(autoDateTime).date;
                        
                        if (currentDatePart !== autoDatePart) {
                            needsUpdate = true;
                            return {
                                ...stage,
                                date_time: autoDateTime
                            };
                        }
                    }
                    return stage;
                });

                // Only update if there are actual changes needed
                if (needsUpdate) {
                    updateField('trekStages', updatedStages);
                }
            }
        }
    }, [formData.selectedServiceDates?.join(','), formData.trekStages?.filter(s => s.type === 'boarding').length]);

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

    // Helper to convert date_time string to Date object for DateTimePicker
    const dateTimeStringToDate = (dateTimeStr) => {
        if (!dateTimeStr) return null;
        
        const parsed = parseDateTimeString(dateTimeStr);
        if (!parsed.date || !parsed.time) return null;
        
        try {
            // Convert 12-hour format to 24-hour for Date constructor
            const [hours12, minutes] = parsed.time.split(':');
            let hours24 = parseInt(hours12);
            
            if (parsed.ampm === 'PM' && hours24 !== 12) {
                hours24 += 12;
            } else if (parsed.ampm === 'AM' && hours24 === 12) {
                hours24 = 0;
            }
            
            const date = new Date(parsed.date);
            date.setHours(hours24, parseInt(minutes), 0, 0);
            return date;
        } catch (error) {
            console.error('Error parsing date-time string:', dateTimeStr, error);
            return null;
        }
    };

    // Helper to convert Date object to date_time string format
    const dateToDateTimeString = (date) => {
        if (!date || !(date instanceof Date)) return '';
        
        try {
            const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD
            let hours = date.getHours();
            const minutes = date.getMinutes().toString().padStart(2, '0');
            const ampm = hours >= 12 ? 'PM' : 'AM';
            
            // Convert to 12-hour format
            if (hours > 12) {
                hours -= 12;
            } else if (hours === 0) {
                hours = 12;
            }
            
            const timeStr = `${hours.toString().padStart(2, '0')}:${minutes}`;
            
            return `${dateStr} ${timeStr} ${ampm}`;
        } catch (error) {
            console.error('Error converting date to string:', date, error);
            return '';
        }
    };

    // Get the first batch start_date for auto-setting boarding point dates
    const getFirstBatchStartDate = () => {
        // Check if selectedServiceDates exists (this contains the batch dates)
        if (formData.selectedServiceDates && formData.selectedServiceDates.length > 0) {
            // Sort dates and get the earliest one
            const sortedDates = formData.selectedServiceDates.sort();
            return sortedDates[0]; // Returns YYYY-MM-DD format
        }
        return null;
    };

    // Auto-set boarding point date based on first batch start_date
    const getAutoSelectedDateTime = (stage, defaultTime = '06:00', defaultAmpm = 'AM') => {
        if (stage.type === 'boarding') {
            const firstBatchDate = getFirstBatchStartDate();
            if (firstBatchDate) {
                // If the stage already has a time set, preserve it
                const existingParsed = parseDateTimeString(stage.date_time);
                const timeStr = existingParsed.time || defaultTime;
                const ampmStr = existingParsed.ampm || defaultAmpm;
                
                const autoDateTime = combineDateTimeString(firstBatchDate, timeStr, ampmStr);
                return autoDateTime;
            }
        }
        return stage.date_time || '';
    };

    // Get the boarding point date for minimum date validation
    const getBoardingPointDate = () => {
        if (formData.trekStages && formData.trekStages.length > 0) {
            // Find the first boarding stage
            const boardingStage = formData.trekStages.find(stage => stage.type === 'boarding');
            if (boardingStage && boardingStage.date_time) {
                const parsed = parseDateTimeString(boardingStage.date_time);
                return parsed.date; // Returns YYYY-MM-DD format
            }
        }
        // Fallback to first batch date if no boarding stage found
        return getFirstBatchStartDate();
    };

    // Get minimum date for stage based on previous stages
    const getMinimumDateForStage = (currentStageIndex) => {
        const boardingDate = getBoardingPointDate();
        if (!boardingDate) return null;

        // For meeting stages, minimum is boarding date + 1 day
        // For return stages, minimum is boarding date + duration - 1 day (or last meeting stage)
        if (currentStageIndex > 0 && formData.trekStages) {
            const currentStage = formData.trekStages[currentStageIndex];
            
            if (currentStage.type === 'meeting') {
                // Meeting stages should be after boarding point
                const minDate = new Date(boardingDate);
                minDate.setDate(minDate.getDate() + 1);
                return minDate.toISOString().split('T')[0];
            } else if (currentStage.type === 'return') {
                // Return stage should be after boarding + trek duration
                const minDate = new Date(boardingDate);
                const trekDuration = formData.duration_days || 3;
                minDate.setDate(minDate.getDate() + trekDuration - 1);
                return minDate.toISOString().split('T')[0];
            }
        }
        
        return boardingDate;
    };

    // Update stage date-time using DateTimePicker
    const updateStageDateTime = (stageIndex, newDateTime) => {
        if (stageIndex < 0 || !formData.trekStages || stageIndex >= formData.trekStages.length) {
            console.error('Invalid stage index:', stageIndex);
            return;
        }
        
        const stages = [...formData.trekStages];
        const dateTimeString = dateToDateTimeString(newDateTime);
        const parsed = parseDateTimeString(dateTimeString);
        
        stages[stageIndex] = {
            ...stages[stageIndex],
            date_time: dateTimeString,
            // Keep legacy fields for compatibility
            time: parsed.time,
            ampm: parsed.ampm
        };
        
        updateField('trekStages', stages);
    };

    // Legacy function for backwards compatibility with old time selectors
    const updateStageTime = (stageIndex, timeData) => {
        if (stageIndex < 0 || !formData.trekStages || stageIndex >= formData.trekStages.length) {
            console.error('Invalid stage index:', stageIndex);
            return;
        }
        
        const stages = [...formData.trekStages];
        const currentStage = stages[stageIndex];
        const existing = parseDateTimeString(currentStage.date_time);
        
        const newDate = existing.date || new Date().toISOString().split('T')[0];
        const newTime = timeData.time || existing.time;
        const newAmpm = timeData.ampm || existing.ampm;
        
        const newDateTime = combineDateTimeString(newDate, newTime, newAmpm);
        
        stages[stageIndex] = {
            ...stages[stageIndex],
            date_time: newDateTime,
            time: newTime,
            ampm: newAmpm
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

        // Detailed validation with logging for debugging
        let invalidStages = [];
        
        const allStagesValid = formData.trekStages.every((stage, index) => {
            const parsed = parseDateTimeString(stage.date_time);
            
            // Check each requirement
            const hasDate = parsed.date && parsed.date.trim() !== '';
            const hasTime = parsed.time && parsed.time.trim() !== '';
            const hasDestination = stage.destination && stage.destination.trim() !== '';
            const hasTransport = stage.transport && stage.transport.trim() !== '';
            
            // For boarding points, destination and transport are sufficient
            // Boarding points array is optional for basic completion
            const isValid = hasDate && hasTime && hasDestination && hasTransport;
            
            if (!isValid) {
                invalidStages.push({
                    index,
                    type: stage.type,
                    issues: {
                        hasDate,
                        hasTime,
                        hasDestination,
                        hasTransport,
                        dateTime: stage.date_time,
                        destination: stage.destination,
                        transport: stage.transport
                    }
                });
            }
            
            return isValid;
        });

        // Debug logging when stages are not valid
        if (!allStagesValid) {
            console.log('🔍 Trek Stages Validation Failed:', invalidStages);
        }

        return {
            status: allStagesValid ? 'Complete' : 'Incomplete',
            isComplete: allStagesValid,
            invalidStages // For debugging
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
        return (formData.trekStages || []).filter(stage => {
            const parsed = parseDateTimeString(stage.date_time);
            return parsed.date && parsed.time && stage.destination && stage.transport;
        });
    };

    // Format date time for display
    const formatDateTime = (time, ampm) => {
        if (!time) return "";
        const [hours, minutes] = time.split(":");
        return `${hours}:${minutes} ${ampm}`;
    };

    // Format full date-time for display
    const formatFullDateTime = (dateTimeStr) => {
        if (!dateTimeStr) return "";
        const parsed = parseDateTimeString(dateTimeStr);
        if (!parsed.date || !parsed.time) return "";
        
        const date = new Date(parsed.date);
        const formattedDate = date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        
        return `${formattedDate} at ${parsed.time} ${parsed.ampm}`;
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
                                                    {/* Date & Time Picker */}
                                                    <div>
                                                        <Label className="text-sm font-medium flex items-center gap-2 mb-2">
                                                            <Calendar className="h-4 w-4" />
                                                            Date & Time
                                                        </Label>
                                                        
                                                        {/* Auto-selected date info */}
                                                        <div className="mb-2 p-2 bg-blue-50 border border-blue-200 rounded-md">
                                                            <p className="text-xs text-blue-700 flex items-center gap-1">
                                                                <AlertCircle className="h-3 w-3" />
                                                                Date auto-selected from first batch. You can only change the time.
                                                            </p>
                                                        </div>
                                                        
                                                        <DateTimePicker
                                                            date={dateTimeStringToDate(getAutoSelectedDateTime(stage))}
                                                            setDate={(newDate) => {
                                                                // Only allow time changes for boarding points
                                                                const firstBatchDate = getFirstBatchStartDate();
                                                                if (firstBatchDate && newDate) {
                                                                    // Preserve the auto-selected date, only update time
                                                                    const newDateWithFirstBatchDate = new Date(newDate);
                                                                    const batchDate = new Date(firstBatchDate);
                                                                    newDateWithFirstBatchDate.setFullYear(batchDate.getFullYear());
                                                                    newDateWithFirstBatchDate.setMonth(batchDate.getMonth());
                                                                    newDateWithFirstBatchDate.setDate(batchDate.getDate());
                                                                    updateStageDateTime(stageIndex, newDateWithFirstBatchDate);
                                                                }
                                                            }}
                                                            placeholder="Auto-selected from first batch"
                                                            className="w-full"
                                                        />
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
                            <CardContent className="space-y-4">
                                {/* Date & Time Picker - Full Width */}
                                <div>
                                    <Label className="text-sm font-medium flex items-center gap-2 mb-2">
                                        <Clock className="h-4 w-4" />
                                        Date & Time
                                    </Label>
                                    
                                    {/* Future date constraint info */}
                                    <div className="mb-2 p-2 bg-green-50 border border-green-200 rounded-md">
                                        <p className="text-xs text-green-700 flex items-center gap-1">
                                            <AlertCircle className="h-3 w-3" />
                                            {stage.type === 'meeting' 
                                                ? 'Meeting date must be after boarding point date'
                                                : 'Return date should align with trek duration'
                                            }
                                        </p>
                                    </div>
                                    
                                    <DateTimePicker
                                        date={dateTimeStringToDate(stage.date_time)}
                                        setDate={(newDate) => updateStageDateTime(stageIndex, newDate)}
                                        placeholder={`Select ${stage.type === "return" ? "return" : "meeting"} date and time`}
                                        minDate={getMinimumDateForStage(stageIndex)}
                                        className="w-full"
                                    />
                                </div>
                                
                                {/* Location and Transportation - Side by Side */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                                                                {formatFullDateTime(stage.date_time)} • {getTransportLabel(stage.transport)}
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
                                                                {formatFullDateTime(stage.date_time)}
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
                                                                {formatFullDateTime(stage.date_time)} • {getTransportLabel(stage.transport)}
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