import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, X, Calendar, Clock, MapPin, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useTrekForm } from "@/contexts/TrekFormContext";
import { toast } from "sonner";
import { validateDay0Activities, runTestCases } from "@/lib/day0TravelLogic";

const ItinerarySection = () => {
    const { formData, updateField, validationErrors, clearFieldError } = useTrekForm();

    // Initialize itinerary starting from Day 1 (no Day-0 in itinerary)
    React.useEffect(() => {
        if (!formData.itineraryDays || formData.itineraryDays.length === 0) {
            const totalDays = parseInt(formData.duration_days) || 1;
            // Create itinerary only for actual trek days (Day 1, Day 2, Day 3, etc.)
            const initialItinerary = Array.from(
                { length: totalDays },
                (_, index) => {
                    const dayNumber = index + 1; // index 0 becomes Day-1, index 1 becomes Day-2, etc.
                    return {
                        day: dayNumber,
                        dayLabel: `Day ${dayNumber}${dayNumber === 1 ? ' (Trek Start)' : ''}`,
                        isTravel: false,
                        activities: ["", "", "", "", ""], // Max 5 activities for trek days
                    };
                }
            );
            updateField("itineraryDays", initialItinerary);
        }
    }, [formData.duration_days, formData.itineraryDays, updateField]);

    // Handle itinerary field change - with Day-0 validation
    const handleActivityChange = (dayIndex, activityIndex, value) => {
        const itinerary = [...(formData.itineraryDays || [])];
        const currentDay = itinerary[dayIndex];

        // Prevent editing Day-0 (travel day) activities
        if (currentDay?.isTravel) {
            toast.error("Day-0 is reserved for travel only. Trek activities must start from Day-1.");
            return;
        }

        const activities = [
            ...(currentDay?.activities || ["", "", "", "", ""]),
        ];
        activities[activityIndex] = value;
        itinerary[dayIndex] = {
            ...currentDay,
            activities,
        };
        updateField("itineraryDays", itinerary);
        
        // Clear validation error if at least one day has activities
        if (validationErrors.itineraryDays || validationErrors.itinerary) {
            const hasActivities = itinerary.some(day => 
                day.activities && day.activities.some(activity => 
                    activity && activity.trim() !== ""
                )
            );
            
            if (hasActivities) {
                clearFieldError('itineraryDays');
                clearFieldError('itinerary');
            }
        }
    };

    // Sync itinerary with duration changes - only trek days (Day 1, Day 2, etc.)
    React.useEffect(() => {
        const expectedDays = parseInt(formData.duration_days) || 1;
        const currentItinerary = formData.itineraryDays || [];

        if (currentItinerary.length !== expectedDays) {
            const newItinerary = [...currentItinerary];

            if (newItinerary.length < expectedDays) {
                // Add missing trek days
                for (let i = newItinerary.length; i < expectedDays; i++) {
                    const dayNumber = i + 1; // i=0 becomes Day-1, i=1 becomes Day-2, etc.
                    newItinerary.push({
                        day: dayNumber,
                        dayLabel: `Day ${dayNumber}${dayNumber === 1 ? ' (Trek Start)' : ''}`,
                        isTravel: false,
                        activities: ["", "", "", "", ""],
                    });
                }
            } else {
                // Remove extra days
                newItinerary.splice(expectedDays);
            }

            updateField("itineraryDays", newItinerary);
        }
    }, [formData.duration_days]);

    // Add extra itinerary day function - following Day-0 logic
    const addExtraItineraryDay = () => {
        const itinerary = [...(formData.itineraryDays || [])];
        // Find the highest day number and add 1
        const maxDayNumber = Math.max(...itinerary.map(day => day.day));
        const newDayNumber = maxDayNumber + 1;

        itinerary.push({
            day: newDayNumber,
            dayLabel: `Day ${newDayNumber}`,
            isTravel: false,
            activities: ["", "", "", "", ""],
        });
        updateField("itineraryDays", itinerary);
    };

    // Test Day-0 logic implementation
    const testDay0Logic = () => {
        const testResults = runTestCases();
        const validationResult = validateDay0Activities(formData.itineraryDays);

        console.log("📋 Day-0 Logic Test Results:", testResults);
        console.log("✅ Current Itinerary Validation:", validationResult);

        if (validationResult.isValid) {
            toast.success(
                `Day-0 Logic Tests: ${testResults.passed}/${testResults.totalTests} passed. Current itinerary is valid.`
            );
        } else {
            toast.error(
                `Validation Error: ${validationResult.errors.join(", ")}`
            );
        }
    };

    if (!formData.duration_days || formData.duration_days <= 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        Daily Itinerary
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-center py-8">
                        <div className="text-center">
                            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-600">
                                Please set the trek duration first to create the
                                itinerary
                            </p>
                            <p className="text-sm text-gray-500 mt-1">
                                Go to "Dates & Pricing" section and set the
                                number of days
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            {/* Day-0 Travel Logic Alert */}
            <Alert className="border-blue-200 bg-blue-50">
                <Clock className="h-4 w-4" />
                <AlertDescription>
                    <strong>Day-0 Travel Logic:</strong> For a {formData.duration_days}D/{formData.duration_nights}N trek:
                    <br />• <strong>Day-0</strong>: Mandatory travel day (departure to trek location)
                    <br />• <strong>Day-1</strong>: Trek start date
                    <br />• <strong>Last Day</strong>: Trek completion/return
                    <br />• <strong>Nights</strong>: {formData.duration_nights} ({formData.duration_days - 1} nights)
                </AlertDescription>
            </Alert>

            {/* Itinerary Days */}
            <div className="space-y-6">
                {(formData.itineraryDays || []).map((day, dayIndex) => (
                    <Card
                        key={dayIndex}
                        className="border-2 border-indigo-200 bg-gradient-to-br from-white to-indigo-50"
                    >
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2 text-indigo-600">
                                <Clock className="h-5 w-5 text-indigo-600" />
                                {day.dayLabel || `Day ${day.day}`}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Activities - Different handling for travel vs trek days */}
                            <div className="space-y-4">
                                <div>
                                    <Label className="text-sm font-medium">
                                        Trek Activities (Max 5 per day)
                                    </Label>
                                    {/* All days are trek days - editable activities */}
                                    <div className="space-y-3 mt-2">
                                        {Array.from(
                                            { length: 5 },
                                            (_, activityIndex) => (
                                                <div
                                                    key={activityIndex}
                                                    className="flex items-center space-x-2"
                                                >
                                                    <Badge
                                                        variant="secondary"
                                                        className="min-w-[2rem] justify-center bg-indigo-100 text-indigo-800 text-xs"
                                                    >
                                                        {activityIndex + 1}
                                                    </Badge>
                                                    <Input
                                                        placeholder={`Activity ${
                                                            activityIndex + 1
                                                        } (e.g., ${
                                                            activityIndex === 0
                                                                ? day.day === 1
                                                                    ? "Trek commencement ceremony"
                                                                    : "Early morning trek"
                                                                : activityIndex === 1
                                                                ? "Trek to checkpoint"
                                                                : activityIndex === 2
                                                                ? "Lunch and rest"
                                                                : activityIndex === 3
                                                                ? "Evening activities"
                                                                : "Night rest at campsite"
                                                        })`}
                                                        value={
                                                            day.activities?.[
                                                                activityIndex
                                                            ] || ""
                                                        }
                                                        onChange={(e) =>
                                                            handleActivityChange(
                                                                dayIndex,
                                                                activityIndex,
                                                                e.target.value
                                                            )
                                                        }
                                                        className="border-2 focus:border-indigo-500"
                                                    />
                                                </div>
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Add Extra Day Button - Match original styling */}
            {/* <Card className="border-2 border-indigo-200 bg-gradient-to-br from-white to-indigo-50">
                <CardContent className="p-6 text-center">
                    <div className="flex flex-col gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            className="border-indigo-300 text-indigo-600 hover:bg-indigo-50 bg-transparent"
                            onClick={addExtraItineraryDay}
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Extra Day (Manual)
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="border-green-300 text-green-600 hover:bg-green-50 bg-transparent"
                            onClick={testDay0Logic}
                        >
                            Test Day-0 Logic (Debug)
                        </Button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                        Use this only if auto-generation doesn't match your trek
                        duration
                    </p>
                </CardContent>
            </Card> */}

            {/* Validation Errors */}
            {(validationErrors.itinerary || validationErrors.itineraryDays) && (
                <Alert className="border-red-200 bg-red-50">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <AlertDescription className="text-red-800">
                        {Array.isArray(
                            validationErrors.itinerary ||
                                validationErrors.itineraryDays
                        ) ? (
                            (
                                validationErrors.itinerary ||
                                validationErrors.itineraryDays
                            ).map((error, index) => <p key={index}>{error}</p>)
                        ) : (
                            <p>
                                {validationErrors.itinerary ||
                                    validationErrors.itineraryDays}
                            </p>
                        )}
                    </AlertDescription>
                </Alert>
            )}
        </div>
    );
};

export default ItinerarySection;
