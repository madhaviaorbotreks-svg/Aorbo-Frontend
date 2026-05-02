/**
 * Transform frontend trek form data to backend API payload
 * Filters out unnecessary fields and optimizes data structure for backend processing
 */

export const transformTrekFormToApiPayload = (formData) => {
    // Only include fields that backend actually needs
    const backendPayload = {
        // ===== CORE TREK INFORMATION =====
        title: formData.title || "",
        description: formData.description || "",
        short_description: formData.short_description || "",
        destination_id: parseInt(formData.destination_id) || null,
        category: formData.category || "Adventure", // Default category if not set
        duration: formData.duration || "", // Keep the formatted duration string
        duration_days: parseInt(formData.duration_days) || 0,
        duration_nights: parseInt(formData.duration_nights) || 0,
        base_price: parseInt(formData.base_price) || 0,
        max_participants: parseInt(formData.max_participants) || 0,

        // ===== DISCOUNT SETTINGS =====
        has_discount: formData.has_discount || false,
        ...(formData.has_discount && {
            discount_type: formData.discount_type || "",
            discount_value: parseFloat(formData.discount_value) || 0
        }),

        // ===== LOCATION & COVERAGE =====
        city_ids: formData.selectedCities || formData.city_ids || [], // Use selectedCities or city_ids

        // ===== TREK STAGES (Clean up unnecessary fields) =====
        trekStages: (formData.trekStages || []).map(stage => ({
            type: stage.type,
            time: stage.time,
            ampm: stage.ampm,
            destination: stage.destination || "",
            transport: stage.transport || "",
            ...(stage.city_id && { city_id: stage.city_id }),
            ...(stage.date_time && { date_time: stage.date_time })
        })),

        // ===== ITINERARY (Clean format) =====
        itineraryDays: (formData.itineraryDays || []).map(day => ({
            day: day.day,
            activities: (day.activities || []).filter(activity => activity.trim()) // Remove empty activities
        })),
        itinerary: (formData.itineraryDays || []).map(day => ({
            day: day.day,
            activities: (day.activities || []).filter(activity => activity.trim()) // Duplicate for backward compatibility
        })),

        // ===== ACCOMMODATIONS (Use location for hotel name, type for star rating) =====
        accommodations: (formData.accommodations || []).map(acc => ({
            night: acc.night,
            location: acc.location || "", // Hotel name (as updated)
            type: acc.type || "" // Star rating (as updated)
        })),

        // ===== ACTIVITIES & FEATURES =====
        activities: (formData.selectedActivities || []).map(activity =>
            typeof activity === 'object' ? activity.id : activity
        ),
        customActivities: (formData.customActivities || []).filter(activity => activity.trim()),

        // ===== INCLUSIONS & EXCLUSIONS =====
        // All inclusions are now IDs (both predefined and custom ones)
        inclusions: (formData.selectedInclusions || [])
            .filter(id => id && (typeof id === 'number' || typeof id === 'string')),
        exclusions: (formData.customExclusions || [])
            .filter(item => item && typeof item === 'string' && item.trim() !== ''),

        // ===== POLICIES =====
        // BUG FIX (Bug 2 - Issue 1): Added mandatory validation for
        // Trek Policy field. Trek creation is now blocked if Trek
        // Policy is not filled.
        // Keep cancellation_policy_id as-is so validateTrekPayload can catch it when empty.
        cancellation_policy_id: formData.cancellation_policy_id
            ? parseInt(formData.cancellation_policy_id)
            : formData.cancellation_policy_id,
        other_policies: (formData.other_policies || []).filter(policy => policy.trim()),
        trekking_rules: formData.trekking_rules || "",
        emergency_protocols: formData.emergency_protocols || "",
        ...(formData.organizer_notes && { organizer_notes: formData.organizer_notes }),

        // ===== LEADERSHIP =====
        ...(formData.captain_id && formData.captain_id !== "none" && {
            captain_id: parseInt(formData.captain_id)
        }),
        ...(formData.badge_id && { badge_id: parseInt(formData.badge_id) }),

        // ===== BATCH GENERATION =====
        selectedServiceDates: formData.selectedServiceDates || [],
        selectedServiceDays: formData.selectedServiceDays || [],

        // ===== MEDIA (Pass as-is for unified API to process) =====
        ...(formData.media && formData.media.length > 0 && {
            media: formData.media  // Pass raw media array with File objects
        }),

        ...(formData.coverImage && {
            coverImage: {
                type: "image",
                content: formData.coverImage.url || formData.coverImage.content,
                ...(formData.coverImage.caption && { caption: formData.coverImage.caption })
            }
        }),

        // ===== BOARDING POINTS (Only send necessary fields) =====
        ...(formData.selectedBoardingPoints && formData.selectedBoardingPoints.length > 0 && {
            selectedBoardingPoints: formData.selectedBoardingPoints.map(bp => ({
                id: bp.id,
                name: bp.name,
                cityId: bp.cityId,
                cityName: bp.cityName // Keep for backend reference
            }))
        })
    };

    // Remove any undefined or null values at top level
    return Object.fromEntries(
        Object.entries(backendPayload).filter(([_, value]) => value !== undefined && value !== null)
    );
};

/**
 * Validate required fields before sending to backend
 */
export const validateTrekPayload = (payload) => {
    // BUG FIX: Added required field validation for all red star (*)
    // marked fields in the Trek Creation form. Form submission is
    // now blocked if any mandatory red star field is left empty.
    // Validation applied at frontend field level, validateTrekPayload
    // level, and backend route validator level.
    const requiredFields = [
        'title', 'destination_id', 'duration_days', 'duration_nights',
        'base_price', 'max_participants', 'city_ids', 'selectedServiceDates',
        // BUG FIX: Added validation to ensure accommodations field is
        // required before trek creation is allowed. Trek creation is
        // now blocked if accommodations are empty.
        'accommodations',
        // BUG FIX (Bug 2 - Issue 1): Added mandatory validation for
        // Trek Policy field. Trek creation is now blocked if Trek
        // Policy is not filled.
        'cancellation_policy_id',
        // captain_id and selectedServiceDays are red star (*) fields — must be required
        'captain_id',
        'selectedServiceDays',
    ];
    
    // ISSUE FIX: trekking_rules and emergency_protocols are now completely optional
    // They are NOT in the requiredFields array and will not block 100% completion

    const missingFields = [];
    const errors = {};

    // BUG FIX: Added inline error messages and field highlighting
    // for empty red star (*) marked fields. Auto-scroll applied
    // to the first empty required field on submission attempt.
    const fieldLabels = {
        title: 'Trek Name',
        destination_id: 'Destination',
        duration_days: 'Number of Days',
        duration_nights: 'Duration Nights',
        base_price: 'Price per Person',
        max_participants: 'Total Group Size',
        city_ids: 'Trek Cities',
        selectedServiceDates: 'Service Dates',
        accommodations: 'Accommodations',
        cancellation_policy_id: 'Cancellation Policy',
        captain_id: 'Trek Captain',
        selectedServiceDays: 'Operating Days',
    };

    requiredFields.forEach(field => {
        const value = payload[field];
        
        // BUG FIX #15: Fixed false positive validation errors for numeric fields
        // Issue: parseInt() returns 0 for empty strings, causing validation to fail even when data is provided
        // Fix: Treat 0 as valid for duration_nights (1-day treks), and check for actual emptiness for other numeric fields
        let isEmpty = false;
        
        if (value === undefined || value === null) {
            isEmpty = true;
        } else if (field !== 'captain_id' && value === "none") {
            isEmpty = true;
        } else if (Array.isArray(value) && value.length === 0) {
            isEmpty = true;
        } else if (typeof value === 'string' && !value.trim()) {
            isEmpty = true;
        } else if (typeof value === 'number') {
            // For numeric fields, only treat as empty if:
            // 1. duration_nights can be 0 (for 1-day treks) - never empty
            // 2. Other numeric fields: 0 means not filled (empty)
            if (field === 'duration_nights') {
                isEmpty = false; // 0 is valid for duration_nights
            } else {
                isEmpty = (value === 0); // 0 means empty for other numeric fields
            }
        }
        
        if (isEmpty) {
            missingFields.push(field);
            errors[field] = `${fieldLabels[field] || field} is required`;
        }
    });

    // Additional validations for commonly missing fields
    if (!payload.description || payload.description.trim() === '') {
        payload.description = 'Trek description will be updated soon.'; // Provide default
    }

    if (!payload.short_description || payload.short_description.trim() === '') {
        payload.short_description = payload.title || 'Amazing trek experience.'; // Use title or default
    }

    if (!payload.category || payload.category.trim() === '') {
        payload.category = 'Adventure'; // Default category
    }

    // BUG FIX: Added validation to ensure Inclusions field is
    // required before trek creation is allowed. Trek creation is
    // now blocked if Inclusions are empty.
    if (!payload.inclusions || payload.inclusions.length === 0) {
        errors.inclusions = 'Please add at least one Inclusion before creating the trek.';
    }

    // BUG FIX: Added validation to ensure Exclusions field is
    // required before trek creation is allowed. Trek creation is
    // now blocked if Exclusions are empty.
    if (!payload.exclusions || payload.exclusions.length === 0) {
        errors.exclusions = 'Please add at least one Exclusion before creating the trek.';
    }

    // BUG FIX: Added validation to ensure Images are compulsory
    // Trek creation is now blocked if no images are uploaded.
    if (!payload.media || payload.media.length === 0) {
        errors.media = 'Please upload at least one trek image before creating the trek.';
    }

    // BUG FIX: Added validation to ensure Itinerary is compulsory
    // Trek creation is now blocked if itinerary is empty.
    if (!payload.itineraryDays || payload.itineraryDays.length === 0) {
        errors.itineraryDays = 'Please add itinerary details for all trek days.';
    }

    // BUG FIX #3: Validate that each itinerary day has activities
    // Itinerary days must have at least one activity filled
    if (payload.itineraryDays && payload.itineraryDays.length > 0) {
        const emptyDays = payload.itineraryDays.filter(day => 
            !day.activities || day.activities.length === 0 || 
            day.activities.every(act => !act || !act.trim())
        );
        if (emptyDays.length > 0) {
            errors.itineraryDays = 'All itinerary days must have at least one activity filled.';
        }
    }

    // BUG FIX: Added validation to ensure Accommodations are compulsory
    // Trek creation is now blocked if accommodations are empty.
    if (!payload.accommodations || payload.accommodations.length === 0) {
        errors.accommodations = 'Please add accommodation details for all nights.';
    }

    // BUG FIX #3: Validate that each accommodation has required fields (location and rating)
    // BUG FIX #16: Enhanced accommodation validation with per-field error messages
    // Accommodations must have both hotel name (location) and star rating (type)
    if (payload.accommodations && payload.accommodations.length > 0) {
        const accommodationErrors = [];
        payload.accommodations.forEach((acc, index) => {
            const nightLabel = acc.night || (index + 1);
            if (!acc.location || !acc.location.trim()) {
                accommodationErrors.push(`Night ${nightLabel}: Hotel name is required`);
            }
            if (!acc.type || !acc.type.trim()) {
                accommodationErrors.push(`Night ${nightLabel}: Star rating is required`);
            }
        });
        
        if (accommodationErrors.length > 0) {
            errors.accommodations = accommodationErrors.join('; ');
        }
    }

    // Business rule validations
    // BUG FIX #15: Fixed false positive for duration_nights validation
    // Only validate if both values are actually set (not 0 from parseInt of empty string)
    if (payload.duration_days > 0 && payload.duration_nights !== payload.duration_days - 1) {
        errors.duration_nights = 'Duration nights must be duration days - 1';
    }

    // BUG FIX: Restricted Total Group Size input to a maximum
    // of 2 digits (0–99). The 3rd digit is now blocked at keypress
    // level. Values of 100 and above are rejected. Validation
    // applied at input, onChange, form submission, and backend levels.
    if (payload.max_participants !== undefined && payload.max_participants !== null &&
        (payload.max_participants < 0 || payload.max_participants > 99)) {
        errors.max_participants = 'Total group size must be between 0 and 99';
    }

    // BUG FIX: Restricted Price per Person (₹) input to a maximum
    // of 5 digits (1–99999). The 6th digit is now blocked at keypress
    // level. Decimal/float values are not allowed — only integers
    // are accepted. Validation applied at input, onChange, form
    // submission, and backend levels.
    if (payload.base_price && (!Number.isInteger(payload.base_price) || payload.base_price < 1 || payload.base_price > 99999)) {
        errors.base_price = 'Price per person must be a whole number between 1 and 99999';
    }

    // BUG FIX: Restricted trek duration (number of days) input to
    // a maximum of 2 digits (1–99). Input is now locked to prevent
    // entering 3-digit numbers (100 and above). Validation applied
    // at both input level and form submission level.
    if (payload.duration_days && (payload.duration_days < 1 || payload.duration_days > 99)) {
        errors.duration_days = 'Trek duration must be between 1 and 99 days';
    }

    // BUG FIX #15: Fixed false positive for accommodations count validation
    // Only validate if duration_nights is actually set (> 0) and accommodations exist
    if (payload.duration_nights > 0 && payload.accommodations && payload.accommodations.length > 0 && 
        payload.accommodations.length !== payload.duration_nights) {
        errors.accommodations = `Accommodations count (${payload.accommodations.length}) must match duration nights (${payload.duration_nights})`;
    }

    // BUG FIX #15: Fixed false positive for itinerary days count validation
    // Only validate if duration_days is actually set (> 0) and itineraryDays exist
    if (payload.duration_days > 0 && payload.itineraryDays && payload.itineraryDays.length > 0 && 
        payload.itineraryDays.length !== payload.duration_days) {
        errors.itineraryDays = `Itinerary days count (${payload.itineraryDays.length}) must match duration days (${payload.duration_days})`;
    }

    return {
        isValid: missingFields.length === 0 && Object.keys(errors).length === 0,
        missingFields,
        errors
    };
};

/**
 * Get optimized payload size info
 */
export const getPayloadInfo = (formData) => {
    const originalPayload = JSON.stringify(formData);
    const optimizedPayload = JSON.stringify(transformTrekFormToApiPayload(formData));

    return {
        originalSize: Math.round(originalPayload.length / 1024 * 100) / 100, // KB
        optimizedSize: Math.round(optimizedPayload.length / 1024 * 100) / 100, // KB
        reduction: Math.round((1 - optimizedPayload.length / originalPayload.length) * 100), // %
        fieldsRemoved: [
            'selectedCitiesData', 'validationErrors', 'backendErrors', 'loading',
            'isDataLoaded', 'autoGeneratedDates', 'manuallyDeselectedDates',
            'autoSelectWeekendsEnabled', 'maxStages', 'assignedCaptain',
            'destination', 'duration' // These are derived or UI-only fields
        ]
    };
};

// Default export
export default {
    transformTrekFormToApiPayload,
    validateTrekPayload,
    getPayloadInfo
};