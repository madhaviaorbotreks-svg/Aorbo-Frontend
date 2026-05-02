import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import {
    CheckCircle,
    AlertCircle,
    Loader2,
    Save,
    Send,
    ArrowLeft,
    MapPin,
    CalendarDays,
    Package,
    Mountain,
    Calendar,
    Shield,
    ChevronDown,
    ChevronUp,
    Bed,
} from "lucide-react";
import { TrekFormProvider, useTrekForm } from "@/contexts/TrekFormContext";
import { useTrekFormValidation } from "@/hooks/useTrekFormValidation";

// Import all form sections
import BasicInfoSection from "./BasicInfoSection";
import DatesPricingSection from "./DatesPricingSection";
import AccommodationsSection from "./AccommodationsSection";
import ActivitiesSection from "./ActivitiesSection";
import MediaUploadSection from "./MediaUploadSection";
import InclusionsSection from "./InclusionsSection";
import TrekStagesSection from "./TrekStagesSection";
import ItinerarySection from "./ItinerarySection";
import PoliciesSection from "./PoliciesSection";
import ReviewPublishSection from "./ReviewPublishSection";

import { apiVendor } from "@/lib/api";
import { apiTrekUnified } from "@/lib/apiTrekUnified";
import { toast } from "sonner";
import {
    extractStageTemplate,
    generateStagesFromTemplate,
    hasTemplateData,
} from "@/lib/trekDateUtils";
import {
    transformTrekFormToApiPayload,
    validateTrekPayload,
} from "@/lib/trekApiTransformer";

const TrekFormContent = () => {
    const { formData, validationErrors, setValidationErrors } = useTrekForm();
    const { validateForm } = useTrekFormValidation();
    const navigate = useNavigate();

    // Local state
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [activeAccordion, setActiveAccordion] = useState(["basic-info"]);

    // Expand/Collapse All Functions (from original)
    const expandAllAccordions = () => {
        const allAccordionValues = [
            "basic-info",
            "dates-pricing",
            "stages",
            "itinerary",
            "accommodations",
            "inclusions",
            "activities",
            "media",
            "policies",
            "review",
        ];
        setActiveAccordion(allAccordionValues);
    };

    const collapseAllAccordions = () => {
        setActiveAccordion([]);
    };

    // Status calculation functions
    const getBasicInfoStatus = () => {
        const fields = [
            !!formData.title?.trim(),
            !!formData.destination_id,
            (formData.selectedCities?.length ?? 0) >= 1,
            !!formData.captain_id?.trim(),
            (formData.selectedBoardingPoints?.length ?? 0) >= 1 // Added boarding points check
        ];
        const completed = fields.filter(Boolean).length;
        const total = fields.length;
        const missing = [];

        if (!formData.title?.trim()) missing.push("Title");
        if (!formData.destination_id) missing.push("Destination");
        if (!formData.selectedCities?.length) missing.push("Cities");
        if (!formData.captain_id) missing.push("Captain");
        if (!formData.selectedBoardingPoints?.length) missing.push("Boarding Points");

        return {
            completed,
            total,
            percentage: Math.round((completed / total) * 100),
            status:
                completed === total
                    ? "Completed"
                    : completed > 0
                        ? "In Progress"
                        : "Not Started",
            debugInfo: { missing },
        };
    };

    const getDatesPricingStatus = () => {
        const fields = [
            formData.duration_days > 0,
            formData.duration_nights >= 0,
            formData.base_price > 0,
            formData.max_participants > 0,
            formData.selectedServiceDays?.length > 0,
        ];
        const completed = fields.filter(Boolean).length;

        return {
            completed,
            total: 5,
            percentage: Math.round((completed / 5) * 100),
            status:
                completed === 5
                    ? "Completed"
                    : completed > 2
                        ? "In Progress"
                        : "Not Started",
        };
    };

    const getStagesStatus = () => {
        const stages = formData.trekStages || [];

        const completedStages = stages.filter((stage, index) => {
            const hasDate = stage.date_time && stage.date_time.trim() !== "";
            const hasDestination =
                stage.destination && stage.destination.trim() !== "";
            const hasTransport =
                stage.transport && stage.transport.trim() !== "";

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

                // Boarding stages are complete if they have destination, transport, and relevant boarding points
                // Don't require strict date validation since these are auto-generated
                const isValid =
                    hasDestination && hasTransport && hasRelevantBoardingPoints;
                return isValid;
            }

            // For other stages (meeting, return), require all fields including date
            const isValid = hasDate && hasDestination && hasTransport;
            return isValid;
        });

        const completionPercentage =
            stages.length > 0
                ? Math.round((completedStages.length / stages.length) * 100)
                : 0;

        return {
            completed: completedStages.length,
            total: stages.length,
            percentage: completionPercentage,
            status:
                completedStages.length === stages.length && stages.length > 0
                    ? "Completed"
                    : completedStages.length > 0
                        ? "In Progress"
                        : "Not Started",
        };
    };

    const getAccommodationsStatus = () => {
        const accommodations = formData.accommodations || [];
        const completedAccommodations = accommodations.filter(
            (acc) => acc.location && acc.type
        );
        const completionPercentage =
            accommodations.length > 0
                ? Math.round(
                    (completedAccommodations.length / accommodations.length) *
                    100
                )
                : 0;

        return {
            completed: completedAccommodations.length,
            total: accommodations.length,
            percentage: completionPercentage,
            status:
                completedAccommodations.length === accommodations.length &&
                    accommodations.length > 0
                    ? "Completed"
                    : completedAccommodations.length > 0
                        ? "In Progress"
                        : "Not Started",
        };
    };

    const getInclusionsStatus = () => {
        const hasInclusions =
            (formData.selectedInclusions?.length || 0) +
            (formData.customInclusions?.length || 0) >
            0;
        return {
            completed: hasInclusions ? 1 : 0,
            total: 1,
            percentage: hasInclusions ? 100 : 0,
            status: hasInclusions ? "Completed" : "Not Started",
        };
    };

    const getActivitiesStatus = () => {
        const hasActivities =
            (formData.selectedActivities?.length || 0) +
            (formData.customActivities?.length || 0) >
            0;
        return {
            completed: hasActivities ? 1 : 0,
            total: 1,
            percentage: hasActivities ? 100 : 0,
            status: hasActivities ? "Completed" : "Not Started",
        };
    };

    const getBoardingPointsStatus = () => {
        const hasBoardingPoints = formData.selectedBoardingPoints?.length > 0;
        return {
            completed: hasBoardingPoints ? 1 : 0,
            total: 1,
            percentage: hasBoardingPoints ? 100 : 0,
            status: hasBoardingPoints ? "Completed" : "Not Started",
        };
    };

    const getOverallProgress = () => {
        const sections = [
            getBasicInfoStatus(),
            getDatesPricingStatus(),
            getStagesStatus(),
            getAccommodationsStatus(),
            getInclusionsStatus(),
            getActivitiesStatus(),
            getBoardingPointsStatus(),
        ];

        const totalSections = sections.length;
        const completedSections = sections.filter(
            (section) => section.status === "Completed"
        ).length;
        const overallPercentage = Math.round(
            (completedSections / totalSections) * 100
        );

        return {
            completedSections,
            totalSections,
            percentage: overallPercentage,
            status:
                completedSections === totalSections
                    ? "Completed"
                    : completedSections > 0
                        ? "In Progress"
                        : "Not Started",
        };
    };

    // Helper function to get status color classes
    const getStatusColor = (status) => {
        switch (status) {
            case "Completed":
                return "bg-green-100 text-green-800";
            case "In Progress":
                return "bg-yellow-100 text-yellow-800";
            default:
                return "bg-red-100 text-red-800";
        }
    };

    // Helper function to get status badge classes
    const getStatusBadge = (status) => {
        const baseClasses = "text-xs font-medium px-2 py-1 rounded";
        switch (status) {
            case "Completed":
                return `${baseClasses} bg-green-100 text-green-800`;
            case "In Progress":
                return `${baseClasses} bg-yellow-100 text-yellow-800`;
            default:
                return `${baseClasses} bg-red-100 text-red-800`;
        }
    };

    // BUG FIX: Locked Stages & Routes section — access is now
    // restricted until Dates & Pricing section is fully completed.
    const handleAccordionChange = (newValue) => {
        // Check if user is trying to open the stages section
        const isOpeningStages =
            newValue.includes("stages") && !activeAccordion.includes("stages");

        if (isOpeningStages) {
            const datesPricingStatus = getDatesPricingStatus();
            if (datesPricingStatus.status !== "Completed") {
                toast.error(
                    "Please complete Dates & Pricing before configuring Stages & Routes."
                );
                // Remove stages from the new value so it doesn't open
                const filtered = newValue.filter((v) => v !== "stages");
                setActiveAccordion(filtered);
                return;
            }
        }

        // If opening a new section, collapse the current one
        if (newValue.length > 0) {
            const newSection = newValue[newValue.length - 1]; // Get the latest opened section
            const currentSections = activeAccordion;

            // If this is a different section than what's currently open
            if (
                currentSections.length === 1 &&
                currentSections[0] !== newSection
            ) {
                // Auto-collapse: only keep the new section open
                setActiveAccordion([newSection]);
            } else if (currentSections.length > 1) {
                // If multiple sections are open, collapse all except the new one
                setActiveAccordion([newSection]);
            } else {
                // Normal behavior for single section
                setActiveAccordion(newValue);
            }
        } else {
            // Allow closing all sections
            setActiveAccordion(newValue);
        }
    };

    // Handle save as draft
    const handleSaveAsDraft = async () => {
        setIsSaving(true);
        try {
            // Use optimized payload transformation for draft as well
            const optimizedPayload = transformTrekFormToApiPayload(formData);
            const trekData = {
                ...optimizedPayload,
                status: "draft",
            };

            const response = await apiVendor.createTrek(trekData);
            if (response.success) {
                toast.success("Trek saved as draft successfully!");
                navigate("/vendor/treks");
            } else {
                toast.error(response.message || "Failed to save trek as draft");
            }
        } catch (error) {
            toast.error("Failed to save trek as draft. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    // Handle form submission (from original)
    const handleSubmit = async (e) => {
        e.preventDefault();
        await handleSubmitForReview();
    };

    // Handle submit for review
    const handleSubmitForReview = async () => {
        console.log('Full formData:', formData);
        const optimizedPayload = transformTrekFormToApiPayload(formData);
        const validation = validateTrekPayload(optimizedPayload);
        if (!validation.isValid) {
            // BUG FIX: Added validation to ensure Inclusions field is
            // required before trek creation is allowed. Trek creation is
            // now blocked if Inclusions are empty.
            // BUG FIX: Added validation to ensure Exclusions field is
            // required before trek creation is allowed. Trek creation is
            // now blocked if Exclusions are empty.
            // Push errors into context so inline UI error messages appear in each section.
            setValidationErrors(validation.errors);
            // BUG FIX: Added inline error messages and field highlighting
            // for empty red star (*) marked fields. Auto-scroll applied
            // to the first empty required field on submission attempt.
            setTimeout(() => {
                const firstError = document.querySelector('[id$="-error"], .border-red-500');
                if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);
            toast.error(
                `Validation failed: ${Object.values(validation.errors)[0]}`
            );
            return;
        }

        setIsSubmitting(true);
        try {
            // Generate batch data for the optimized payload
            const generateBatchDataAndStages = () => {
                const batches = [];
                let batchSpecificTrekStages = [];

                let datesToProcess = [];

                if (optimizedPayload.selectedServiceDates?.length > 0) {
                    datesToProcess = optimizedPayload.selectedServiceDates.map(
                        (date) => new Date(date)
                    );
                } else {
                    return { batches: [], trekStages: [] };
                }

                // Check if we have template data from trek stages
                const hasTemplate = hasTemplateData(
                    optimizedPayload.trekStages
                );
                let stageTemplate = null;
                const baseDepartureDate = datesToProcess[0];
                if (hasTemplate) {
                    stageTemplate = extractStageTemplate(
                        optimizedPayload.trekStages,
                        baseDepartureDate.toISOString().split('T')[0]
                    );
                }

                // Generate batches and stages
                datesToProcess.forEach((startDate, batchIndex) => {
                    const endDate = new Date(startDate);
                    endDate.setDate(
                        startDate.getDate() +
                        (optimizedPayload.duration_days || 1) // - 1
                    );

                    const batchId = `temp_batch_${batchIndex + 1}`;

                    const batch = {
                        id: batchId,
                        start_date: startDate.toISOString().split("T")[0],
                        end_date: endDate.toISOString().split("T")[0],
                        capacity: optimizedPayload.max_participants || 20,
                        booked_slots: 0,
                        available_slots:
                            optimizedPayload.max_participants || 20,
                    };

                    batches.push(batch);

                    if (stageTemplate && stageTemplate.length > 0) {
                        const batchStages = generateStagesFromTemplate(
                            stageTemplate,
                            startDate,
                            batchId
                        );
                        batchSpecificTrekStages.push(...batchStages);
                    } else if (
                        optimizedPayload.trekStages &&
                        optimizedPayload.trekStages.length > 0
                    ) {
                        const batchStages = optimizedPayload.trekStages.map(
                            (stage) => ({
                                ...stage,
                                batch_id: batchId,
                                date_time:
                                    stage.date_time ||
                                    `${batch.start_date} ${stage.time || "12:00"
                                    } ${stage.ampm || "PM"}`,
                            })
                        );
                        batchSpecificTrekStages.push(...batchStages);
                    }
                });

                return {
                    batches: batches.sort(
                        (a, b) =>
                            new Date(a.start_date) - new Date(b.start_date)
                    ),
                    trekStages: batchSpecificTrekStages,
                };
            };

            // Generate batches and batch-specific trek stages
            const { batches, trekStages } = generateBatchDataAndStages();

            // Final optimized payload with batches
            const finalPayload = {
                ...optimizedPayload,
                trekStages: trekStages,
                batches: batches,
                status: "active",
            };

            console.log('Full finalPayload:', finalPayload);

            // Single API call for complete trek creation using unified API
            const response = await apiTrekUnified.createCompleteTrek(finalPayload);

            if (response.success) {
                // Show enhanced success message based on what was created
                const summary = response.data?.summary;
                if (summary) {
                    const createdItems = [
                        summary.trekStagesCreated > 0 &&
                        `${summary.trekStagesCreated} stages`,
                        summary.accommodationsCreated > 0 &&
                        `${summary.accommodationsCreated} accommodations`,
                        summary.itineraryItemsCreated > 0 &&
                        `${summary.itineraryItemsCreated} itinerary days`,
                        summary.trekImagesCreated > 0 &&
                        `${summary.trekImagesCreated} images`,
                        summary.batchesCreated > 0 &&
                        `${summary.batchesCreated} batches`,
                    ].filter(Boolean);

                    const successMessage =
                        createdItems.length > 0
                            ? `Trek created successfully with ${createdItems.join(
                                ", "
                            )}!`
                            : "Trek created successfully!";

                    toast.success(successMessage);
                } else {
                    toast.success("Trek created successfully with all components!");
                }

                navigate("/vendor/treks");
            } else {
                // Handle specific backend error codes from dates/pricing validation
                const errorCode = response.error_code;
                if (errorCode === 'PAST_DATES_NOT_ALLOWED') {
                    toast.error("These dates are in the past. Please select future dates.");
                } else if (errorCode === 'LEAD_TIME_VIOLATION') {
                    toast.error(`Trek must be created at least 20 days in advance. Earliest date: ${response.minimumDate || ''}`);
                } else if (errorCode === 'DATE_WINDOW_EXCEEDED') {
                    toast.error(`You can only select dates between ${response.minimumDate || ''} and ${response.maximumDate || ''} (30-day window).`);
                } else if (errorCode === 'MONTHLY_LIMIT_EXCEEDED') {
                    toast.error(`You've reached the 10 trek limit for ${response.month || 'this month'}. Remove dates in that month or choose another month.`);
                } else if (errorCode === 'DUPLICATE_TREK') {
                    toast.error(`You already have a trek to this destination from the same cities on ${response.duplicateInfo?.existingStartDate || 'that date'}. Edit that trek instead.`);
                } else if (errorCode === 'INVALID_DISCOUNT') {
                    toast.error("Discount cannot exceed 10% or ₹500.");
                } else {
                    toast.error(response.message || "Failed to submit trek");
                }
            }
        } catch (error) {
            // Enhanced error handling
            if (error.response?.data?.error === "EXISTING_DESTINATION_TREK") {
                toast.error(
                    "You already have a trek for this destination. Please choose a different destination or modify existing trek dates."
                );
            } else if (error.response?.data?.validationErrors) {
                const firstError = error.response.data.validationErrors[0];
                toast.error(`Validation error: ${firstError.msg}`);
            } else {
                const backendMsg = error?.response?.data?.message || error?.message;
                toast.error(backendMsg ? `Trek creation failed: ${backendMsg}` : "Failed to submit trek. Please try again.");
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    // Map section keys to their status functions
    const getSectionStatus = (sectionKey) => {
        switch (sectionKey) {
            case "basic-info":
                return getBasicInfoStatus();
            case "dates-pricing":
                return getDatesPricingStatus();
            case "stages":
                return getStagesStatus();
            case "accommodations":
                return getAccommodationsStatus();
            case "inclusions":
                return getInclusionsStatus();
            case "activities":
                return getActivitiesStatus();
            case "itinerary":
                const itineraryDays = formData.itineraryDays || [];
                if (!itineraryDays || itineraryDays.length === 0) {
                    return { status: "Not Started", percentage: 0 };
                }

                // All days in the itinerary are trek days (Day-0 travel is handled separately)
                const completedDays = itineraryDays.filter(
                    (day) =>
                        day.activities &&
                        day.activities.some((act) => act && act.trim() !== "")
                ).length;

                const percentage = Math.round(
                    (completedDays / itineraryDays.length) * 100
                );

                return {
                    status:
                        percentage === 100
                            ? "Completed"
                            : percentage > 0
                                ? "In Progress"
                                : "Not Started",
                    percentage: percentage,
                };
            case "media":
                return {
                    status:
                        formData.media?.length > 0
                            ? "Completed"
                            : "Not Started",
                    percentage: formData.media?.length > 0 ? 100 : 0,
                };
            case "policies":
                // ISSUE FIX: trekking_rules and emergency_protocols are now optional
                // Only cancellation_policy_id is required for 100% completion
                const hasCancellation = formData.cancellation_policy_id;
                return {
                    status: hasCancellation ? "Completed" : "Not Started",
                    percentage: hasCancellation ? 100 : 0,
                };
            case "review":
                // Review section status based on overall completion
                const overall = getOverallProgress();
                return {
                    status:
                        overall.percentage >= 80 ? "Completed" : "Not Started",
                    percentage: overall.percentage >= 80 ? 100 : 0,
                };
            default:
                return { status: "Not Started", percentage: 0 };
        }
    };

    // Calculate overall form completion (after getSectionStatus is defined)
    const calculateOverallCompletion = () => {
        const sectionsForCalculation = [
            "basic-info",
            "dates-pricing",
            "stages",
            "itinerary",
            "accommodations",
            "inclusions",
            "activities",
            "media",
            "policies",
        ];

        const sectionStatuses = sectionsForCalculation.map((section) => {
            const status = getSectionStatus(section);
            return { section, status };
        });

        const completed = sectionStatuses.filter(({ status }) => {
            return status.status === "Completed";
        }).length;

        const totalSections = sectionsForCalculation.length;
        const percentage = Math.round((completed / totalSections) * 100);

        return percentage;
    };

    const overallCompletion = calculateOverallCompletion();

    const sections = [
        {
            key: "basic-info",
            title: "Basic Information",
            description: "Trek name, destination, and description",
            icon: MapPin,
            component: BasicInfoSection,
            required: true,
        },
        {
            key: "dates-pricing",
            title: "Dates & Pricing",
            description:
                "Cities, schedule, cost, group size, and trek duration",
            icon: () => <span className="text-lg font-semibold">₹</span>,
            component: DatesPricingSection,
            required: true,
        },
        {
            key: "stages",
            title: "Trek Stages & Route",
            description: "Boarding points, meeting stages, and route",
            icon: Mountain,
            component: TrekStagesSection,
            required: false,
        },
        {
            key: "itinerary",
            title: "Day-wise Itinerary",
            description: "Daily trek schedule and activities",
            icon: Calendar,
            component: ItinerarySection,
            required: false,
        },
        {
            key: "accommodations",
            title: "Stays & Accommodations",
            description: "Night-wise accommodation details",
            icon: Bed,
            component: AccommodationsSection,
            required: true,
        },
        {
            key: "inclusions",
            title: "Inclusions & Exclusions",
            description: "What's included and excluded in the trek package",
            icon: Package,
            component: InclusionsSection,
            required: true,
        },
        {
            key: "activities",
            title: "Activities Offered",
            description: "Adventure activities and experiences",
            icon: Mountain,
            component: ActivitiesSection,
            required: false,
        },
        {
            key: "media",
            title: "Media & Visuals",
            description: "Trek images and visual content",
            icon: MapPin,
            component: MediaUploadSection,
            required: true,
        },
        {
            key: "policies",
            title: "Trek Policies",
            description: "Cancellation policies, rules, and guidelines",
            icon: Shield,
            component: PoliciesSection,
            required: true,
        },
        {
            key: "review",
            title: "Review & Publish",
            description: "Final review and submission",
            icon: CheckCircle,
            component: ReviewPublishSection,
            required: true,
        },
    ];

    return (
        <div className="space-y-6 relative">
            {/* Header - Exactly as in original */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Create Trek</h1>
                    <p className="text-gray-600">
                        Fill in the details to create a new trek
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={expandAllAccordions}
                        className="flex items-center gap-2"
                    >
                        <ChevronDown className="w-4 h-4" />
                        Expand All
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={collapseAllAccordions}
                        className="flex items-center gap-2"
                    >
                        <ChevronUp className="w-4 h-4" />
                        Collapse All
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => navigate("/vendor/treks")}
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Treks
                    </Button>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <Accordion
                    type="single"
                    collapsible
                    value={activeAccordion[0]}
                    onValueChange={(value) => handleAccordionChange(value ? [value] : [])}
                    className="space-y-4"
                >
                    {sections.map((section) => {
                        const status = getSectionStatus(section.key);
                        const IconComponent = section.icon;
                        const SectionComponent = section.component;

                        // BUG FIX: Locked Stages & Routes section — access is now
                        // restricted until Dates & Pricing section is fully completed.
                        const isStagesLocked =
                            section.key === "stages" &&
                            getDatesPricingStatus().status !== "Completed";

                        return (
                            <Card key={section.key} className={isStagesLocked ? "opacity-70" : ""}>
                                <AccordionItem
                                    value={section.key}
                                    className="border-0"
                                    disabled={isStagesLocked}
                                >
                                    <AccordionTrigger className="text-lg font-semibold px-6 py-4 hover:no-underline">
                                        <div className="flex items-center justify-between w-full">
                                            <div className="flex items-center space-x-3 text-left">
                                                <IconComponent className="w-5 h-5 text-blue-600" />
                                                <div>
                                                    <div className="font-semibold flex items-center gap-2">
                                                        {section.title}
                                                        {section.required && (
                                                            <span className="text-red-500 text-sm">
                                                                *
                                                            </span>
                                                        )}
                                                        {isStagesLocked && (
                                                            <span className="text-xs text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                                                                🔒 Complete Dates & Pricing first
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="text-sm font-normal text-gray-500">
                                                        {section.description}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end gap-1">
                                                <span
                                                    className={getStatusBadge(
                                                        status.status
                                                    )}
                                                >
                                                    {status.status}
                                                </span>
                                                {status.status ===
                                                    "In Progress" &&
                                                    status.debugInfo
                                                        ?.missing && (
                                                        <div className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
                                                            Missing:{" "}
                                                            {status.debugInfo.missing.join(
                                                                ", "
                                                            )}
                                                        </div>
                                                    )}
                                            </div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent
                                        className="px-6 pb-6 pt-2"
                                        // FIX: Added forceMount — without this, AccordionContent unmounts TrekStagesSection
                                        // when the user collapses it or opens a different section. This means the useEffect
                                        // in TrekStagesSection that watches selectedBoardingPoints never fires because the
                                        // component doesn't exist in the DOM. With forceMount, all sections stay mounted
                                        // so their useEffects react immediately to context changes (e.g. boarding point selection).
                                        forceMount
                                        // FIX: Hide visually when not active using style — forceMount keeps it in DOM
                                        // but we still need to hide it so the UI looks correct
                                        style={{
                                            display: activeAccordion[0] === section.key ? undefined : "none"
                                        }}
                                    >
                                        <SectionComponent />
                                    </AccordionContent>
                                </AccordionItem>
                            </Card>
                        );
                    })}
                </Accordion>

                {/* Debug Information Panel */}
                <Card className="mt-6 border-2 border-gray-200 bg-gradient-to-br from-gray-50 to-blue-50">
                    <Accordion type="single" collapsible>
                        <AccordionItem value="debug-info" className="border-0">
                            <AccordionTrigger className="px-6 py-4 text-sm font-medium">
                                <div className="flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-gray-500" />
                                    Debug Information & Status Overview
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="px-6 pb-6 pt-2">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {sections.map((section) => {
                                        const sectionStatus = getSectionStatus(
                                            section.key
                                        );
                                        return (
                                            <div
                                                key={section.key}
                                                className="p-3 bg-white rounded border"
                                            >
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-sm font-medium">
                                                        {section.title}
                                                    </span>
                                                    <Badge
                                                        className={getStatusBadge(
                                                            sectionStatus.status
                                                        )}
                                                    >
                                                        {
                                                            sectionStatus.percentage
                                                        }
                                                        %
                                                    </Badge>
                                                </div>
                                                <div className="text-xs text-gray-600">
                                                    {sectionStatus.completed}/
                                                    {sectionStatus.total || 1}{" "}
                                                    completed
                                                </div>
                                                {sectionStatus.debugInfo
                                                    ?.missing &&
                                                    sectionStatus.debugInfo
                                                        .missing.length > 0 && (
                                                        <div className="mt-1 text-xs text-red-600">
                                                            Missing:{" "}
                                                            {sectionStatus.debugInfo.missing.join(
                                                                ", "
                                                            )}
                                                        </div>
                                                    )}
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="mt-4 pt-4 border-t border-gray-200">
                                    <h4 className="font-medium text-sm mb-2">
                                        Form Data Summary:
                                    </h4>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                                        <div>
                                            <span className="font-medium">
                                                Cities:
                                            </span>{" "}
                                            {formData.selectedCities?.length ||
                                                0}
                                        </div>
                                        <div>
                                            <span className="font-medium">
                                                Duration:
                                            </span>{" "}
                                            {formData.duration_days || 0}D/
                                            {formData.duration_nights || 0}N
                                        </div>
                                        <div>
                                            <span className="font-medium">
                                                Stages:
                                            </span>{" "}
                                            {formData.trekStages?.length || 0}
                                        </div>
                                        <div>
                                            <span className="font-medium">
                                                Accommodations:
                                            </span>{" "}
                                            {formData.accommodations?.length ||
                                                0}
                                        </div>
                                        <div>
                                            <span className="font-medium">
                                                Service Days:
                                            </span>{" "}
                                            {formData.selectedServiceDays
                                                ?.length || 0}
                                        </div>
                                        <div>
                                            <span className="font-medium">
                                                Service Dates:
                                            </span>{" "}
                                            {formData.selectedServiceDates
                                                ?.length || 0}
                                        </div>
                                        <div>
                                            <span className="font-medium">
                                                Inclusions:
                                            </span>{" "}
                                            {(formData.selectedInclusions
                                                ?.length || 0) +
                                                (formData.customInclusions
                                                    ?.length || 0)}
                                        </div>
                                        <div>
                                            <span className="font-medium">
                                                Activities:
                                            </span>{" "}
                                            {(formData.selectedActivities
                                                ?.length || 0) +
                                                (formData.customActivities
                                                    ?.length || 0)}
                                        </div>
                                    </div>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </Card>

                {/* Form Actions */}
                <div className="flex justify-between items-center mt-8 p-6 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-600">
                        <p>
                            Complete all required sections before submitting for
                            review
                        </p>
                        <p className="font-medium">
                            Overall Progress: {overallCompletion}%
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <Button
                            onClick={handleSubmitForReview}
                            disabled={isSubmitting || overallCompletion < 80}
                            className="gap-2"
                        >
                            {isSubmitting ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Send className="h-4 w-4" />
                            )}
                            Create Trek
                        </Button>
                    </div>
                </div>
            </form>

            {/* Validation Summary */}
            {Object.keys(validationErrors).length > 0 && (
                <Card className="mt-4 border-red-200">
                    <div className="p-4">
                        <div className="flex items-center gap-2 mb-3">
                            <AlertCircle className="h-5 w-5 text-red-600" />
                            <h3 className="font-semibold text-red-800">
                                Please fix the following errors:
                            </h3>
                        </div>
                        <ul className="space-y-1 text-sm text-red-700">
                            {Object.entries(validationErrors).map(
                                ([field, error]) => (
                                    <li
                                        key={field}
                                        className="flex items-start gap-1"
                                    >
                                        <span>•</span>
                                        <span>{error}</span>
                                    </li>
                                )
                            )}
                        </ul>
                    </div>
                </Card>
            )}
        </div>
    );
};

const TrekFormContainer = () => {
    return (
        <TrekFormProvider>
            <TrekFormContent />
        </TrekFormProvider>
    );
};

export default TrekFormContainer;
