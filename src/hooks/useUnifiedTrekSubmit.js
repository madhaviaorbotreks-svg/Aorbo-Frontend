import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { apiTrekUnified } from '@/lib/apiTrekUnified';

/**
 * Custom hook for unified trek submission
 * Handles the complete trek creation in a single API call
 */
export const useUnifiedTrekSubmit = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState({
        status: 'idle',
        message: '',
        percentage: 0
    });

    /**
     * Submit trek with all related data in a single transaction
     * @param {Object} formData - Complete form data from TrekForm
     * @returns {Promise<Object>} Created trek data or throws error
     */
    const submitTrek = async (formData) => {
        setLoading(true);
        setProgress({
            status: 'processing',
            message: 'Preparing trek data...',
            percentage: 10
        });

        try {
            // Validate required fields
            const validationResult = validateTrekData(formData);
            if (!validationResult.isValid) {
                throw new Error(validationResult.error);
            }

            setProgress({
                status: 'processing',
                message: 'Validating data...',
                percentage: 20
            });

            // Prepare data for submission
            const preparedData = prepareTrekData(formData);

            setProgress({
                status: 'processing',
                message: 'Creating trek and all components...',
                percentage: 40
            });

            // Make single API call for complete trek creation
            const response = await apiTrekUnified.createCompleteTrek(preparedData);

            setProgress({
                status: 'processing',
                message: 'Trek created successfully! Redirecting...',
                percentage: 100
            });

            // Success handling
            if (response.success) {
                toast.success('Trek created successfully with all components!');
                
                // Small delay for user to see success message
                setTimeout(() => {
                    navigate(`/vendor/treks/${response.data.id}`);
                }, 1000);

                return response.data;
            } else {
                throw new Error(response.message || 'Failed to create trek');
            }

        } catch (error) {
            console.error('Trek submission error:', error);
            
            setProgress({
                status: 'error',
                message: error.message || 'Failed to create trek',
                percentage: 0
            });

            // Handle specific error types
            if (error.response?.data?.errors) {
                // Validation errors from backend
                const errors = error.response.data.errors;
                const firstError = Object.keys(errors)[0];
                toast.error(`${firstError}: ${errors[firstError][0]}`);
            } else if (error.response?.data?.details?.type === 'DUPLICATE_TREK') {
                toast.error('You already have a trek for this destination with the same dates');
            } else if (error.response?.data?.details?.type === 'IMAGE_PROCESSING_ERROR') {
                toast.error('Failed to process images. Please check the file formats and sizes.');
            } else if (error.message) {
                toast.error(error.message);
            } else {
                toast.error('Failed to create trek. Please try again.');
            }

            throw error;
        } finally {
            setLoading(false);
        }
    };

    /**
     * Validate trek data before submission
     */
    const validateTrekData = (formData) => {
        // Check required fields
        const requiredFields = {
            title: 'Trek title',
            destination_id: 'Destination',
            selectedCities: 'Cities',
            media: 'Images',
            max_participants: 'Maximum participants',
            duration_days: 'Duration days',
            base_price: 'Base price',
            cancellation_policy_id: 'Cancellation policy'
        };

        for (const [field, label] of Object.entries(requiredFields)) {
            const value = formData[field];
            
            if (!value || (Array.isArray(value) && value.length === 0)) {
                return {
                    isValid: false,
                    error: `${label} is required`
                };
            }
        }

        // Validate inclusions
        const totalInclusions = [
            ...(formData.selectedInclusions || []),
            ...(formData.customInclusions || [])
        ].filter(item => item && item.trim() !== '');

        // Note: We now provide a default inclusion in apiTrekUnified.js if none are provided
        // But we still warn the user about this
        if (totalInclusions.length === 0) {
            console.warn('No inclusions provided, will use default inclusion');
        }

        // Validate discount if enabled
        if (formData.has_discount) {
            if (!formData.discount_type) {
                return {
                    isValid: false,
                    error: 'Discount type is required when discount is enabled'
                };
            }
            if (!formData.discount_value || formData.discount_value <= 0) {
                return {
                    isValid: false,
                    error: 'Discount value must be greater than 0'
                };
            }
            if (formData.discount_type === 'percentage' && formData.discount_value > 100) {
                return {
                    isValid: false,
                    error: 'Percentage discount cannot exceed 100%'
                };
            }
        }

        // Validate service dates
        if (!formData.selectedServiceDates || formData.selectedServiceDates.length === 0) {
            return {
                isValid: false,
                error: 'At least one service date is required'
            };
        }

        // Validate images
        if (!formData.media || formData.media.length === 0) {
            return {
                isValid: false,
                error: 'At least one image is required'
            };
        }

        if (formData.media.length > 5) {
            return {
                isValid: false,
                error: 'Maximum 5 images are allowed'
            };
        }

        return { isValid: true };
    };

    /**
     * Prepare trek data for API submission
     */
    const prepareTrekData = (formData) => {
        // The data is already structured properly in formData
        // Just need to ensure proper types and clean up
        return {
            ...formData,
            // Ensure numeric fields are properly typed
            destination_id: parseInt(formData.destination_id),
            duration_days: parseInt(formData.duration_days),
            duration_nights: parseInt(formData.duration_nights),
            base_price: parseFloat(formData.base_price),
            max_participants: parseInt(formData.max_participants),
            cancellation_policy_id: parseInt(formData.cancellation_policy_id),
            
            // Process captain_id
            captain_id: formData.captain_id === 'none' ? null : 
                       formData.captain_id ? parseInt(formData.captain_id) : null,
            
            // Process badge_id
            badge_id: formData.badge_id ? parseInt(formData.badge_id) : null,
            
            // Ensure arrays are properly formatted
            selectedCities: formData.selectedCities || [],
            activities: (formData.activities || []).map(a => 
                typeof a === 'object' ? a.id : a
            ),
            
            // Combine inclusions - ensure at least one exists
            inclusions: (() => {
                const allInclusions = [
                    ...(formData.selectedInclusions || []),
                    ...(formData.customInclusions || [])
                ].filter(item => item && item.trim() !== '');
                
                return allInclusions.length > 0 ? allInclusions : ['Basic trekking support'];
            })(),
            
            // Process exclusions
            exclusions: (formData.customExclusions || [])
                .filter(item => item && item.trim() !== ''),
            
            // Ensure proper status value (only active or deactive allowed)
            status: (formData.status === 'pending_approval' || !formData.status) ? 'deactive' : formData.status,
            
            // Ensure discount values
            has_discount: formData.has_discount || false,
            discount_value: formData.has_discount ? 
                           parseFloat(formData.discount_value || 0) : 0,
            discount_type: formData.has_discount ? 
                          formData.discount_type : null
        };
    };

    /**
     * Reset progress state
     */
    const resetProgress = () => {
        setProgress({
            status: 'idle',
            message: '',
            percentage: 0
        });
    };

    return {
        submitTrek,
        loading,
        progress,
        resetProgress
    };
};

export default useUnifiedTrekSubmit;