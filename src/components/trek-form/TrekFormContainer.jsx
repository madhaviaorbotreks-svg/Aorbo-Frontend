import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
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
    Bed
} from 'lucide-react';
import { TrekFormProvider, useTrekForm } from '@/contexts/TrekFormContext';
import { useTrekFormValidation } from '@/hooks/useTrekFormValidation';

// Import all form sections
import BasicInfoSection from './BasicInfoSection';
import DatesPricingSection from './DatesPricingSection';
import AccommodationsSection from './AccommodationsSection';
import ActivitiesSection from './ActivitiesSection';
import MediaUploadSection from './MediaUploadSection';
import InclusionsSection from './InclusionsSection';
import TrekStagesSection from './TrekStagesSection';
import ItinerarySection from './ItinerarySection';
import PoliciesSection from './PoliciesSection';
import ReviewPublishSection from './ReviewPublishSection';

import { apiVendor } from '@/lib/api';
import { toast } from 'sonner';
import { 
    extractStageTemplate, 
    generateStagesFromTemplate,
    hasTemplateData 
} from '@/lib/trekDateUtils';

const TrekFormContent = () => {
    const { formData, validationErrors } = useTrekForm();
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
            "review"
        ];
        setActiveAccordion(allAccordionValues);
    };

    const collapseAllAccordions = () => {
        setActiveAccordion([]);
    };

    // Status calculation functions
    const getBasicInfoStatus = () => {
        const fields = [
            formData.title?.trim(),
            formData.destination_id,
            formData.selectedCities?.length >= 1,
        ];
        const completed = fields.filter(Boolean).length;
        const missing = [];
        
        if (!formData.title?.trim()) missing.push("Title");
        if (!formData.destination_id) missing.push("Destination");
        if (!formData.selectedCities?.length) missing.push("Cities");

        return {
            completed,
            total: 3,
            percentage: Math.round((completed / 3) * 100),
            status: completed === 3 ? "Completed" : completed > 1 ? "In Progress" : "Not Started",
            debugInfo: { missing, media: formData.media?.length > 0 }
        };
    };

    const getDatesPricingStatus = () => {
        const fields = [
            formData.duration_days > 0,
            formData.duration_nights >= 0,
            formData.base_price > 0,
            formData.max_participants > 0,
            formData.selectedServiceDays?.length > 0
        ];
        const completed = fields.filter(Boolean).length;

        return {
            completed,
            total: 5,
            percentage: Math.round((completed / 5) * 100),
            status: completed === 5 ? "Completed" : completed > 2 ? "In Progress" : "Not Started"
        };
    };

    const getStagesStatus = () => {
        const stages = formData.trekStages || [];
        const completedStages = stages.filter(stage => 
            stage.date_time && stage.date_time.trim() !== '' && 
            stage.destination && stage.destination.trim() !== '' && 
            stage.transport && stage.transport.trim() !== ''
        );
        const completionPercentage = stages.length > 0 ? Math.round((completedStages.length / stages.length) * 100) : 0;

        return {
            completed: completedStages.length,
            total: stages.length,
            percentage: completionPercentage,
            status: completedStages.length === stages.length && stages.length > 0 ? "Completed" : 
                     completedStages.length > 0 ? "In Progress" : "Not Started"
        };
    };

    const getAccommodationsStatus = () => {
        const accommodations = formData.accommodations || [];
        const completedAccommodations = accommodations.filter(acc => 
            acc.location && acc.type
        );
        const completionPercentage = accommodations.length > 0 ? 
            Math.round((completedAccommodations.length / accommodations.length) * 100) : 0;

        return {
            completed: completedAccommodations.length,
            total: accommodations.length,
            percentage: completionPercentage,
            status: completedAccommodations.length === accommodations.length && accommodations.length > 0 ? 
                     "Completed" : completedAccommodations.length > 0 ? "In Progress" : "Not Started"
        };
    };

    const getInclusionsStatus = () => {
        const hasInclusions = (formData.selectedInclusions?.length || 0) + (formData.customInclusions?.length || 0) > 0;
        return {
            completed: hasInclusions ? 1 : 0,
            total: 1,
            percentage: hasInclusions ? 100 : 0,
            status: hasInclusions ? "Completed" : "Not Started"
        };
    };

    const getActivitiesStatus = () => {
        const hasActivities = (formData.selectedActivities?.length || 0) + (formData.customActivities?.length || 0) > 0;
        return {
            completed: hasActivities ? 1 : 0,
            total: 1,
            percentage: hasActivities ? 100 : 0,
            status: hasActivities ? "Completed" : "Not Started"
        };
    };

    const getBoardingPointsStatus = () => {
        const hasBoardingPoints = formData.selectedBoardingPoints?.length > 0;
        return {
            completed: hasBoardingPoints ? 1 : 0,
            total: 1,
            percentage: hasBoardingPoints ? 100 : 0,
            status: hasBoardingPoints ? "Completed" : "Not Started"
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
            getBoardingPointsStatus()
        ];

        const totalSections = sections.length;
        const completedSections = sections.filter(section => section.status === "Completed").length;
        const overallPercentage = Math.round((completedSections / totalSections) * 100);

        return {
            completedSections,
            totalSections,
            percentage: overallPercentage,
            status: completedSections === totalSections ? "Completed" : 
                     completedSections > 0 ? "In Progress" : "Not Started"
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

    // Custom accordion handler for auto-collapse behavior (from original)
    const handleAccordionChange = (newValue) => {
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
            // Prepare form data for API
            const trekData = {
                ...formData,
                status: 'draft'
            };
            
            const response = await apiVendor.createTrek(trekData);
            if (response.success) {
                toast.success('Trek saved as draft successfully!');
                navigate('/vendor/treks');
            } else {
                toast.error(response.message || 'Failed to save trek as draft');
            }
        } catch (error) {
            console.error('Error saving trek as draft:', error);
            toast.error('Failed to save trek as draft. Please try again.');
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
        // Validate form first
        const isValid = validateForm(formData);
        if (!isValid) {
            toast.error('Please fill in all required fields before submitting');
            return;
        }

        setIsSubmitting(true);
        try {
            // Generate batch data and batch-specific trek stages
            const generateBatchDataAndStages = () => {
                const batches = [];
                let batchSpecificTrekStages = [];
                
                // Simplified: Always use selectedServiceDates (managed by switch)
                let datesToProcess = [];
                
                if (formData.selectedServiceDates?.length > 0) {
                    // Use the dates managed by the switch (either next occurrences or weekend dates)
                    datesToProcess = formData.selectedServiceDates.map(date => new Date(date));
                } else {
                    // Fallback: No dates available, return empty batches
                    console.log('⚠️ No selectedServiceDates available for batch generation');
                    return { batches: [], trekStages: [] };
                }

                // Check if we have template data from trek stages
                const hasTemplate = hasTemplateData(formData.trekStages);
                let stageTemplate = null;
                
                if (hasTemplate) {
                    // Extract template from the first batch (using first date as base)
                    const baseDepartureDate = datesToProcess[0];
                    stageTemplate = extractStageTemplate(formData.trekStages, baseDepartureDate);
                    console.log('📋 Extracted stage template:', stageTemplate);
                }

                // Convert dates to batch objects and generate stages for each batch
                datesToProcess.forEach((startDate, batchIndex) => {
                    const endDate = new Date(startDate);
                    endDate.setDate(startDate.getDate() + (formData.duration_days || 1) - 1);
                    
                    // Create batch with temporary ID (will be replaced by backend)
                    const batchId = `temp_batch_${batchIndex + 1}`;
                    
                    const batch = {
                        id: batchId, // Temporary ID for stage association
                        start_date: startDate.toISOString().split('T')[0], // YYYY-MM-DD format
                        end_date: endDate.toISOString().split('T')[0],
                        capacity: formData.max_participants || 20,
                        booked_slots: 0,
                        available_slots: formData.max_participants || 20
                    };
                    
                    batches.push(batch);

                    // Generate trek stages for this batch
                    if (stageTemplate && stageTemplate.length > 0) {
                        // Use template to generate stages for this batch
                        const batchStages = generateStagesFromTemplate(stageTemplate, startDate, batchId);
                        batchSpecificTrekStages.push(...batchStages);
                    } else if (formData.trekStages && formData.trekStages.length > 0) {
                        // Create stages for all batches, not just the first one
                        const batchStages = formData.trekStages.map(stage => ({
                            ...stage,
                            batch_id: batchId,
                            // Ensure date_time is set (fallback to basic format if not present)
                            date_time: stage.date_time || `${batch.start_date} ${stage.time || '12:00'} ${stage.ampm || 'PM'}`
                        }));
                        batchSpecificTrekStages.push(...batchStages);
                    }
                });

                return { 
                    batches: batches.sort((a, b) => new Date(a.start_date) - new Date(b.start_date)),
                    trekStages: batchSpecificTrekStages
                };
            };

            // Generate batches and batch-specific trek stages
            const { batches, trekStages } = generateBatchDataAndStages();
            
            // Prepare clean, simplified trek data for API
            const trekData = {
                // Core trek fields only
                title: formData.title,
                description: formData.description || '',
                destination_id: formData.destination_id,
                captain_id: formData.captain_id || null,
                city_ids: formData.city_ids || [],
                duration: formData.duration || '',
                duration_days: formData.duration_days,
                duration_nights: formData.duration_nights,
                base_price: formData.base_price,
                max_participants: formData.max_participants,
                trekking_rules: formData.trekking_rules || '',
                emergency_protocols: formData.emergency_protocols || '',
                organizer_notes: formData.organizer_notes || '',
                cancellation_policy_id: formData.cancellation_policy_id,
                badge_id: formData.badge_id || null,
                has_discount: formData.has_discount || false,
                discount_type: formData.discount_type || 'percentage',
                discount_value: formData.discount_value || 0,
                status: 'active',
                
                // Ensure inclusions is never empty
                inclusions: (() => {
                    const allInclusions = [
                        ...(formData.selectedInclusions || []),
                        ...(formData.customInclusions || []),
                        ...(formData.inclusions || [])
                    ].filter(item => item && typeof item === 'string' && item.trim() !== '');
                    
                    return allInclusions.length > 0 ? allInclusions : ['Basic trekking support'];
                })(),
                
                // Ensure exclusions are clean
                exclusions: [
                    ...(formData.customExclusions || []),
                    ...(formData.exclusions || [])
                ].filter(item => item && typeof item === 'string' && item.trim() !== ''),
                
                // Activities as simple array of IDs
                activities: (formData.activities || []).map(activity => 
                    typeof activity === 'object' ? activity.id : activity
                ),

                // Related data with batch-specific trek stages
                trekStages: trekStages, // Now includes batch_id and full date_time
                accommodations: formData.accommodations || [],
                itinerary: formData.itinerary || [],
                media: formData.media || [],
                
                // Generated batches
                batches: batches
            };

            // Debug logging with cleaned payload info
            console.group("🚀 UNIFIED TREK CREATION - CLEAN PAYLOAD");
            console.log("📤 Clean trekData payload:", trekData);
            console.log("🎯 Data summary:", {
                "trekStages": trekData.trekStages?.length || 0,
                "accommodations": trekData.accommodations?.length || 0, 
                "itinerary": trekData.itinerary?.length || 0,
                "media": trekData.media?.length || 0,
                "batches": trekData.batches?.length || 0,
                "status": trekData.status,
                "inclusions": trekData.inclusions?.length || 0
            });
            
            // Debug batch-specific trek stages
            if (trekData.trekStages && trekData.trekStages.length > 0) {
                console.log("📋 Batch-specific trek stages:", trekData.trekStages);
                
                // Group stages by batch for better visualization
                const stagesByBatch = {};
                trekData.trekStages.forEach(stage => {
                    if (!stagesByBatch[stage.batch_id]) {
                        stagesByBatch[stage.batch_id] = [];
                    }
                    stagesByBatch[stage.batch_id].push({
                        type: stage.type || stage.stage_name,
                        date_time: stage.date_time,
                        destination: stage.destination
                    });
                });
                console.log("📊 Stages grouped by batch:", stagesByBatch);
            }
            console.groupEnd();
            
            // Single API call for complete trek creation
            const response = await apiVendor.createTrek(trekData);
            
            if (response.success) {
                // Show enhanced success message based on what was created
                const summary = response.data?.summary;
                if (summary) {
                    const createdItems = [
                        summary.trekStagesCreated > 0 && `${summary.trekStagesCreated} stages`,
                        summary.accommodationsCreated > 0 && `${summary.accommodationsCreated} accommodations`,
                        summary.itineraryItemsCreated > 0 && `${summary.itineraryItemsCreated} itinerary days`,
                        summary.trekImagesCreated > 0 && `${summary.trekImagesCreated} images`,
                        summary.batchesCreated > 0 && `${summary.batchesCreated} batches`
                    ].filter(Boolean);
                    
                    const successMessage = createdItems.length > 0 
                        ? `Trek created successfully with ${createdItems.join(', ')}!`
                        : 'Trek created successfully!';
                    
                    toast.success(successMessage);
                } else {
                    toast.success('Trek submitted for review successfully!');
                }
                
                navigate('/vendor/treks');
            } else {
                toast.error(response.message || 'Failed to submit trek');
            }
        } catch (error) {
            console.error('Error submitting trek:', error);
            
            // Enhanced error handling
            if (error.response?.data?.error === 'EXISTING_DESTINATION_TREK') {
                toast.error('You already have a trek for this destination. Please choose a different destination or modify existing trek dates.');
            } else if (error.response?.data?.validationErrors) {
                const firstError = error.response.data.validationErrors[0];
                toast.error(`Validation error: ${firstError.msg}`);
            } else {
                toast.error('Failed to submit trek. Please try again.');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    // Map section keys to their status functions
    const getSectionStatus = (sectionKey) => {
        switch (sectionKey) {
            case 'basic-info':
                return getBasicInfoStatus();
            case 'dates-pricing':
                return getDatesPricingStatus();
            case 'stages':
                return getStagesStatus();
            case 'accommodations':
                return getAccommodationsStatus();
            case 'inclusions':
                return getInclusionsStatus();
            case 'activities':
                return getActivitiesStatus();
            case 'itinerary':
                const itinerary = formData.itinerary || [];
                if (!itinerary || itinerary.length === 0) {
                    return { status: 'Not Started', percentage: 0 };
                }
                
                // Check if each day has at least one activity filled (one activity per day is sufficient)
                const completedDays = itinerary.filter(day => 
                    day.activities && day.activities.some(act => act && act.trim() !== '')
                ).length;
                
                const percentage = Math.round((completedDays / itinerary.length) * 100);
                
                return { 
                    status: percentage === 100 ? 'Completed' : percentage > 0 ? 'In Progress' : 'Not Started', 
                    percentage: percentage 
                };
            case 'media':
                return { 
                    status: formData.media?.length > 0 ? 'Completed' : 'Not Started', 
                    percentage: formData.media?.length > 0 ? 100 : 0 
                };
            case 'policies':
                const hasRules = formData.trekking_rules?.trim()?.length >= 10;
                const hasProtocols = formData.emergency_protocols?.trim()?.length >= 10;
                const hasCancellation = formData.cancellation_policy_id;
                const completedPolicies = [hasRules, hasProtocols, hasCancellation].filter(Boolean).length;
                return {
                    status: completedPolicies === 3 ? 'Completed' : completedPolicies > 0 ? 'In Progress' : 'Not Started',
                    percentage: Math.round((completedPolicies / 3) * 100)
                };
            case 'review':
                // Review section status based on overall completion
                const overall = getOverallProgress();
                return {
                    status: overall.percentage >= 80 ? 'Completed' : 'Not Started',
                    percentage: overall.percentage >= 80 ? 100 : 0
                };
            default:
                return { status: "Not Started", percentage: 0 };
        }
    };

    // Calculate overall form completion (after getSectionStatus is defined)
    const calculateOverallCompletion = () => {
        const sectionsForCalculation = ['basic-info', 'dates-pricing', 'stages', 'itinerary', 'accommodations', 'inclusions', 'activities', 'media', 'policies'];
        const completed = sectionsForCalculation.filter(section => {
            const status = getSectionStatus(section);
            return status.status === 'Completed';
        }).length;
        
        return Math.round((completed / sectionsForCalculation.length) * 100);
    };

    const overallCompletion = calculateOverallCompletion();

    const sections = [
        {
            key: 'basic-info',
            title: 'Basic Information',
            description: 'Trek name, destination, and description',
            icon: MapPin,
            component: BasicInfoSection,
            required: true
        },
        {
            key: 'dates-pricing',
            title: 'Dates & Pricing',
            description: 'Cities, schedule, cost, group size, and trek duration',
            icon: () => <span className="text-lg font-semibold">₹</span>,
            component: DatesPricingSection,
            required: true
        },
        {
            key: 'stages',
            title: 'Trek Stages & Route',
            description: 'Boarding points, meeting stages, and route',
            icon: Mountain,
            component: TrekStagesSection,
            required: false
        },
        {
            key: 'itinerary',
            title: 'Day-wise Itinerary',
            description: 'Daily trek schedule and activities',
            icon: Calendar,
            component: ItinerarySection,
            required: false
        },
        {
            key: 'accommodations',
            title: 'Stays & Accommodations',
            description: 'Night-wise accommodation details',
            icon: Bed,
            component: AccommodationsSection,
            required: true
        },
        {
            key: 'inclusions',
            title: 'Inclusions & Exclusions',
            description: 'What\'s included and excluded in the trek package',
            icon: Package,
            component: InclusionsSection,
            required: true
        },
        {
            key: 'activities',
            title: 'Activities Offered',
            description: 'Adventure activities and experiences',
            icon: Mountain,
            component: ActivitiesSection,
            required: false
        },
        {
            key: 'media',
            title: 'Media & Visuals',
            description: 'Trek images and visual content',
            icon: MapPin,
            component: MediaUploadSection,
            required: true
        },
        {
            key: 'policies',
            title: 'Trek Policies',
            description: 'Cancellation policies, rules, and guidelines',
            icon: Shield,
            component: PoliciesSection,
            required: true
        },
        {
            key: 'review',
            title: 'Review & Publish',
            description: 'Final review and submission',
            icon: CheckCircle,
            component: ReviewPublishSection,
            required: true
        }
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
                    type="multiple" 
                    value={activeAccordion} 
                    onValueChange={handleAccordionChange}
                    className="space-y-4"
                >
                    {sections.map((section) => {
                        const status = getSectionStatus(section.key);
                        const IconComponent = section.icon;
                        const SectionComponent = section.component;
                        
                        return (
                            <Card key={section.key}>
                                <AccordionItem value={section.key} className="border-0">
                                    <AccordionTrigger className="text-lg font-semibold px-6 py-4 hover:no-underline">
                                        <div className="flex items-center justify-between w-full">
                                            <div className="flex items-center space-x-3 text-left">
                                                <IconComponent className="w-5 h-5 text-blue-600" />
                                                <div>
                                                    <div className="font-semibold flex items-center gap-2">
                                                        {section.title}
                                                        {section.required && (
                                                            <span className="text-red-500 text-sm">*</span>
                                                        )}
                                                    </div>
                                                    <div className="text-sm font-normal text-gray-500">
                                                        {section.description}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end gap-1">
                                                <span className={getStatusBadge(status.status)}>
                                                    {status.status}
                                                </span>
                                                {status.status === "In Progress" && status.debugInfo?.missing && (
                                                    <div className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
                                                        Missing: {status.debugInfo.missing.join(", ")}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="px-6 pb-6 pt-2">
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
                                    const sectionStatus = getSectionStatus(section.key);
                                    return (
                                        <div key={section.key} className="p-3 bg-white rounded border">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-sm font-medium">{section.title}</span>
                                                <Badge className={getStatusBadge(sectionStatus.status)}>
                                                    {sectionStatus.percentage}%
                                                </Badge>
                                            </div>
                                            <div className="text-xs text-gray-600">
                                                {sectionStatus.completed}/{sectionStatus.total || 1} completed
                                            </div>
                                            {sectionStatus.debugInfo?.missing && sectionStatus.debugInfo.missing.length > 0 && (
                                                <div className="mt-1 text-xs text-red-600">
                                                    Missing: {sectionStatus.debugInfo.missing.join(", ")}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                            
                            <div className="mt-4 pt-4 border-t border-gray-200">
                                <h4 className="font-medium text-sm mb-2">Form Data Summary:</h4>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                                    <div>
                                        <span className="font-medium">Cities:</span> {formData.selectedCities?.length || 0}
                                    </div>
                                    <div>
                                        <span className="font-medium">Duration:</span> {formData.duration_days || 0}D/{formData.duration_nights || 0}N
                                    </div>
                                    <div>
                                        <span className="font-medium">Stages:</span> {formData.trekStages?.length || 0}
                                    </div>
                                    <div>
                                        <span className="font-medium">Accommodations:</span> {formData.accommodations?.length || 0}
                                    </div>
                                    <div>
                                        <span className="font-medium">Service Days:</span> {formData.selectedServiceDays?.length || 0}
                                    </div>
                                    <div>
                                        <span className="font-medium">Service Dates:</span> {formData.selectedServiceDates?.length || 0}
                                    </div>
                                    <div>
                                        <span className="font-medium">Inclusions:</span> {(formData.selectedInclusions?.length || 0) + (formData.customInclusions?.length || 0)}
                                    </div>
                                    <div>
                                        <span className="font-medium">Activities:</span> {(formData.selectedActivities?.length || 0) + (formData.customActivities?.length || 0)}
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
                    <p>Complete all required sections before submitting for review</p>
                    <p className="font-medium">Overall Progress: {overallCompletion}%</p>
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
                            {Object.entries(validationErrors).map(([field, error]) => (
                                <li key={field} className="flex items-start gap-1">
                                    <span>•</span>
                                    <span>{error}</span>
                                </li>
                            ))}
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