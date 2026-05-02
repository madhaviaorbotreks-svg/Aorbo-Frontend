import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
    CheckCircle,
    XCircle,
    AlertTriangle,
    Eye,
    Send,
    Clock,
    MapPin,
    Users,
    Calendar,
    Bed,
    Activity,
    Image,
    Shield,
    FileText,
} from "lucide-react";
import { useTrekForm } from "@/contexts/TrekFormContext";
import { toast } from "sonner";

const ReviewPublishSection = () => {
    const { formData, validationErrors } = useTrekForm();
    const [isPublishing, setIsPublishing] = useState(false);

    // Get Basic Info Status
    const getBasicInfoStatus = () => {
        const requiredFields = ["title", "destination_id", "captain_id"];
        const optionalFields = [
            "short_description",
            "selectedCities",
        ];

        const completedRequired = requiredFields.filter(
            (field) =>
                formData[field] && formData[field].toString().trim() !== ""
        ).length;
        const completedOptional = optionalFields.filter(
            (field) =>
                formData[field] &&
                (Array.isArray(formData[field])
                    ? formData[field].length > 0
                    : formData[field].toString().trim() !== "")
        ).length;

        // If all required fields are complete, it's 100%
        // Optional fields don't affect completion percentage
        if (completedRequired === requiredFields.length) {
            return {
                status: "Completed",
                percentage: 100,
            };
        }

        // Calculate percentage based only on required fields
        const percentage = Math.round(
            (completedRequired / requiredFields.length) * 100
        );

        return {
            status:
                percentage > 0 ? "In Progress" : "Not Started",
            percentage,
        };
    };

    // Get Dates & Pricing Status
    const getDatesPricingStatus = () => {
        const requiredFields = [
            "duration_days",
            "duration_nights",
            "base_price",
            "max_participants",
            "selectedServiceDays",
        ];

        const completedRequired = requiredFields.filter((field) => {
            if (field === "selectedServiceDays") {
                return Array.isArray(formData[field]) && formData[field].length > 0;
            }
            if (field === "duration_nights") {
                // duration_nights can be 0 for single-day treks
                return formData[field] !== undefined && formData[field] !== null && formData[field] !== "";
            }
            return formData[field] && formData[field].toString().trim() !== "" && formData[field] > 0;
        }).length;

        // If all required fields are complete, it's 100%
        if (completedRequired === requiredFields.length) {
            return {
                status: "Completed",
                percentage: 100,
            };
        }

        // Calculate percentage based only on required fields
        const percentage = Math.round(
            (completedRequired / requiredFields.length) * 100
        );

        return {
            status:
                percentage > 0 ? "In Progress" : "Not Started",
            percentage,
        };
    };

    // Get Trek Stages Status
    const getTrekStagesStatus = () => {
        if (!formData.trekStages || formData.trekStages.length === 0) {
            return { status: "Not Started", percentage: 0 };
        }

        const completedStages = formData.trekStages.filter((stage) => {
            const hasDestination =
                stage.destination && stage.destination.trim() !== "";
            const hasTransport =
                stage.transport && stage.transport.trim() !== "";

            // For boarding stages, be more lenient - they're auto-generated
            if (stage.type === "boarding") {
                // Boarding stages are complete if they have destination and transport
                // Date/time is auto-generated and may not be explicitly set
                return hasDestination && hasTransport;
            }

            // For other stages (meeting, return), require date_time as well
            const hasDateTime =
                stage.date_time && stage.date_time.trim() !== "";
            return hasDateTime && hasDestination && hasTransport;
        }).length;

        const percentage = Math.round(
            (completedStages / formData.trekStages.length) * 100
        );

        return {
            status:
                percentage === 100
                    ? "Completed"
                    : percentage > 0
                    ? "In Progress"
                    : "Not Started",
            percentage,
        };
    };

    // Get Itinerary Status
    const getItineraryStatus = () => {
        if (!formData.itineraryDays || formData.itineraryDays.length === 0) {
            return { status: "Not Started", percentage: 0 };
        }

        // Check if each day has at least one activity filled
        const completedDays = formData.itineraryDays.filter((day) => {
            // Ensure day.activities exists and is an array
            if (!day.activities || !Array.isArray(day.activities)) {
                return false;
            }

            // Check if at least one activity has content (one activity per day is sufficient)
            const hasContent = day.activities.some(
                (activity) =>
                    activity &&
                    typeof activity === "string" &&
                    activity.trim() !== ""
            );

            return hasContent;
        }).length;

        const percentage = Math.round(
            (completedDays / formData.itineraryDays.length) * 100
        );

        return {
            status:
                percentage === 100
                    ? "Completed"
                    : percentage > 0
                    ? "In Progress"
                    : "Not Started",
            percentage,
        };
    };

    // Get Accommodations Status
    const getAccommodationsStatus = () => {
        if (!formData.accommodations || formData.accommodations.length === 0) {
            return { status: "Not Started", percentage: 0 };
        }

        const requiredFields = ["night", "type", "location"];
        const completedAccommodations = formData.accommodations.filter((acc) =>
            requiredFields.every(
                (field) => acc[field] && acc[field].toString().trim() !== ""
            )
        ).length;

        const percentage = Math.round(
            (completedAccommodations / formData.accommodations.length) * 100
        );

        return {
            status:
                percentage === 100
                    ? "Completed"
                    : percentage > 0
                    ? "In Progress"
                    : "Not Started",
            percentage,
        };
    };

    // Get Inclusions Status
    const getInclusionsStatus = () => {
        const hasInclusions =
            formData.selectedInclusions &&
            formData.selectedInclusions.length > 0;
        const hasExclusions =
            formData.customExclusions && formData.customExclusions.length > 0;

        if (hasInclusions && hasExclusions) {
            return { status: "Completed", percentage: 100 };
        } else if (hasInclusions || hasExclusions) {
            return { status: "In Progress", percentage: 50 };
        }

        return { status: "Not Started", percentage: 0 };
    };

    // Get Activities Status
    const getActivitiesStatus = () => {
        if (
            !formData.selectedActivities ||
            formData.selectedActivities.length === 0
        ) {
            return { status: "Not Started", percentage: 0 };
        }

        return { status: "Completed", percentage: 100 };
    };

    // Get Media Status
    const getMediaStatus = () => {
        if (!formData.media || formData.media.length === 0) {
            return { status: "Not Started", percentage: 0 };
        }

        return { status: "Completed", percentage: 100 };
    };

    // Get Policies Status
    const getPoliciesStatus = () => {
        const hasCancellationPolicy = formData.cancellation_policy_id;
        const hasTerms =
            formData.terms_conditions &&
            formData.terms_conditions.trim().length > 0;

        // If cancellation policy is selected, consider it complete (terms are optional)
        if (hasCancellationPolicy) {
            return { status: "Completed", percentage: 100 };
        }

        return { status: "Not Started", percentage: 0 };
    };

    // Generic section status function
    const getSectionStatus = (sectionKey, fields) => {
        switch (sectionKey) {
            case "basic":
                return getBasicInfoStatus();
            case "pricing":
                return getDatesPricingStatus();
            case "stages":
                return getTrekStagesStatus();
            case "itinerary":
                return getItineraryStatus();
            case "accommodations":
                return getAccommodationsStatus();
            case "inclusions":
                return getInclusionsStatus();
            case "activities":
                return getActivitiesStatus();
            case "media":
                return getMediaStatus();
            case "policies":
                return getPoliciesStatus();
            default:
                return { status: "Not Started", percentage: 0 };
        }
    };

    // Get overall form progress
    const getFormProgress = () => {
        // Define section weights (total should equal 100)
        const sectionWeights = {
            basic: 15, // Basic info is fundamental
            pricing: 15, // Pricing is important
            stages: 20, // Trek stages are core
            itinerary: 15, // Itinerary is important
            accommodations: 10, // Accommodations are nice to have
            inclusions: 10, // Inclusions/exclusions are important
            activities: 5, // Activities are optional
            media: 5, // Media is optional
            policies: 5, // Policies are required but simple
        };

        // Calculate weighted progress
        let totalWeightedProgress = 0;
        let totalWeight = 0;

        const basicProgress = getBasicInfoStatus();
        const pricingProgress = getDatesPricingStatus();
        const stagesProgress = getTrekStagesStatus();
        const itineraryProgress = getItineraryStatus();
        const accommodationsProgress = getAccommodationsStatus();
        const inclusionsProgress = getInclusionsStatus();
        const activitiesProgress = getActivitiesStatus();
        const mediaProgress = getMediaStatus();
        const policiesProgress = getPoliciesStatus();

        // Apply weights to each section
        totalWeightedProgress +=
            (basicProgress.percentage / 100) * sectionWeights.basic;
        totalWeightedProgress +=
            (pricingProgress.percentage / 100) * sectionWeights.pricing;
        totalWeightedProgress +=
            (stagesProgress.percentage / 100) * sectionWeights.stages;
        totalWeightedProgress +=
            (itineraryProgress.percentage / 100) * sectionWeights.itinerary;
        totalWeightedProgress +=
            (accommodationsProgress.percentage / 100) *
            sectionWeights.accommodations;
        totalWeightedProgress +=
            (inclusionsProgress.percentage / 100) * sectionWeights.inclusions;
        totalWeightedProgress +=
            (activitiesProgress.percentage / 100) * sectionWeights.activities;
        totalWeightedProgress +=
            (mediaProgress.percentage / 100) * sectionWeights.media;
        totalWeightedProgress +=
            (policiesProgress.percentage / 100) * sectionWeights.policies;

        totalWeight = Object.values(sectionWeights).reduce(
            (sum, weight) => sum + weight,
            0
        );

        const overallPercentage = Math.round(totalWeightedProgress);

        return {
            status:
                overallPercentage === 100
                    ? "Completed"
                    : overallPercentage > 0
                    ? "In Progress"
                    : "Not Started",
            percentage: overallPercentage,
        };
    };

    // Get Review Status
    const getReviewStatus = () => {
        const progress = getFormProgress();
        return {
            status:
                progress.percentage >= 80
                    ? "Ready to Publish"
                    : "Needs More Info",
            percentage: progress.percentage,
        };
    };

    const formProgress = getFormProgress();

    // Temporary test function to debug form data
    const testFormData = () => {
        if (formData.itineraryDays && Array.isArray(formData.itineraryDays)) {
            formData.itineraryDays.forEach((day, index) => {
                if (day.activities) {
                    day.activities.some((act) => act && act.trim() !== "");
                }
            });
        }
    };

    const sections = [
        {
            name: "Basic Information",
            icon: MapPin,
            fields: ["title", "destination_id"],
            status: getSectionStatus("basic", ["title", "destination_id"]),
        },
        {
            name: "Dates & Pricing",
            icon: () => <span className="text-lg font-semibold">₹</span>,
            fields: ["duration_days", "base_price", "max_participants"],
            status: getSectionStatus("pricing", [
                "duration_days",
                "base_price",
                "max_participants",
            ]),
        },
        {
            name: "Trek Stages & Route",
            icon: MapPin,
            fields: ["trekStages"],
            status: getSectionStatus("stages", ["trekStages"]),
        },
        {
            name: "Day-wise Itinerary",
            icon: Clock,
            fields: ["itineraryDays"],
            status: getSectionStatus("itinerary", ["itineraryDays"]),
        },
        {
            name: "Stays & Accommodations",
            icon: Bed,
            fields: ["accommodations"],
            status: getSectionStatus("accommodations", ["accommodations"]),
        },
        {
            name: "Inclusions & Exclusions",
            icon: FileText,
            fields: ["selectedInclusions", "customExclusions"],
            status: getSectionStatus("inclusions", ["selectedInclusions"]),
        },
        {
            name: "Activities Offered",
            icon: Activity,
            fields: ["selectedActivities"],
            status: getSectionStatus("activities", ["selectedActivities"]),
        },
        {
            name: "Media & Visuals",
            icon: Image,
            fields: ["media"],
            status: getSectionStatus("media", []),
        },
        {
            name: "Trek Policies",
            icon: Shield,
            fields: ["cancellation_policy_id"],
            status: getSectionStatus("policies", ["cancellation_policy_id"]),
        },
    ];

    const completedSections = sections.filter(
        (s) => s.status.status === "Completed"
    ).length;
    const totalSections = sections.length;
    const completionPercentage = Math.round(
        (completedSections / totalSections) * 100
    );

    const canPublish = sections.every((s) => s.status.status === "Completed");

    // Handle submit
    const handlePublish = async () => {
        if (!canPublish) {
            toast.error("Please complete all sections before submitting");
            return;
        }

        setIsPublishing(true);
        try {
            // API call to submit trek
            toast.success("Trek submitted successfully!");
        } catch (error) {
            toast.error("Failed to submit trek");
        } finally {
            setIsPublishing(false);
        }
    };

    return (
        <div className="space-y-8">
            <Alert className="border-blue-200 bg-blue-50">
                <Eye className="h-4 w-4" />
                <AlertDescription>
                    <strong>Final Review:</strong> Please review all the
                    information before submitting your trek. Make sure all
                    required fields are completed.
                </AlertDescription>
            </Alert>

            {/* Form Progress */}
            <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-blue-600" />
                        Form Completion Progress
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">
                                Overall Progress
                            </span>
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-blue-600">
                                    {formProgress.percentage}%
                                </span>
                            </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${formProgress.percentage}%` }}
                            ></div>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-500">
                                Status:
                            </span>
                            <span
                                className={`text-xs font-medium px-2 py-1 rounded-full ${
                                    formProgress.status === "Completed"
                                        ? "bg-green-100 text-green-800"
                                        : formProgress.status === "In Progress"
                                        ? "bg-yellow-100 text-yellow-800"
                                        : "bg-red-100 text-red-800"
                                }`}
                            >
                                {formProgress.status}
                            </span>
                        </div>

                        {/* Validation Errors Display */}
                        {Object.keys(validationErrors).length > 0 && (
                            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <AlertTriangle className="h-4 w-4 text-red-600" />
                                        <span className="text-sm font-medium text-red-800">
                                            Validation Errors
                                        </span>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    {Object.entries(validationErrors)
                                        .filter(
                                            ([field]) =>
                                                ![
                                                    "captain_id",
                                                    "badge_id",
                                                    "cancellation_policy_id",
                                                    "trekking_rules",
                                                ].includes(field)
                                        )
                                        .map(([field, errors]) => (
                                            <div
                                                key={field}
                                                className="text-xs"
                                            >
                                                <span className="font-medium text-red-700 capitalize">
                                                    {field.replace(/_/g, " ")}:
                                                </span>
                                                <ul className="ml-4 mt-1 space-y-1">
                                                    {Array.isArray(errors) ? (
                                                        errors.map(
                                                            (error, index) => (
                                                                <li
                                                                    key={index}
                                                                    className="text-red-600"
                                                                >
                                                                    • {error}
                                                                </li>
                                                            )
                                                        )
                                                    ) : (
                                                        <li className="text-red-600">
                                                            • {errors}
                                                        </li>
                                                    )}
                                                </ul>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        )}

                        {/* Section-by-Section Progress */}
                        <div className="mt-4 space-y-3">
                            <h4 className="text-sm font-medium text-gray-700">
                                Section Progress:
                            </h4>
                            <div className="space-y-2">
                                {/* Basic Information */}
                                <div className="flex items-center justify-between p-2 bg-white rounded border">
                                    <span className="text-xs font-medium">
                                        Basic Information
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`text-xs px-2 py-1 rounded-full ${
                                                getBasicInfoStatus().status ===
                                                "Completed"
                                                    ? "bg-green-100 text-green-800"
                                                    : getBasicInfoStatus()
                                                          .status ===
                                                      "In Progress"
                                                    ? "bg-yellow-100 text-yellow-800"
                                                    : "bg-red-100 text-red-800"
                                            }`}
                                        >
                                            {getBasicInfoStatus().percentage}%
                                        </span>
                                        {(validationErrors.title ||
                                            validationErrors.destination) && (
                                            <AlertTriangle className="h-3 w-3 text-red-500" />
                                        )}
                                    </div>
                                </div>

                                {/* Dates & Pricing */}
                                <div className="flex items-center justify-between p-2 bg-white rounded border">
                                    <span className="text-xs font-medium">
                                        Dates & Pricing
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`text-xs px-2 py-1 rounded-full ${
                                                getDatesPricingStatus()
                                                    .status === "Completed"
                                                    ? "bg-green-100 text-green-800"
                                                    : getDatesPricingStatus()
                                                          .status ===
                                                      "In Progress"
                                                    ? "bg-yellow-100 text-yellow-800"
                                                    : "bg-red-100 text-red-800"
                                            }`}
                                        >
                                            {getDatesPricingStatus().percentage}
                                            %
                                        </span>
                                        {(validationErrors.duration_days ||
                                            validationErrors.base_price ||
                                            validationErrors.max_participants) && (
                                            <AlertTriangle className="h-3 w-3 text-red-500" />
                                        )}
                                    </div>
                                </div>

                                {/* Trek Stages & Route */}
                                <div className="flex items-center justify-between p-2 bg-white rounded border">
                                    <span className="text-xs font-medium">
                                        Trek Stages & Route
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`text-xs px-2 py-1 rounded-full ${
                                                getTrekStagesStatus().status ===
                                                "Completed"
                                                    ? "bg-green-100 text-green-800"
                                                    : getTrekStagesStatus()
                                                          .status ===
                                                      "In Progress"
                                                    ? "bg-yellow-100 text-yellow-800"
                                                    : "bg-red-100 text-red-800"
                                            }`}
                                        >
                                            {getTrekStagesStatus().percentage}%
                                        </span>
                                        {validationErrors.trekStages && (
                                            <AlertTriangle className="h-3 w-3 text-red-500" />
                                        )}
                                    </div>
                                </div>

                                {/* Day-wise Itinerary */}
                                <div className="flex items-center justify-between p-2 bg-white rounded border">
                                    <span className="text-xs font-medium">
                                        Day-wise Itinerary
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`text-xs px-2 py-1 rounded-full ${
                                                getItineraryStatus().status ===
                                                "Completed"
                                                    ? "bg-green-100 text-green-800"
                                                    : getItineraryStatus()
                                                          .status ===
                                                      "In Progress"
                                                    ? "bg-yellow-100 text-yellow-800"
                                                    : "bg-red-100 text-red-800"
                                            }`}
                                        >
                                            {getItineraryStatus().percentage}%
                                        </span>
                                        {validationErrors.itineraryDays && (
                                            <AlertTriangle className="h-3 w-3 text-red-500" />
                                        )}
                                    </div>
                                </div>

                                {/* Stays & Accommodations */}
                                <div className="flex items-center justify-between p-2 bg-white rounded border">
                                    <span className="text-xs font-medium">
                                        Stays & Accommodations
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`text-xs px-2 py-1 rounded-full ${
                                                getAccommodationsStatus()
                                                    .status === "Completed"
                                                    ? "bg-green-100 text-green-800"
                                                    : getAccommodationsStatus()
                                                          .status ===
                                                      "In Progress"
                                                    ? "bg-yellow-100 text-yellow-800"
                                                    : "bg-red-100 text-red-800"
                                            }`}
                                        >
                                            {
                                                getAccommodationsStatus()
                                                    .percentage
                                            }
                                            %
                                        </span>
                                        {validationErrors.accommodations && (
                                            <AlertTriangle className="h-3 w-3 text-red-500" />
                                        )}
                                    </div>
                                </div>

                                {/* Inclusions & Exclusions */}
                                <div className="flex items-center justify-between p-2 bg-white rounded border">
                                    <span className="text-xs font-medium">
                                        Inclusions & Exclusions
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`text-xs px-2 py-1 rounded-full ${
                                                getInclusionsStatus().status ===
                                                "Completed"
                                                    ? "bg-green-100 text-green-800"
                                                    : getInclusionsStatus()
                                                          .status ===
                                                      "In Progress"
                                                    ? "bg-yellow-100 text-yellow-800"
                                                    : "bg-red-100 text-red-800"
                                            }`}
                                        >
                                            {getInclusionsStatus().percentage}%
                                        </span>
                                        {(validationErrors.selectedInclusions ||
                                            validationErrors.customExclusions) && (
                                            <AlertTriangle className="h-3 w-3 text-red-500" />
                                        )}
                                    </div>
                                </div>

                                {/* Activities Offered */}
                                <div className="flex items-center justify-between p-2 bg-white rounded border">
                                    <span className="text-xs font-medium">
                                        Activities Offered
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`text-xs px-2 py-1 rounded-full ${
                                                getActivitiesStatus().status ===
                                                "Completed"
                                                    ? "bg-green-100 text-green-800"
                                                    : getActivitiesStatus()
                                                          .status ===
                                                      "In Progress"
                                                    ? "bg-yellow-100 text-yellow-800"
                                                    : "bg-red-100 text-red-800"
                                            }`}
                                        >
                                            {getActivitiesStatus().percentage}%
                                        </span>
                                        {validationErrors.selectedActivities && (
                                            <AlertTriangle className="h-3 w-3 text-red-500" />
                                        )}
                                    </div>
                                </div>

                                {/* Media & Visuals */}
                                <div className="flex items-center justify-between p-2 bg-white rounded border">
                                    <span className="text-xs font-medium">
                                        Media & Visuals
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`text-xs px-2 py-1 rounded-full ${
                                                getMediaStatus().status ===
                                                "Completed"
                                                    ? "bg-green-100 text-green-800"
                                                    : getMediaStatus()
                                                          .status ===
                                                      "In Progress"
                                                    ? "bg-yellow-100 text-yellow-800"
                                                    : "bg-red-100 text-red-800"
                                            }`}
                                        >
                                            {getMediaStatus().percentage}%
                                        </span>
                                        {validationErrors.media && (
                                            <AlertTriangle className="h-3 w-3 text-red-500" />
                                        )}
                                    </div>
                                </div>

                                {/* Trek Policies */}
                                <div className="flex items-center justify-between p-2 bg-white rounded border">
                                    <span className="text-xs font-medium">
                                        Trek Policies
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`text-xs px-2 py-1 rounded-full ${
                                                getPoliciesStatus().status ===
                                                "Completed"
                                                    ? "bg-green-100 text-green-800"
                                                    : getPoliciesStatus()
                                                          .status ===
                                                      "In Progress"
                                                    ? "bg-yellow-100 text-yellow-800"
                                                    : "bg-red-100 text-red-800"
                                            }`}
                                        >
                                            {getPoliciesStatus().percentage}%
                                        </span>
                                        {validationErrors.cancellation_policy_id && (
                                            <AlertTriangle className="h-3 w-3 text-red-500" />
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default ReviewPublishSection;
