import React, { useState, useEffect } from "react";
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
import { Bed, Plus, X, Info, AlertTriangle } from "lucide-react";
import { useTrekForm } from "@/contexts/TrekFormContext";
import { toast } from "sonner";

const AccommodationsSection = () => {
    const { formData, updateField, validationErrors } = useTrekForm();

    // Generate accommodations based on duration nights (from original)
    const generateAccommodations = (durationNights) => {
        if (!durationNights || durationNights <= 0) return [];

        const accommodations = [];
        for (let night = 1; night <= durationNights; night++) {
            accommodations.push({
                night,
                location: "",
                type: "",
            });
        }
        return accommodations;
    };

    // Auto-generate accommodations when duration changes
    useEffect(() => {
        // Calculate nights from days if duration_nights is not set properly
        let nights = formData.duration_nights;
        if (formData.duration_days && (!nights || nights === "")) {
            nights = Math.max(0, parseInt(formData.duration_days) - 1);
        }

        if (nights !== undefined && nights >= 0) {
            const currentAccommodations = formData.accommodations || [];

            // Generate new accommodations if:
            // 1. No accommodations exist, OR
            // 2. Number of accommodations doesn't match the calculated nights
            if (
                currentAccommodations.length === 0 ||
                currentAccommodations.length !== nights
            ) {
                const newAccommodations = generateAccommodations(nights);
                updateField("accommodations", newAccommodations);
            }
        }
    }, [formData.duration_nights, formData.duration_days]);

    // Add extra accommodation manually
    const addExtraAccommodation = () => {
        const currentAccommodations = formData.accommodations || [];
        const newAccommodation = {
            night: currentAccommodations.length + 1,
            location: "",
            type: "",
        };
        updateField("accommodations", [
            ...currentAccommodations,
            newAccommodation,
        ]);
        toast.success("Extra accommodation night added");
    };

    // Remove accommodation
    const removeAccommodation = (index) => {
        const currentAccommodations = formData.accommodations || [];
        if (currentAccommodations.length <= 1) {
            toast.error("At least one accommodation is required");
            return;
        }

        const updatedAccommodations = currentAccommodations.filter(
            (_, i) => i !== index
        );
        // Re-number the accommodations
        const reNumbered = updatedAccommodations.map((acc, idx) => ({
            ...acc,
            night: idx + 1,
        }));

        updateField("accommodations", reNumbered);
        toast.success("Accommodation removed");
    };

    // Update accommodation field
    const updateAccommodationField = (index, field, value) => {
        const currentAccommodations = [...(formData.accommodations || [])];
        if (!currentAccommodations[index]) return;

        currentAccommodations[index] = {
            ...currentAccommodations[index],
            [field]: value,
        };

        updateField("accommodations", currentAccommodations);
    };

    const accommodationTypes = [
        { value: "1-star", label: "⭐ 1 Star" },
        { value: "2-star", label: "⭐⭐ 2 Star" },
        { value: "3-star", label: "⭐⭐⭐ 3 Star" },
        { value: "4-star", label: "⭐⭐⭐⭐ 4 Star" },
        { value: "5-star", label: "⭐⭐⭐⭐⭐ 5 Star" },
    ];

    return (
        <div className="space-y-6">
            {/* Instructions */}
            <Alert className="border-teal-200 bg-teal-50">
                <Bed className="h-4 w-4" />
                <AlertDescription>
                    <strong>Auto-Generated:</strong> Accommodation nights are
                    automatically created based on your trek duration. Customize
                    each night's stay details below.
                </AlertDescription>
            </Alert>

            {(!formData.duration_nights || formData.duration_nights === 0) &&
                (!formData.duration_days || formData.duration_days === 0) ? (
                <Card>
                    <CardContent className="p-6 text-center">
                        <Bed className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            Set Trek Duration First
                        </h3>
                        <p className="text-gray-600">
                            Please set your trek duration in the Pricing &
                            Duration section to auto-generate accommodation
                            nights.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {(formData.accommodations || []).map(
                        (accommodation, index) => (
                            <Card
                                key={index}
                                className="border-2 border-teal-200 bg-gradient-to-br from-white to-teal-50"
                            >
                                <CardHeader>
                                    <div className="flex justify-between items-center">
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <Bed className="h-5 w-5 text-teal-600" />
                                            Night {accommodation.night}{" "}
                                            Accommodation
                                        </CardTitle>
                                        {(formData.accommodations?.length ||
                                            0) > 1 && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        removeAccommodation(index)
                                                    }
                                                    className="text-red-600 hover:bg-red-50"
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            )}
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <Label className="text-sm font-semibold text-gray-700">
                                                Hotel Name *
                                            </Label>
                                            <Input
                                                placeholder="e.g., Mountain View Hotel, Base Camp Lodge, Resort Name"
                                                className="mt-2 h-12 border-2 focus:border-teal-500"
                                                value={
                                                    accommodation.location || ""
                                                }
                                                onChange={(e) =>
                                                    updateAccommodationField(
                                                        index,
                                                        "location",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                            {validationErrors[
                                                `accommodations.${index}.location`
                                            ] && (
                                                    <p className="text-red-500 text-xs mt-1">
                                                        {
                                                            validationErrors[
                                                            `accommodations.${index}.location`
                                                            ]
                                                        }
                                                    </p>
                                                )}
                                        </div>

                                        <div>
                                            <Label className="text-sm font-semibold text-gray-700">
                                                Accommodation Type *
                                            </Label>
                                            <Select
                                                value={accommodation.type || ""}
                                                onValueChange={(value) =>
                                                    updateAccommodationField(
                                                        index,
                                                        "type",
                                                        value
                                                    )
                                                }
                                            >
                                                <SelectTrigger className="mt-2 h-12 border-2 focus:border-teal-500">
                                                    <SelectValue placeholder="Select star rating" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {accommodationTypes.map(
                                                        (type) => (
                                                            <SelectItem
                                                                key={type.value}
                                                                value={
                                                                    type.value
                                                                }
                                                            >
                                                                {type.label}
                                                            </SelectItem>
                                                        )
                                                    )}
                                                </SelectContent>
                                            </Select>
                                            {validationErrors[
                                                `accommodations.${index}.type`
                                            ] && (
                                                    <p className="text-red-500 text-xs mt-1">
                                                        {
                                                            validationErrors[
                                                            `accommodations.${index}.type`
                                                            ]
                                                        }
                                                    </p>
                                                )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    )}

                    {/* Manual Add Accommodation Button */}
                    {/* <Card className="border-2 border-dashed border-teal-300 bg-teal-50/30">
                        <CardContent className="p-6 text-center">
                            <Button
                                type="button"
                                variant="outline"
                                className="border-teal-300 text-teal-600 hover:bg-teal-50 bg-transparent"
                                onClick={addExtraAccommodation}
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Add Extra Night (Manual)
                            </Button>
                            <p className="text-xs text-gray-500 mt-2">
                                Use this only if auto-generation doesn't match
                                your trek duration
                            </p>
                        </CardContent>
                    </Card> */}
                </div>
            )}

            {/* Guidelines */}
            <div className="bg-gradient-to-br from-teal-50 to-emerald-50 p-6 rounded-lg border-2 border-teal-200">
                <div className="flex items-center gap-2 mb-3">
                    <Info className="h-5 w-5 text-teal-600" />
                    <h4 className="text-sm font-medium text-teal-800">
                        Accommodation Guidelines:
                    </h4>
                </div>
                <ul className="text-sm text-teal-700 space-y-1">
                    <li>
                        • Provide accurate accommodation details for each night
                        of the trek
                    </li>
                    <li>
                        • Include hotel names and types to help participants
                        prepare
                    </li>
                    <li>
                        • Be honest about accommodation standards and facilities
                    </li>
                    <li>
                        • Consider weather conditions and season when planning
                        stays
                    </li>
                </ul>
            </div>

            {/* Validation Errors */}
            {validationErrors.accommodations && (
                <Alert className="border-red-200 bg-red-50">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <AlertDescription className="text-red-800">
                        {validationErrors.accommodations}
                    </AlertDescription>
                </Alert>
            )}
        </div>
    );
};

export default AccommodationsSection;
