import React, { useState, useEffect, useRef, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { TimePickerComponent } from "@/components/ui/time-picker";
import {
    Route,
    MapPin,
    ArrowLeft,
    Train,
    AlertCircle,
    Calendar,
    Clock,
    Bus,
    Car,
    Home,
    Building2,
} from "lucide-react";
import { useTrekForm } from "@/contexts/TrekFormContext";
import { apiVendor } from "@/lib/api";
import { toast } from "sonner";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import {
    calculateDayOffset,
    extractStageTemplate,
    parseDateTimeString,
    combineDateTimeString,
    formatDateForDisplay,
} from "@/lib/trekDateUtils";

const TrekStagesSection = () => {
    const { formData, updateField, validationErrors } = useTrekForm();
    const [boardingPointsByCity, setBoardingPointsByCity] = useState({});
    const [loadingBoardingPoints, setLoadingBoardingPoints] = useState({});
    const [cities, setCities] = useState([]);
    const requestedCities = useRef(new Set());
    const lastAutoFillRef = useRef("");

    // Initialize maxStages if not set
    useEffect(() => {
        if (!formData.maxStages) {
            const boardingCount =
                formData.trekStages?.filter(
                    (stage) => stage.type === "boarding"
                ).length || 0;
            const minStages = Math.max(3, boardingCount + 1);
            updateField("maxStages", minStages);
        }
    }, [formData.maxStages, formData.trekStages, updateField]);

    // Auto-update maxStages based on trek duration (only when user changes duration)
    useEffect(() => {
        if (formData.duration_days && formData.duration_days !== "") {
            const duration = parseInt(formData.duration_days);
            if (duration > 0 && duration > 3) {
                // Only increase if duration is more than default 3 days
                const requiredStages = duration; // 1 stage per day
                // Always 1 boarding + 1 return = 2 fixed stages, rest are meeting stages
                const minStages = requiredStages; // Total stages = duration days

                console.log(
                    `🔄 Auto-updating stages: ${duration} days → ${minStages} stages`
                );

                // Only update if current maxStages is different and duration warrants more stages
                if (formData.maxStages !== minStages) {
                    updateField("maxStages", minStages);
                    updateStagesCount(minStages);
                }
            }
        }
    }, [formData.duration_days]);

    // Auto-fill boarding stage with selected boarding points
    useEffect(() => {
        if (
            formData.selectedBoardingPoints &&
            formData.selectedBoardingPoints.length > 0 &&
            formData.trekStages
        ) {
            const boardingStages = formData.trekStages.filter(
                (stage) => stage.type === "boarding"
            );

            console.log(
                "🔍 Boarding Auto-fill Debug - selectedBoardingPoints:",
                formData.selectedBoardingPoints
            );
            console.log(
                "🔍 Boarding Auto-fill Debug - boardingStages:",
                boardingStages
            );

            // Create a signature of the current state to prevent infinite loops
            const currentSignature = JSON.stringify({
                boardingPoints: formData.selectedBoardingPoints.map((bp) => ({
                    id: bp.id,
                    name: bp.name,
                    cityId: bp.cityId,
                })),
                boardingStageDestinations: boardingStages.map((s) => ({
                    city_id: s.city_id,
                    destination: s.destination,
                })),
            });

            console.log(
                "🔍 Boarding Auto-fill Debug - currentSignature:",
                currentSignature
            );
            console.log(
                "🔍 Boarding Auto-fill Debug - lastAutoFillRef.current:",
                lastAutoFillRef.current
            );

            // Check if any boarding stage needs updating (has empty destination)
            const needsAutoFill = boardingStages.some(
                (stage) => !stage.destination || stage.destination.trim() === ""
            );

            console.log(
                "🔍 Boarding Auto-fill Debug - needsAutoFill:",
                needsAutoFill
            );

            // Only proceed if something has actually changed OR if boarding stages need auto-fill
            if (
                lastAutoFillRef.current !== currentSignature ||
                (needsAutoFill && boardingStages.length > 0)
            ) {
                if (needsAutoFill && boardingStages.length > 0) {
                    let needsUpdate = false;

                    // Update boarding stages with boarding points
                    const updatedStages = formData.trekStages.map(
                        (stage, index) => {
                            if (stage.type === "boarding") {
                                console.log(
                                    `🔍 Boarding Auto-fill Debug - Processing stage ${
                                        index + 1
                                    }:`,
                                    stage
                                );

                                // Find boarding points for this specific city
                                const cityBoardingPoints =
                                    formData.selectedBoardingPoints.filter(
                                        (bp) => bp.cityId === stage.city_id
                                    );

                                console.log(
                                    `🔍 Boarding Auto-fill Debug - cityBoardingPoints for stage ${
                                        index + 1
                                    }:`,
                                    cityBoardingPoints
                                );
                                console.log(
                                    `🔍 Boarding Auto-fill Debug - stage.city_id: ${stage.city_id}, selectedBoardingPoints cityIds:`,
                                    formData.selectedBoardingPoints.map(
                                        (bp) => bp.cityId
                                    )
                                );

                                // If no city-specific boarding points found, use all boarding points for backward compatibility
                                const relevantBoardingPoints =
                                    cityBoardingPoints.length > 0
                                        ? cityBoardingPoints
                                        : formData.selectedBoardingPoints;

                                console.log(
                                    `🔍 Boarding Auto-fill Debug - relevantBoardingPoints for stage ${
                                        index + 1
                                    }:`,
                                    relevantBoardingPoints
                                );

                                const boardingPointNames =
                                    relevantBoardingPoints
                                        .map((bp) => bp.name)
                                        .join(", ");
                                const cityNames = [
                                    ...new Set(
                                        relevantBoardingPoints.map(
                                            (bp) => bp.cityName
                                        )
                                    ),
                                ].join(", ");

                                console.log(
                                    `🔍 Boarding Auto-fill Debug - boardingPointNames for stage ${
                                        index + 1
                                    }:`,
                                    boardingPointNames
                                );

                                // Update if destination is empty or doesn't match boarding points
                                if (
                                    !stage.destination ||
                                    stage.destination !== boardingPointNames
                                ) {
                                    console.log(
                                        `🔍 Boarding Auto-fill Debug - Updating stage ${
                                            index + 1
                                        } destination from "${
                                            stage.destination
                                        }" to "${boardingPointNames}"`
                                    );
                                    needsUpdate = true;
                                    return {
                                        ...stage,
                                        destination: boardingPointNames,
                                        transport: stage.transport || "Bus", // Default transport for boarding
                                        cityNames: cityNames,
                                        boardingPoints: relevantBoardingPoints,
                                    };
                                } else {
                                    console.log(
                                        `🔍 Boarding Auto-fill Debug - Stage ${
                                            index + 1
                                        } destination already matches: "${
                                            stage.destination
                                        }"`
                                    );
                                }
                            }
                            return stage;
                        }
                    );

                    if (needsUpdate) {
                        console.log(
                            "🔍 Boarding Auto-fill Debug - Updating stages with boarding points"
                        );
                        lastAutoFillRef.current = currentSignature;
                        updateField("trekStages", updatedStages);
                    } else {
                        console.log(
                            "🔍 Boarding Auto-fill Debug - No update needed"
                        );
                    }
                }
            }
        }
    }, [formData.selectedBoardingPoints, formData.trekStages]);

    // Load cities from selected cities data
    useEffect(() => {
        if (
            formData.selectedCitiesData &&
            Array.isArray(formData.selectedCitiesData)
        ) {
            setCities(formData.selectedCitiesData);
        } else if (
            formData.selectedCities &&
            Array.isArray(formData.selectedCities)
        ) {
            // Fallback: Create city objects from selected city IDs
            const cityObjects = formData.selectedCities.map((cityId) => {
                const existingCity = cities.find((c) => c.id === cityId);
                return (
                    existingCity || {
                        id: cityId,
                        cityName: `City ${cityId}`,
                        name: `City ${cityId}`,
                    }
                );
            });
            setCities(cityObjects);
        }
    }, [formData.selectedCitiesData, formData.selectedCities]);

    // Auto-update boarding point dates when batch dates change
    useEffect(() => {
        if (
            formData.selectedServiceDates &&
            formData.selectedServiceDates.length > 0 &&
            formData.trekStages &&
            formData.trekStages.length > 0
        ) {
            const firstBatchDate = getFirstBatchStartDate();
            if (firstBatchDate) {
                // Check if any boarding stages need updating
                let needsUpdate = false;
                const updatedStages = formData.trekStages.map((stage) => {
                    if (stage.type === "boarding") {
                        const autoDateTime = getAutoSelectedDateTime(stage);
                        const currentDateTime = stage.date_time || "";

                        // Only update if the date part is different (preserve time if set)
                        const currentDatePart =
                            parseDateTimeString(currentDateTime).date;
                        const autoDatePart =
                            parseDateTimeString(autoDateTime).date;

                        if (currentDatePart !== autoDatePart) {
                            needsUpdate = true;
                            return {
                                ...stage,
                                date_time: autoDateTime,
                            };
                        }
                    }
                    return stage;
                });

                // Only update if there are actual changes needed
                if (needsUpdate) {
                    updateField("trekStages", updatedStages);
                }
            }
        }
    }, [
        formData.selectedServiceDates?.join(","),
        formData.trekStages?.filter((s) => s.type === "boarding").length,
    ]);

    // Update stages count when called
    const updateStagesCount = (maxStages) => {
        if (!maxStages || maxStages < 1) return;

        // Minimum 3 stages required (1 boarding + 1 meeting + 1 return)
        if (maxStages < 3) {
            toast.error(`Minimum 3 stages required`);
            return;
        }

        // Create boarding stages based on selected cities if available, otherwise create 1 default
        const existingBoardingStages =
            formData.trekStages?.filter((stage) => stage.type === "boarding") ||
            [];
        let boardingStages = [];

        if (formData.selectedCities && formData.selectedCities.length > 0) {
            // Create one boarding stage per selected city
            boardingStages = formData.selectedCities.map((cityId) => {
                const existingStage = existingBoardingStages.find(
                    (stage) => stage.city_id === cityId
                );
                const cityData = (formData.selectedCitiesData || []).find(
                    (city) => city.id === cityId
                );
                const cityName = cityData?.cityName || `City ${cityId}`;

                return (
                    existingStage || {
                        type: "boarding",
                        time: "",
                        ampm: "AM",
                        destination: "",
                        transport: "",
                        city_id: cityId,
                        cityName: cityName,
                    }
                );
            });
        } else {
            // Default single boarding stage if no cities selected
            boardingStages = [
                existingBoardingStages[0] || {
                    type: "boarding",
                    time: "",
                    ampm: "AM",
                    destination: "",
                    transport: "",
                },
            ];
        }

        // Calculate how many meeting stages we need
        const meetingStagesCount = maxStages - boardingStages.length - 1; // subtract boarding stages count and 1 for return

        // Preserve existing meeting stages or create new ones
        const existingMeetingStages =
            formData.trekStages?.filter((stage) => stage.type === "meeting") ||
            [];

        const meetingStages = [];
        const maxMeetingStages = Math.min(meetingStagesCount, 20); // Allow up to 20 meeting stages for very long treks
        for (let i = 0; i < maxMeetingStages; i++) {
            meetingStages.push(
                existingMeetingStages[i] || {
                    type: "meeting",
                    time: "",
                    ampm: "AM",
                    destination: "",
                    transport: "",
                }
            );
        }

        // Always have one return stage
        const returnStage = formData.trekStages?.find(
            (stage) => stage.type === "return"
        ) || {
            type: "return",
            time: "",
            ampm: "PM",
            destination: "Home Location",
            transport: "",
        };

        const newStages = [...boardingStages, ...meetingStages, returnStage];
        updateField("trekStages", newStages);
        toast.success("Stages updated successfully");
    };

    // Add a new meeting stage
    const addNewMeetingStage = () => {
        const currentStages = formData.trekStages || [];

        // Separate stages by type
        const boardingStages = currentStages.filter(
            (stage) => stage.type === "boarding"
        );
        const meetingStages = currentStages.filter(
            (stage) => stage.type === "meeting"
        );
        const returnStages = currentStages.filter(
            (stage) => stage.type === "return"
        );

        // Create new meeting stage
        const newMeetingStage = {
            type: "meeting",
            time: "",
            ampm: "AM",
            destination: "",
            transport: "",
            date_time: "",
        };

        // Combine stages: boarding + meetings + new meeting + return
        const newStages = [
            ...boardingStages,
            ...meetingStages,
            newMeetingStage,
            ...returnStages,
        ];
        updateField("trekStages", newStages);

        toast.success("Added new meeting stage");
    };

    // Remove a meeting stage
    const removeMeetingStage = (stageIndexToRemove) => {
        const currentStages = formData.trekStages || [];

        // Check if the stage to remove is a meeting stage
        const stageToRemove = currentStages[stageIndexToRemove];
        if (!stageToRemove || stageToRemove.type !== "meeting") {
            toast.error("Only meeting stages can be removed");
            return;
        }

        // Filter out the stage at the specified index
        const newStages = currentStages.filter(
            (_, index) => index !== stageIndexToRemove
        );
        updateField("trekStages", newStages);

        toast.success("Meeting stage removed");
    };

    // Fetch boarding points for a specific city
    const fetchBoardingPointsForCity = async (cityId) => {
        if (loadingBoardingPoints[cityId] || boardingPointsByCity[cityId]) {
            return;
        }

        setLoadingBoardingPoints((prev) => ({ ...prev, [cityId]: true }));

        try {
            const response = await apiVendor.getBoardingPointsByCity(cityId);
            if (response.success && response.data) {
                setBoardingPointsByCity((prev) => ({
                    ...prev,
                    [cityId]: Array.isArray(response.data) ? response.data : [],
                }));
            }
        } catch (error) {
            console.error("Error fetching boarding points:", error);
            setBoardingPointsByCity((prev) => ({ ...prev, [cityId]: [] }));
            toast.error("Failed to load boarding points");
        } finally {
            setLoadingBoardingPoints((prev) => ({ ...prev, [cityId]: false }));
        }
    };

    // Helper to convert date_time string to Date object for DateTimePicker
    const dateTimeStringToDate = (dateTimeStr) => {
        if (!dateTimeStr) return null;

        // Handle case where dateTimeStr is just a date (YYYY-MM-DD)
        if (dateTimeStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
            // Just a date string, create with default time
            const date = new Date(dateTimeStr);
            if (!isNaN(date.getTime())) {
                date.setHours(6, 0, 0, 0); // Default to 6:00 AM
                return date;
            }
            return null;
        }

        // Try direct Date parsing first (handles various formats like "Fri Dec 06 2024")
        const directDate = new Date(dateTimeStr);
        if (!isNaN(directDate.getTime())) {
            // If it's a valid date but doesn't have time, set default time
            if (dateTimeStr.indexOf(":") === -1) {
                directDate.setHours(6, 0, 0, 0); // Default to 6:00 AM
            }
            return directDate;
        }

        // Fallback to custom parsing for "YYYY-MM-DD HH:MM AM/PM" format
        const parsed = parseDateTimeString(dateTimeStr);
        if (!parsed.date) return null; // Only require date, time can be defaulted

        try {
            // Handle missing or invalid time - use defaults
            let hours24 = 6; // Default to 6 AM
            let minutes = 0;

            if (parsed.time && parsed.time.includes(":")) {
                const timeParts = parsed.time.split(":");
                const hours12 = parseInt(timeParts[0]);
                const minutesPart = parseInt(timeParts[1]);

                // Validate parsed time components
                if (!isNaN(hours12) && !isNaN(minutesPart)) {
                    hours24 = hours12;
                    minutes = minutesPart;

                    // Convert 12-hour to 24-hour format
                    if (parsed.ampm === "PM" && hours24 !== 12) {
                        hours24 += 12;
                    } else if (parsed.ampm === "AM" && hours24 === 12) {
                        hours24 = 0;
                    }
                } else {
                    console.warn(
                        "Invalid time components, using defaults:",
                        parsed.time
                    );
                }
            } else {
                console.warn(
                    "Missing or invalid time format, using default 06:00 AM:",
                    parsed.time
                );
            }

            const date = new Date(parsed.date);
            date.setHours(hours24, minutes, 0, 0);

            // Validate that the date is valid
            if (isNaN(date.getTime())) {
                console.error(
                    "Invalid date created from:",
                    parsed.date,
                    hours24,
                    minutes
                );
                return null;
            }

            return date;
        } catch (error) {
            console.error(
                "Error parsing date-time string:",
                dateTimeStr,
                error
            );
            return null;
        }
    };

    // Helper to convert Date object to date_time string format
    const dateToDateTimeString = (date) => {
        if (!date || !(date instanceof Date)) return "";

        try {
            // Use formatDateToYYYYMMDD to avoid timezone issues
            const dateStr = formatDateToYYYYMMDD(date); // YYYY-MM-DD
            let hours = date.getHours();
            const minutes = date.getMinutes().toString().padStart(2, "0");
            const ampm = hours >= 12 ? "PM" : "AM";

            // Convert to 12-hour format
            if (hours > 12) {
                hours -= 12;
            } else if (hours === 0) {
                hours = 12;
            }

            const timeStr = `${hours.toString().padStart(2, "0")}:${minutes}`;

            return `${dateStr} ${timeStr} ${ampm}`;
        } catch (error) {
            console.error("Error converting date to string:", date, error);
            return "";
        }
    };

    // Helper function to format Date object to YYYY-MM-DD string without timezone issues
    const formatDateToYYYYMMDD = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    };

    // Get the first batch date range for restricting stage dates (with 1-day buffer)
    const getFirstBatchDateRange = () => {
        // Check if batches exist with proper start/end dates
        if (formData.batches && formData.batches.length > 0) {
            const firstBatch = formData.batches[0];

            // Validate batch dates before processing
            if (!firstBatch.start_date || !firstBatch.end_date) {
                console.warn("Missing batch dates:", firstBatch);
                return { startDate: null, endDate: null };
            }

            const startDateObj = new Date(firstBatch.start_date);
            const endDateObj = new Date(firstBatch.end_date);

            // Validate that dates are valid
            if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
                console.error(
                    "Invalid batch dates:",
                    firstBatch.start_date,
                    firstBatch.end_date
                );
                return { startDate: null, endDate: null };
            }

            // Add 1-day buffer before and after
            startDateObj.setDate(startDateObj.getDate() - 1);
            endDateObj.setDate(endDateObj.getDate() + 1);

            const result = {
                startDate: formatDateToYYYYMMDD(startDateObj),
                endDate: formatDateToYYYYMMDD(endDateObj),
            };

            return result;
        }

        // For auto-selected dates, calculate first batch with buffer based on duration
        if (
            formData.selectedServiceDates &&
            formData.selectedServiceDates.length > 0 &&
            formData.duration_days
        ) {
            console.log(
                "🔍 getFirstBatchDateRange - calculating buffered range from service dates and duration"
            );

            const sortedDates = formData.selectedServiceDates
                .map((date) => new Date(date))
                .sort((a, b) => a.getTime() - b.getTime());

            const startDateObj = sortedDates[0]; // First date
            const duration = parseInt(formData.duration_days) || 2;

            // Calculate end date based on duration
            const endDateObj = new Date(startDateObj);
            endDateObj.setDate(endDateObj.getDate() + duration - 1); // -1 because duration includes start day

            if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
                console.error(
                    "Invalid calculated batch dates:",
                    startDateObj,
                    endDateObj
                );
                return { startDate: null, endDate: null };
            }

            // Add 1-day buffer before and after
            const bufferedStartDate = new Date(startDateObj);
            bufferedStartDate.setDate(bufferedStartDate.getDate() - 1);

            const bufferedEndDate = new Date(endDateObj);
            bufferedEndDate.setDate(bufferedEndDate.getDate() + 1);

            const result = {
                startDate: formatDateToYYYYMMDD(bufferedStartDate),
                endDate: formatDateToYYYYMMDD(bufferedEndDate),
            };

            console.log(
                "🔍 getFirstBatchDateRange - calculated buffered result:",
                result
            );
            return result;
        }

        console.warn(
            "getFirstBatchDateRange - no batches or service dates available, using current year range"
        );

        // Fallback to current year date range to ensure calendar is not disabled
        const currentYear = new Date().getFullYear();
        const yearStart = new Date(currentYear, 0, 1); // Jan 1st
        const yearEnd = new Date(currentYear, 11, 31); // Dec 31st

        return {
            startDate: formatDateToYYYYMMDD(yearStart),
            endDate: formatDateToYYYYMMDD(yearEnd),
        };
    };

    // Get the first batch start_date for auto-setting boarding point dates (actual date, not buffered)
    const getFirstBatchStartDate = () => {
        // Check if batches exist with proper start/end dates
        if (formData.batches && formData.batches.length > 0) {
            const firstBatch = formData.batches[0];
            if (firstBatch.start_date) {
                // Ensure we return a string in YYYY-MM-DD format
                const dateObj = new Date(firstBatch.start_date);
                if (!isNaN(dateObj.getTime())) {
                    return formatDateToYYYYMMDD(dateObj); // Return YYYY-MM-DD format
                }
            }
        }

        // Fallback to selectedServiceDates if available
        if (
            formData.selectedServiceDates &&
            formData.selectedServiceDates.length > 0
        ) {
            // Use the same proper sorting as in getFirstBatchDateRange
            const sortedDates = formData.selectedServiceDates
                .map((date) => new Date(date)) // Ensure all are Date objects
                .sort((a, b) => a.getTime() - b.getTime()); // Sort by timestamp

            const firstDate = sortedDates[0];
            if (firstDate) {
                // Ensure we return a string in YYYY-MM-DD format (fix timezone issue)
                if (!isNaN(firstDate.getTime())) {
                    return formatDateToYYYYMMDD(firstDate); // Return YYYY-MM-DD format
                }
            }
        }

        return null;
    };

    // Get the exact first batch date range (without buffer) for DateTimePicker restrictions
    const getExactFirstBatchDateRange = () => {
        // Check if batches exist with proper start/end dates
        if (formData.batches && formData.batches.length > 0) {
            const firstBatch = formData.batches[0];
            if (firstBatch.start_date && firstBatch.end_date) {
                const startDateObj = new Date(firstBatch.start_date);
                const endDateObj = new Date(firstBatch.end_date);

                if (
                    !isNaN(startDateObj.getTime()) &&
                    !isNaN(endDateObj.getTime())
                ) {
                    return {
                        startDate: formatDateToYYYYMMDD(startDateObj),
                        endDate: formatDateToYYYYMMDD(endDateObj),
                    };
                }
            }
        }

        // For auto-selected dates, calculate first batch based on duration
        if (
            formData.selectedServiceDates &&
            formData.selectedServiceDates.length > 0 &&
            formData.duration_days
        ) {
            const sortedDates = formData.selectedServiceDates
                .map((date) => new Date(date))
                .sort((a, b) => a.getTime() - b.getTime());

            const startDateObj = sortedDates[0]; // First date
            const duration = parseInt(formData.duration_days) || 2;

            // Calculate end date based on duration
            const endDateObj = new Date(startDateObj);
            endDateObj.setDate(endDateObj.getDate() + duration - 1); // -1 because duration includes start day

            if (
                !isNaN(startDateObj.getTime()) &&
                !isNaN(endDateObj.getTime())
            ) {
                return {
                    startDate: formatDateToYYYYMMDD(startDateObj),
                    endDate: formatDateToYYYYMMDD(endDateObj),
                };
            }
        }

        return { startDate: null, endDate: null };
    };

    // Memoized date range to prevent multiple calculations
    const exactBatchDateRange = useMemo(() => {
        return getExactFirstBatchDateRange();
    }, [
        formData.batches,
        formData.selectedServiceDates,
        formData.duration_days,
    ]);

    // Auto-set boarding point date based on first batch start_date
    const getAutoSelectedDateTime = (
        stage,
        defaultTime = "06:00",
        defaultAmpm = "AM"
    ) => {
        if (stage.type === "boarding") {
            const firstBatchDate = getFirstBatchStartDate();
            if (firstBatchDate) {
                // Check if stage.date_time exists and is parseable
                let timeStr = defaultTime;
                let ampmStr = defaultAmpm;

                if (stage.date_time) {
                    try {
                        const existingParsed = parseDateTimeString(
                            stage.date_time
                        );
                        if (existingParsed.time && existingParsed.time !== "") {
                            timeStr = existingParsed.time;
                        }
                        if (existingParsed.ampm && existingParsed.ampm !== "") {
                            ampmStr = existingParsed.ampm;
                        }
                    } catch (error) {
                        console.warn(
                            "Error parsing existing stage date_time, using defaults:",
                            stage.date_time,
                            error
                        );
                    }
                }

                const autoDateTime = combineDateTimeString(
                    firstBatchDate,
                    timeStr,
                    ampmStr
                );
                return autoDateTime;
            }
        }
        return stage.date_time || "";
    };

    // Get the boarding point date for minimum date validation
    const getBoardingPointDate = () => {
        if (formData.trekStages && formData.trekStages.length > 0) {
            // Find the first boarding stage
            const boardingStage = formData.trekStages.find(
                (stage) => stage.type === "boarding"
            );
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

            if (currentStage.type === "meeting") {
                // Meeting stages should be after boarding point
                const minDate = new Date(boardingDate);
                minDate.setDate(minDate.getDate() + 1);
                return formatDateToYYYYMMDD(minDate);
            } else if (currentStage.type === "return") {
                // Return stage should be after boarding + trek duration
                const minDate = new Date(boardingDate);
                const trekDuration = formData.duration_days || 3;
                minDate.setDate(minDate.getDate() + trekDuration - 1);
                return formatDateToYYYYMMDD(minDate);
            }
        }

        return boardingDate;
    };

    // Update stage date-time using DateTimePicker
    const updateStageDateTime = (stageIndex, newDateTime) => {
        if (
            stageIndex < 0 ||
            !formData.trekStages ||
            stageIndex >= formData.trekStages.length
        ) {
            console.error("Invalid stage index:", stageIndex);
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
            ampm: parsed.ampm,
        };

        updateField("trekStages", stages);
    };

    // Legacy function for backwards compatibility with old time selectors
    const updateStageTime = (stageIndex, timeData) => {
        if (
            stageIndex < 0 ||
            !formData.trekStages ||
            stageIndex >= formData.trekStages.length
        ) {
            console.error("Invalid stage index:", stageIndex);
            return;
        }

        const stages = [...formData.trekStages];
        const currentStage = stages[stageIndex];
        const existing = parseDateTimeString(currentStage.date_time);

        const newDate = existing.date || formatDateToYYYYMMDD(new Date());
        const newTime = timeData.time || existing.time;
        const newAmpm = timeData.ampm || existing.ampm;

        const newDateTime = combineDateTimeString(newDate, newTime, newAmpm);

        stages[stageIndex] = {
            ...stages[stageIndex],
            date_time: newDateTime,
            time: newTime,
            ampm: newAmpm,
        };

        updateField("trekStages", stages);
    };

    // Update stage field
    const updateStageField = (stageIndex, field, value) => {
        if (
            stageIndex < 0 ||
            !formData.trekStages ||
            stageIndex >= formData.trekStages.length
        ) {
            console.error("Invalid stage index:", stageIndex);
            return;
        }
        const stages = [...formData.trekStages];
        stages[stageIndex] = {
            ...stages[stageIndex],
            [field]: value,
        };
        updateField("trekStages", stages);
    };

    // Helper functions
    const hasFieldErrors = (fieldName) => {
        return (
            validationErrors[fieldName] &&
            validationErrors[fieldName].length > 0
        );
    };

    const getFieldErrors = (fieldName) => {
        return validationErrors[fieldName] || [];
    };

    // Get status for stages section
    const getStagesStatus = () => {
        if (!formData.trekStages || formData.trekStages.length === 0) {
            return { status: "Empty", isComplete: false };
        }

        // Detailed validation with logging for debugging
        let invalidStages = [];

        const allStagesValid = formData.trekStages.every((stage, index) => {
            const parsed = parseDateTimeString(stage.date_time);

            // Check each requirement
            const hasDate = parsed.date && parsed.date.trim() !== "";
            const hasTime = parsed.time && parsed.time.trim() !== "";
            const hasDestination =
                stage.destination && stage.destination.trim() !== "";
            const hasTransport =
                stage.transport && stage.transport.trim() !== "";

            let isValid;

            // For boarding stages, be more lenient - check if boarding points are selected and basic fields are filled
            if (stage.type === "boarding") {
                const hasBoardingPoints =
                    formData.selectedBoardingPoints &&
                    formData.selectedBoardingPoints.length > 0;
                const cityBoardingPoints = formData.selectedBoardingPoints
                    ? formData.selectedBoardingPoints.filter(
                          (bp) => bp.cityId === stage.city_id
                      )
                    : [];
                const hasRelevantBoardingPoints =
                    cityBoardingPoints.length > 0 || hasBoardingPoints;

                // Boarding stages are valid if they have destination, transport, and relevant boarding points
                isValid =
                    hasDestination && hasTransport && hasRelevantBoardingPoints;
            } else {
                // For meeting and return stages, require all fields including date/time
                isValid = hasDate && hasTime && hasDestination && hasTransport;
            }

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
                        transport: stage.transport,
                        hasBoardingPoints:
                            stage.type === "boarding"
                                ? formData.selectedBoardingPoints &&
                                  formData.selectedBoardingPoints.length > 0
                                : undefined,
                    },
                });
            }

            return isValid;
        });

        // Debug logging when stages are not valid
        if (!allStagesValid) {
            console.log("🔍 Trek Stages Validation Failed:", invalidStages);
        }

        return {
            status: allStagesValid ? "Complete" : "Incomplete",
            isComplete: allStagesValid,
            invalidStages, // For debugging
        };
    };

    // Get stage breakdown
    const getStageBreakdown = () => {
        const boardingStages =
            formData.trekStages?.filter((stage) => stage.type === "boarding") ||
            [];
        const meetingStages =
            formData.trekStages?.filter((stage) => stage.type === "meeting") ||
            [];
        const returnStages =
            formData.trekStages?.filter((stage) => stage.type === "return") ||
            [];

        return {
            boarding: boardingStages.length,
            meeting: meetingStages.length,
            return: returnStages.length,
            total:
                boardingStages.length +
                meetingStages.length +
                returnStages.length,
        };
    };

    // Get completed stages for preview
    const getCompletedStages = () => {
        return (formData.trekStages || []).filter((stage) => {
            const parsed = parseDateTimeString(stage.date_time);
            const hasDate = parsed.date;
            const hasTime = parsed.time;
            const hasDestination =
                stage.destination && stage.destination.trim() !== "";
            const hasTransport =
                stage.transport && stage.transport.trim() !== "";

            // For boarding stages, be more lenient - show in preview if boarding points are selected and basic info is filled
            if (stage.type === "boarding") {
                const hasBoardingPoints =
                    formData.selectedBoardingPoints &&
                    formData.selectedBoardingPoints.length > 0;
                // Show boarding stages if they have destination, transport, and boarding points selected
                // Also check if this specific boarding stage has city-specific boarding points
                const cityBoardingPoints = formData.selectedBoardingPoints
                    ? formData.selectedBoardingPoints.filter(
                          (bp) => bp.cityId === stage.city_id
                      )
                    : [];
                const hasRelevantBoardingPoints =
                    cityBoardingPoints.length > 0 || hasBoardingPoints;

                // If boarding stage has empty destination but boarding points are selected,
                // consider it valid as auto-fill will handle it
                if (!hasDestination && hasRelevantBoardingPoints) {
                    return hasTransport && hasRelevantBoardingPoints;
                }

                return (
                    hasDestination && hasTransport && hasRelevantBoardingPoints
                );
            }

            // For other stages, require all basic fields
            return hasDate && hasTime && hasDestination && hasTransport;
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
        const formattedDate = date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });

        return `${formattedDate} at ${parsed.time} ${parsed.ampm}`;
    };

    // Function to get transport type label with icon
    const getTransportLabel = (transport) => {
        switch (transport) {
            case "train":
                return "🚂 Train";
            case "bus":
                return "🚌 Bus";
            case "minibus":
                return "🚐 Mini bus/Car";
            case "car":
                return "🚗 Car";
            default:
                return "";
        }
    };

    // Function to get transport icon
    const getTransportIcon = (transport) => {
        switch (transport) {
            case "train":
                return <Train className="h-4 w-4" />;
            case "bus":
                return <Bus className="h-4 w-4" />;
            case "minibus":
                return <Car className="h-4 w-4" />;
            case "car":
                return <Car className="h-4 w-4" />;
            default:
                return <Car className="h-4 w-4" />;
        }
    };

    // Function to format time for display
    const formatTimeForDisplay = (dateTime) => {
        if (!dateTime) return "00:00 AM";
        try {
            const date = new Date(dateTime);
            return date.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
            });
        } catch (error) {
            return "00:00 AM";
        }
    };

    // Initialize stages if needed (only when no stages exist and no cities selected yet)
    useEffect(() => {
        if (
            !formData.trekStages &&
            (!formData.selectedCities || formData.selectedCities.length === 0)
        ) {
            updateStagesCount(formData.maxStages || 3);
        }
    }, [formData.maxStages, formData.trekStages]);

    // Update boarding stages when cities change
    useEffect(() => {
        if (
            formData.selectedCities &&
            formData.trekStages &&
            formData.selectedCities.length > 0
        ) {
            const currentBoardingStages = formData.trekStages.filter(
                (stage) => stage.type === "boarding"
            );
            const cityIds = formData.selectedCities;

            // Check if boarding stages need to be updated
            const needsUpdate =
                currentBoardingStages.length !== cityIds.length ||
                !cityIds.every((cityId) =>
                    currentBoardingStages.some(
                        (stage) => stage.city_id === cityId
                    )
                );

            if (needsUpdate) {
                // Regenerate boarding stages while preserving existing data
                const newBoardingStages = cityIds.map((cityId) => {
                    const existingStage = currentBoardingStages.find(
                        (stage) => stage.city_id === cityId
                    );

                    // Find city name from selectedCitiesData
                    const cityData = (formData.selectedCitiesData || []).find(
                        (city) => city.id === cityId
                    );
                    const cityName = cityData?.cityName || `City ${cityId}`;

                    return existingStage
                        ? {
                              ...existingStage,
                              cityName: cityName, // Update city name in case it changed
                          }
                        : {
                              type: "boarding",
                              time: "",
                              ampm: "AM",
                              destination: "",
                              transport: "",
                              city_id: cityId,
                              cityName: cityName,
                          };
                });

                // Keep existing meeting and return stages
                const meetingStages = formData.trekStages.filter(
                    (stage) => stage.type === "meeting"
                );
                const returnStages = formData.trekStages.filter(
                    (stage) => stage.type === "return"
                );

                const updatedStages = [
                    ...newBoardingStages,
                    ...meetingStages,
                    ...returnStages,
                ];
                updateField("trekStages", updatedStages);
            }
        }
    }, [formData.selectedCities]); // Removed formData.trekStages from dependencies

    return (
        <div className="space-y-8">
            {/* Add New Stage */}
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-6 rounded-xl border border-purple-200">
                <div className="flex items-center justify-between">
                    <div>
                        <Label className="text-sm font-semibold text-gray-700">
                            Trek Stages Management
                        </Label>
                        <p className="text-xs text-gray-600 mt-1">
                            Boarding and return stages are auto-managed. Add
                            meeting points as needed.
                        </p>
                        {/* Stage Breakdown */}
                        <div className="mt-3 text-xs text-gray-600">
                            {(() => {
                                const breakdown = getStageBreakdown();
                                return (
                                    <div className="flex gap-4">
                                        <span>
                                            Boarding: {breakdown.boarding}
                                        </span>
                                        <span>
                                            Meeting: {breakdown.meeting}
                                        </span>
                                        <span>Return: {breakdown.return}</span>
                                        <span className="font-semibold">
                                            Total: {breakdown.total}
                                        </span>
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                    <Button
                        type="button"
                        onClick={addNewMeetingStage}
                        className="bg-purple-600 hover:bg-purple-700 flex items-center gap-2"
                    >
                        <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                            />
                        </svg>
                        Add New Stage
                    </Button>
                </div>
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
                            {getFieldErrors("trekStages").map(
                                (error, index) => (
                                    <p key={index}>{error}</p>
                                )
                            )}
                        </AlertDescription>
                    </Alert>
                )}

                {/* Boarding Points Section */}
                {(() => {
                    // Get boarding stages with their original indices
                    const boardingStagesWithIndex = [];
                    formData.trekStages?.forEach((stage, originalIndex) => {
                        if (stage.type === "boarding") {
                            boardingStagesWithIndex.push({
                                stage,
                                originalIndex,
                            });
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
                                    {boardingStagesWithIndex.map(
                                        ({ stage, originalIndex }, index) => {
                                            const stageIndex = originalIndex;
                                            return (
                                                <Card
                                                    key={`boarding-${stage.city_id}-${index}`}
                                                    className="border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50"
                                                >
                                                    <CardHeader className="pb-3">
                                                        <CardTitle className="text-md flex items-center gap-2">
                                                            <MapPin className="h-4 w-4 text-blue-600" />
                                                            {stage.cityName ||
                                                                cities.find(
                                                                    (c) =>
                                                                        c.id ==
                                                                        stage.city_id
                                                                )?.cityName ||
                                                                `City ${
                                                                    stage.city_id ||
                                                                    index + 1
                                                                }`}
                                                        </CardTitle>
                                                    </CardHeader>
                                                    <CardContent className="space-y-4">
                                                        {/* Date & Time Picker */}
                                                        <div>
                                                            <Label className="text-sm font-medium flex items-center gap-2 mb-2">
                                                                <Calendar className="h-4 w-4" />
                                                                Date & Time
                                                            </Label>

                                                            <DateTimePicker
                                                                date={(() => {
                                                                    try {
                                                                        const autoDateTime =
                                                                            getAutoSelectedDateTime(
                                                                                stage
                                                                            );
                                                                        return dateTimeStringToDate(
                                                                            autoDateTime
                                                                        );
                                                                    } catch (error) {
                                                                        console.error(
                                                                            "Error in DateTimePicker date parsing:",
                                                                            error
                                                                        );
                                                                        return null;
                                                                    }
                                                                })()}
                                                                setDate={(
                                                                    newDate
                                                                ) => {
                                                                    // Only allow time changes for boarding points
                                                                    const firstBatchDate =
                                                                        getFirstBatchStartDate();
                                                                    if (
                                                                        firstBatchDate &&
                                                                        newDate
                                                                    ) {
                                                                        // Preserve the auto-selected date, only update time
                                                                        const newDateWithFirstBatchDate =
                                                                            new Date(
                                                                                newDate
                                                                            );
                                                                        const batchDate =
                                                                            new Date(
                                                                                firstBatchDate
                                                                            );
                                                                        newDateWithFirstBatchDate.setFullYear(
                                                                            batchDate.getFullYear()
                                                                        );
                                                                        newDateWithFirstBatchDate.setMonth(
                                                                            batchDate.getMonth()
                                                                        );
                                                                        newDateWithFirstBatchDate.setDate(
                                                                            batchDate.getDate()
                                                                        );
                                                                        updateStageDateTime(
                                                                            stageIndex,
                                                                            newDateWithFirstBatchDate
                                                                        );
                                                                    }
                                                                }}
                                                                placeholder="Auto-selected from first batch"
                                                                className="w-full"
                                                                minDate={
                                                                    exactBatchDateRange?.startDate
                                                                }
                                                                maxDate={
                                                                    exactBatchDateRange?.endDate
                                                                }
                                                            />
                                                        </div>
                                                        {/* Boarding Points */}
                                                        <div>
                                                            <div>
                                                                <Label className="text-sm font-medium">
                                                                    Boarding
                                                                    Points
                                                                </Label>
                                                            </div>
                                                            <div className="mt-1">
                                                                {(() => {
                                                                    // Find the city for this stage
                                                                    const city =
                                                                        cities.find(
                                                                            (
                                                                                c
                                                                            ) =>
                                                                                c.id ==
                                                                                stage.city_id
                                                                        );

                                                                    // Get boarding points for this city
                                                                    const boardingPoints =
                                                                        boardingPointsByCity[
                                                                            stage
                                                                                .city_id
                                                                        ] || [];
                                                                    const isLoading =
                                                                        loadingBoardingPoints[
                                                                            stage
                                                                                .city_id
                                                                        ] ||
                                                                        false;

                                                                    // Trigger boarding points fetch if not already loaded
                                                                    if (
                                                                        stage.city_id &&
                                                                        !boardingPointsByCity[
                                                                            stage
                                                                                .city_id
                                                                        ] &&
                                                                        !isLoading &&
                                                                        !requestedCities.current.has(
                                                                            stage.city_id
                                                                        )
                                                                    ) {
                                                                        requestedCities.current.add(
                                                                            stage.city_id
                                                                        );
                                                                        // Use setTimeout to avoid calling during render
                                                                        setTimeout(
                                                                            () => {
                                                                                fetchBoardingPointsForCity(
                                                                                    stage.city_id
                                                                                );
                                                                            },
                                                                            0
                                                                        );
                                                                    }

                                                                    if (
                                                                        isLoading
                                                                    ) {
                                                                        return (
                                                                            <div className="text-sm text-gray-500 italic">
                                                                                Loading
                                                                                boarding
                                                                                points...
                                                                            </div>
                                                                        );
                                                                    }

                                                                    // Show boarding point for this specific city only
                                                                    const selectedBoardingPoints =
                                                                        formData.selectedBoardingPoints ||
                                                                        [];
                                                                    const cityBoardingPoint =
                                                                        selectedBoardingPoints.find(
                                                                            (
                                                                                bp
                                                                            ) =>
                                                                                bp.cityId ===
                                                                                stage.city_id
                                                                        );

                                                                    if (
                                                                        cityBoardingPoint
                                                                    ) {
                                                                        return (
                                                                            <div className="space-y-2">
                                                                                <Input
                                                                                    value={
                                                                                        cityBoardingPoint.name
                                                                                    }
                                                                                    readOnly
                                                                                    className="bg-blue-50 border-2 border-blue-200 text-blue-800 font-medium cursor-default"
                                                                                    placeholder="No boarding point selected for this city"
                                                                                />
                                                                            </div>
                                                                        );
                                                                    } else {
                                                                        return (
                                                                            <div className="space-y-2">
                                                                                <Input
                                                                                    value=""
                                                                                    readOnly
                                                                                    className="bg-gray-50 border-2 border-gray-300 text-gray-500 cursor-default"
                                                                                    placeholder="No boarding point selected for this city"
                                                                                />
                                                                                <p className="text-xs text-gray-500">
                                                                                    Go
                                                                                    to
                                                                                    Basic
                                                                                    Information
                                                                                    section
                                                                                    to
                                                                                    select
                                                                                    cities
                                                                                    and
                                                                                    boarding
                                                                                    points
                                                                                </p>
                                                                            </div>
                                                                        );
                                                                    }
                                                                })()}
                                                            </div>
                                                        </div>
                                                        {/* Transportation */}
                                                        <div>
                                                            <Label className="text-sm font-medium">
                                                                Transportation
                                                            </Label>
                                                            <Select
                                                                value={
                                                                    stage.transport ||
                                                                    ""
                                                                }
                                                                onValueChange={(
                                                                    value
                                                                ) =>
                                                                    updateStageField(
                                                                        stageIndex,
                                                                        "transport",
                                                                        value
                                                                    )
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
                                                                        🚐
                                                                        Minibus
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
                                        }
                                    )}
                                </div>
                            </div>
                        );
                    }
                    return null;
                })()}

                {/* Meeting and Return Stages */}
                {formData.trekStages
                    ?.filter((stage) => stage.type !== "boarding")
                    .map((stage, index) => {
                        const stageIndex = formData.trekStages.findIndex(
                            (s) => s === stage
                        );
                        return (
                            <Card
                                key={index}
                                className="border-2 border-purple-200 bg-gradient-to-br from-white to-purple-50"
                            >
                                <CardHeader className="pb-4">
                                    <div className="flex items-center justify-between">
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            {stage.type === "meeting" && (
                                                <MapPin className="h-5 w-5 text-green-600" />
                                            )}
                                            {stage.type === "return" && (
                                                <ArrowLeft className="h-5 w-5 text-orange-600" />
                                            )}
                                            Stage {index + 2}:{" "}
                                            {stage.type === "meeting"
                                                ? "Next Stage"
                                                : "Return Journey"}
                                        </CardTitle>
                                        {stage.type === "meeting" && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    removeMeetingStage(
                                                        stageIndex
                                                    )
                                                }
                                                className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                                            >
                                                <svg
                                                    className="w-4 h-4"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                    />
                                                </svg>
                                            </Button>
                                        )}
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {/* Date & Time Picker - Full Width */}
                                    <div>
                                        <Label className="text-sm font-medium flex items-center gap-2 mb-2">
                                            <Clock className="h-4 w-4" />
                                            Date & Time
                                        </Label>

                                        <DateTimePicker
                                            date={dateTimeStringToDate(
                                                stage.date_time
                                            )}
                                            setDate={(newDate) =>
                                                updateStageDateTime(
                                                    stageIndex,
                                                    newDate
                                                )
                                            }
                                            placeholder={`Select ${
                                                stage.type === "return"
                                                    ? "return"
                                                    : "meeting"
                                            } date and time`}
                                            minDate={
                                                exactBatchDateRange?.startDate
                                            }
                                            maxDate={
                                                exactBatchDateRange?.endDate
                                            }
                                            className="w-full"
                                        />
                                    </div>

                                    {/* Location and Transportation - Side by Side */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {/* Location/Destination */}
                                        <div>
                                            <Label className="text-sm font-medium">
                                                {stage.type === "return"
                                                    ? "Destination"
                                                    : "Location"}
                                            </Label>
                                            <Input
                                                placeholder={
                                                    stage.type === "return"
                                                        ? "Home Location"
                                                        : "Meeting Point"
                                                }
                                                className="mt-1 border-2 focus:border-purple-500"
                                                readOnly={
                                                    stage.type === "return"
                                                }
                                                value={stage.destination || ""}
                                                onChange={
                                                    stage.type === "meeting"
                                                        ? (e) =>
                                                              updateStageField(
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
                                                    updateStageField(
                                                        stageIndex,
                                                        "transport",
                                                        value
                                                    )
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
            {(getCompletedStages().length > 0 ||
                (formData.selectedBoardingPoints &&
                    formData.selectedBoardingPoints.length > 0)) && (
                <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full">
                                <Route className="h-5 w-5 text-blue-600" />
                            </div>
                            Trek Route Preview
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-8">
                            {/* Boarding Points Section */}
                            {(() => {
                                // Show boarding points if either completed stages exist OR if boarding points are selected
                                let boardingStages =
                                    getCompletedStages().filter(
                                        (stage) => stage.type === "boarding"
                                    );

                                // Fallback: if no completed boarding stages but boarding points are selected, show those
                                if (
                                    boardingStages.length === 0 &&
                                    formData.selectedBoardingPoints &&
                                    formData.selectedBoardingPoints.length > 0
                                ) {
                                    boardingStages = (
                                        formData.trekStages || []
                                    ).filter(
                                        (stage) => stage.type === "boarding"
                                    );
                                }

                                if (boardingStages.length === 0) return null;

                                return (
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900 mb-3">
                                            Boarding Points
                                        </h3>
                                        <p className="text-sm text-gray-600 mb-4">
                                            Showing all selected source cities
                                            with their boarding points
                                        </p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {boardingStages.map(
                                                (stage, index) => (
                                                    <div
                                                        key={index}
                                                        className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm"
                                                    >
                                                        <div className="flex items-start gap-3">
                                                            <div className="w-3 h-3 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                                                            <div className="flex-1">
                                                                <h4 className="font-bold text-gray-900 mb-1">
                                                                    {stage.cityName ||
                                                                        stage.cityNames ||
                                                                        "City"}
                                                                </h4>
                                                                <div className="flex items-center gap-2 mb-2">
                                                                    <Building2 className="h-4 w-4 text-gray-500" />
                                                                    <span className="text-gray-700 font-medium">
                                                                        {(() => {
                                                                            // If destination is set, use it
                                                                            if (
                                                                                stage.destination
                                                                            ) {
                                                                                return stage.destination;
                                                                            }

                                                                            // If destination is empty but boarding points are selected, find the relevant ones
                                                                            if (
                                                                                formData.selectedBoardingPoints &&
                                                                                formData
                                                                                    .selectedBoardingPoints
                                                                                    .length >
                                                                                    0
                                                                            ) {
                                                                                const cityBoardingPoints =
                                                                                    formData.selectedBoardingPoints.filter(
                                                                                        (
                                                                                            bp
                                                                                        ) =>
                                                                                            bp.cityId ===
                                                                                            stage.city_id
                                                                                    );

                                                                                if (
                                                                                    cityBoardingPoints.length >
                                                                                    0
                                                                                ) {
                                                                                    return cityBoardingPoints
                                                                                        .map(
                                                                                            (
                                                                                                bp
                                                                                            ) =>
                                                                                                bp.name
                                                                                        )
                                                                                        .join(
                                                                                            ", "
                                                                                        );
                                                                                }

                                                                                // Fallback: use all boarding points
                                                                                return formData.selectedBoardingPoints
                                                                                    .map(
                                                                                        (
                                                                                            bp
                                                                                        ) =>
                                                                                            bp.name
                                                                                    )
                                                                                    .join(
                                                                                        ", "
                                                                                    );
                                                                            }

                                                                            return "Boarding point not set";
                                                                        })()}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                                    <Clock className="h-3 w-3" />
                                                                    <span className="font-medium">
                                                                        {stage.date_time
                                                                            ? formatTimeForDisplay(
                                                                                  stage.date_time
                                                                              )
                                                                            : "Auto-selected time"}{" "}
                                                                        •{" "}
                                                                        {stage.transport
                                                                            ? getTransportLabel(
                                                                                  stage.transport
                                                                              )
                                                                            : "🚌 Bus (default)"}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    </div>
                                );
                            })()}

                            {/* Meeting Points Section */}
                            {(() => {
                                const meetingStages =
                                    getCompletedStages().filter(
                                        (stage) => stage.type === "meeting"
                                    );
                                if (meetingStages.length === 0) return null;

                                return (
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900 mb-4">
                                            Meeting Point
                                        </h3>
                                        <div className="space-y-4">
                                            {meetingStages.map(
                                                (stage, index) => (
                                                    <div
                                                        key={index}
                                                        className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm"
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex-1">
                                                                <p className="text-gray-900 font-semibold text-lg mb-1">
                                                                    {stage.destination ||
                                                                        "Meeting Location"}
                                                                </p>
                                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                                    <Clock className="h-3 w-3" />
                                                                    <span className="font-medium">
                                                                        {formatTimeForDisplay(
                                                                            stage.date_time
                                                                        )}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="flex-shrink-0">
                                                                <MapPin className="h-5 w-5 text-blue-500" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    </div>
                                );
                            })()}

                            {/* Return Journey Section */}
                            {(() => {
                                const returnStages =
                                    getCompletedStages().filter(
                                        (stage) => stage.type === "return"
                                    );
                                if (returnStages.length === 0) return null;

                                return (
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900 mb-4">
                                            Return Journey
                                        </h3>
                                        <div className="space-y-4">
                                            {returnStages.map(
                                                (stage, index) => (
                                                    <div
                                                        key={index}
                                                        className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm"
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex-1">
                                                                <p className="text-gray-900 font-semibold text-lg mb-1">
                                                                    {stage.destination ||
                                                                        "Home Location"}
                                                                </p>
                                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                                    <Clock className="h-3 w-3" />
                                                                    <span className="font-medium">
                                                                        {formatTimeForDisplay(
                                                                            stage.date_time
                                                                        )}{" "}
                                                                        •{" "}
                                                                        {getTransportLabel(
                                                                            stage.transport
                                                                        )}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="flex-shrink-0">
                                                                <Home className="h-5 w-5 text-green-500" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            )}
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
