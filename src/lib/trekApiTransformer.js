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
        base_price: parseFloat(formData.base_price) || 0,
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
        inclusions: [
            ...(formData.selectedInclusions || []), // Include IDs
            ...(formData.customInclusions || []).filter(inclusion => inclusion.trim()) // Include custom strings
        ],
        exclusions: (formData.customExclusions || []).filter(exclusion => exclusion.trim()),

        // ===== POLICIES =====
        cancellation_policy_id: parseInt(formData.cancellation_policy_id) || null,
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

        // ===== MEDIA (Transform base64 content) =====
        ...(formData.media && formData.media.length > 0 && {
            media: formData.media.map(mediaItem => ({
                type: mediaItem.type || "image",
                content: mediaItem.url || mediaItem.content, // Handle both url and content fields
                ...(mediaItem.caption && { caption: mediaItem.caption })
            }))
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
    const requiredFields = [
        'title', 'destination_id', 'duration_days', 'duration_nights', 
        'base_price', 'max_participants', 'city_ids', 'selectedServiceDates'
    ];

    const missingFields = [];
    const errors = {};

    requiredFields.forEach(field => {
        if (!payload[field] || 
            (Array.isArray(payload[field]) && payload[field].length === 0) ||
            (typeof payload[field] === 'string' && !payload[field].trim()) ||
            (typeof payload[field] === 'number' && payload[field] === 0 && field !== 'duration_nights')) {
            missingFields.push(field);
            errors[field] = `${field} is required`;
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
    
    // Ensure inclusions exist - provide default if empty
    if (!payload.inclusions || payload.inclusions.length === 0) {
        payload.inclusions = ['Basic trekking support'];
    }

    // Business rule validations
    if (payload.duration_nights !== payload.duration_days - 1) {
        errors.duration_nights = 'Duration nights must be duration days - 1';
    }

    if (payload.accommodations && payload.accommodations.length !== payload.duration_nights) {
        errors.accommodations = `Accommodations count (${payload.accommodations.length}) must match duration nights (${payload.duration_nights})`;
    }

    if (payload.itineraryDays && payload.itineraryDays.length !== payload.duration_days) {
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