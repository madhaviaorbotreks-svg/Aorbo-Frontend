import { getVendorAuthHeaders } from './storage';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5050';

/**
 * Unified Trek API Client
 * Handles trek creation with all related entities in a single transaction
 */
export const apiTrekUnified = {
    /**
     * Create complete trek with all related entities in a single transaction
     * @param {Object} trekData - Complete trek data including all related entities
     * @returns {Promise} Response with created trek data or error
     */
    createCompleteTrek: async (trekData) => {
        try {
            // Prepare the complete trek data structure
            const requestData = {
                // Main trek information
                title: trekData.title,
                description: trekData.description || trekData.short_description || '',
                destination_id: trekData.destination_id,
                captain_id: trekData.captain_id || null,
                city_ids: trekData.selectedCities || trekData.city_ids || [],
                duration: trekData.duration,
                duration_days: parseInt(trekData.duration_days),
                duration_nights: parseInt(trekData.duration_nights),
                base_price: parseFloat(trekData.base_price),
                max_participants: parseInt(trekData.max_participants),
                trekking_rules: trekData.trekking_rules || '',
                emergency_protocols: trekData.emergency_protocols || '',
                organizer_notes: trekData.organizer_notes || '',
                // Inclusions - all are IDs now (both predefined and custom)
                inclusions: (() => {
                    // If already processed by transformer, use as-is
                    if (trekData.inclusions && Array.isArray(trekData.inclusions) && trekData.inclusions.length > 0) {
                        console.log('✅ Using pre-processed inclusions (all IDs):', trekData.inclusions);
                        return trekData.inclusions;
                    }
                    
                    // Otherwise use selectedInclusions directly (backward compatibility)
                    const inclusionIds = (trekData.selectedInclusions || [])
                        .filter(id => id && (typeof id === 'number' || typeof id === 'string'));
                    
                    console.log('✅ Using selectedInclusions (all IDs):', inclusionIds);
                    return inclusionIds.length > 0 ? inclusionIds : ['Basic trekking support'];
                })(),
                exclusions: (() => {
                    // If already processed by transformer, use as-is
                    if (trekData.exclusions && Array.isArray(trekData.exclusions)) {
                        console.log('Using pre-processed exclusions:', trekData.exclusions);
                        return trekData.exclusions;
                    }
                    
                    // Otherwise process from raw field (backward compatibility)
                    return (trekData.customExclusions || [])
                        .filter(item => item && typeof item === 'string' && item.trim() !== '');
                })(),
                status: (trekData.status === 'pending_approval' || !trekData.status) ? 'deactive' : trekData.status,
                has_discount: trekData.has_discount || false,
                discount_type: trekData.discount_type || null,
                discount_value: trekData.has_discount ? parseFloat(trekData.discount_value || 0) : 0,
                cancellation_policy_id: parseInt(trekData.cancellation_policy_id),
                activities: (trekData.activities || []).map(activity => 
                    typeof activity === 'object' ? activity.id : activity
                ),
                badge_id: trekData.badge_id ? parseInt(trekData.badge_id) : null,

                // Trek Stages
                trekStages: (trekData.trekStages || []).map(stage => ({
                    stage_name: stage.type || stage.stage_name,
                    destination: stage.destination || '',
                    means_of_transport: stage.transport || stage.means_of_transport || '',
                    date_time: stage.date_time || `${stage.time || ''} ${stage.ampm || ''}`.trim(),
                    is_boarding_point: stage.is_boarding_point || stage.type === 'boarding',
                    city_id: stage.city_id || null
                })),

                // Itinerary Items
                itineraryItems: (trekData.itineraryDays || []).map(day => ({
                    activities: (day.activities || [])
                        .filter(activity => activity && activity.trim() !== '')
                })),

                // Accommodations
                accommodations: (trekData.accommodations || []).map(acc => ({
                    night: acc.night || 1,
                    location: acc.location || '',
                    type: acc.type || ''
                })),

                // Images - will be processed below
                images: [],

                // Batches (Service Dates)
                batches: []
            };

            // Log what we're sending
            console.log('📦 Request data before image processing:', {
                inclusions: requestData.inclusions,
                exclusions: requestData.exclusions,
                hasMedia: trekData.media && trekData.media.length > 0
            });

            // Process images - convert File objects to base64
            if (trekData.media && trekData.media.length > 0) {
                console.log('Processing images, count:', trekData.media.length);
                
                const processedImages = await Promise.all(
                    trekData.media.map(async (image, index) => {
                        console.log(`Processing image ${index}:`, {
                            hasFile: !!image.file,
                            fileType: image.file ? image.file.type : 'N/A',
                            hasPreview: !!image.preview,
                            hasData: !!image.data
                        });

                        if (image.file instanceof File) {
                            // Convert File to base64
                            console.log(`Converting file ${index} to base64...`);
                            const base64 = await fileToBase64(image.file);
                            console.log(`File ${index} converted, base64 length:`, base64.length);
                            return {
                                data: base64,
                                caption: image.caption || `Image ${index + 1}`,
                                isCover: image.isCover || index === 0
                            };
                        }
                        
                        // If no file but has preview, use preview
                        const imageData = image.data || image.preview || '';
                        console.log(`Image ${index} using ${image.data ? 'data' : 'preview'}, length:`, imageData.length);
                        
                        return {
                            data: imageData,
                            caption: image.caption || `Image ${index + 1}`,
                            isCover: image.isCover || index === 0
                        };
                    })
                );
                
                requestData.images = processedImages;
                console.log('All images processed, final count:', processedImages.length);
                console.log('Images data lengths:', processedImages.map(img => img.data.length));
            } else {
                console.log('No images to process');
            }

            // Process batches from selected service dates
            if (trekData.selectedServiceDates && trekData.selectedServiceDates.length > 0) {
                requestData.batches = trekData.selectedServiceDates.map(date => {
                    const startDate = new Date(date);
                    const endDate = new Date(date);
                    
                    // Add duration days to get end date
                    const durationDays = parseInt(trekData.duration_days) || 1;
                    endDate.setDate(endDate.getDate() + durationDays - 1);

                    return {
                        start_date: startDate.toISOString().split('T')[0],
                        end_date: endDate.toISOString().split('T')[0],
                        capacity: parseInt(trekData.max_participants) || 20
                    };
                });
            }

            // Make API call
            const response = await fetch(`${API_BASE_URL}/api/vendor/treks/create-complete`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...getVendorAuthHeaders()
                },
                body: JSON.stringify(requestData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw {
                    response: { 
                        data, 
                        status: response.status 
                    },
                    message: data.message || 'Failed to create trek'
                };
            }

            return data;
        } catch (error) {
            console.error('Error creating complete trek:', error);
            throw error;
        }
    },

    /**
     * Update complete trek (limited fields for now)
     * @param {String} trekId - Trek ID to update
     * @param {Object} updateData - Data to update
     * @returns {Promise} Response with updated trek data or error
     */
    updateCompleteTrek: async (trekId, updateData) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/vendor/treks/update-complete/${trekId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...getVendorAuthHeaders()
                },
                body: JSON.stringify(updateData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw {
                    response: { 
                        data, 
                        status: response.status 
                    },
                    message: data.message || 'Failed to update trek'
                };
            }

            return data;
        } catch (error) {
            console.error('Error updating complete trek:', error);
            throw error;
        }
    }
};

/**
 * Helper function to convert File to base64
 * @param {File} file - File object to convert
 * @returns {Promise<String>} Base64 string
 */
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            // Remove data:image/jpeg;base64, prefix
            const base64 = reader.result.split(',')[1];
            resolve(base64);
        };
        reader.onerror = error => reject(error);
    });
}

export default apiTrekUnified;