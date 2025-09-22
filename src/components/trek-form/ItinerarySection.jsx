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

const ItinerarySection = () => {
    const { formData, updateField, validationErrors } = useTrekForm();

    // Initialize itinerary if empty
    React.useEffect(() => {
        if (!formData.itineraryDays || formData.itineraryDays.length === 0) {
            const initialDays = parseInt(formData.duration_days) || 1;
            const initialItinerary = Array.from(
                { length: initialDays },
                (_, index) => ({
                    day: index + 1,
                    activities: ["", "", "", "", ""], // Max 5 activities to match original
                })
            );
            updateField("itineraryDays", initialItinerary);
        }
    }, [formData.duration_days, formData.itineraryDays, updateField]);

    // Handle itinerary field change - simplified for activities-only format
    const handleActivityChange = (dayIndex, activityIndex, value) => {
        const itinerary = [...(formData.itineraryDays || [])];
        const activities = [
            ...(itinerary[dayIndex]?.activities || ["", "", "", "", ""]),
        ];
        activities[activityIndex] = value;
        itinerary[dayIndex] = {
            ...itinerary[dayIndex],
            activities,
        };
        updateField("itineraryDays", itinerary);
    };

    // Sync itinerary with duration changes
    React.useEffect(() => {
        const expectedDays = parseInt(formData.duration_days) || 1;
        const currentItinerary = formData.itineraryDays || [];

        if (currentItinerary.length !== expectedDays) {
            const newItinerary = [...currentItinerary];

            if (newItinerary.length < expectedDays) {
                // Add missing days
                for (let i = newItinerary.length; i < expectedDays; i++) {
                    newItinerary.push({
                        day: i + 1,
                        activities: ["", "", "", "", ""], // Max 5 activities to match original
                    });
                }
            } else {
                // Remove extra days
                newItinerary.splice(expectedDays);
            }

            updateField("itineraryDays", newItinerary);
        }
    }, [formData.duration_days]);

    // Add extra itinerary day function to match original
    const addExtraItineraryDay = () => {
        const itinerary = [...(formData.itineraryDays || [])];
        itinerary.push({
            day: itinerary.length + 1,
            activities: ["", "", "", "", ""],
        });
        updateField("itineraryDays", itinerary);
    };

    // Debug function to test itinerary status
    const testItineraryData = () => {};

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
            {/* Auto-Generated Days Alert */}
            <Alert className="border-indigo-200 bg-indigo-50">
                <Clock className="h-4 w-4" />
                <AlertDescription>
                    <strong>Auto-Generated Days:</strong> Based on your trek
                    duration ({formData.duration_days} days), each day should
                    include a title and detailed activities.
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
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Clock className="h-5 w-5 text-indigo-600" />
                                Day {day.day} Itinerary
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Activities - Max 5 per day to match original */}
                            <div className="space-y-4">
                                <div>
                                    <Label className="text-sm font-medium">
                                        Activities (Max 5 per day)
                                    </Label>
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
                                                                ? "Early morning departure"
                                                                : activityIndex ===
                                                                  1
                                                                ? "Trek to base camp"
                                                                : activityIndex ===
                                                                  2
                                                                ? "Lunch and rest"
                                                                : activityIndex ===
                                                                  3
                                                                ? "Evening activities"
                                                                : "Night rest"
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
            <Card className="border-2 border-indigo-200 bg-gradient-to-br from-white to-indigo-50">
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
                            onClick={testItineraryData}
                        >
                            Test Itinerary Data (Debug)
                        </Button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                        Use this only if auto-generation doesn't match your trek
                        duration
                    </p>
                </CardContent>
            </Card>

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
