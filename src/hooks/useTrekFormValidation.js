import { useTrekForm } from '@/contexts/TrekFormContext';

export const useTrekFormValidation = () => {
    const { setValidationErrors } = useTrekForm();

    // Validation and sanitization functions
    const sanitizeText = (text) => {
        if (typeof text !== "string") return "";
        return text.trim().replace(/[<>]/g, ""); // Remove potential HTML tags
    };

    const validateTitle = (title) => {
        const sanitized = sanitizeText(title);
        if (!sanitized)
            return { isValid: false, error: "Trek title is required" };
        if (sanitized.length < 3)
            return {
                isValid: false,
                error: "Trek title must be at least 3 characters",
            };
        if (sanitized.length > 100)
            return {
                isValid: false,
                error: "Trek title must be less than 100 characters",
            };
        if (!/^[a-zA-Z0-9\s\-_.,!?()]+$/.test(sanitized)) {
            return {
                isValid: false,
                error: "Trek title contains invalid characters",
            };
        }
        return { isValid: true, value: sanitized };
    };

    const validateDescription = (description) => {
        const sanitized = sanitizeText(description);
        if (!sanitized) return { isValid: true, value: "" }; // Optional field
        if (sanitized.length > 2000)
            return {
                isValid: false,
                error: "Description must be less than 2000 characters",
            };
        return { isValid: true, value: sanitized };
    };

    const validateNumericField = (value, fieldName, min = 0, max = null) => {
        const num = parseFloat(value);
        if (isNaN(num))
            return {
                isValid: false,
                error: `${fieldName} must be a valid number`,
            };
        if (num < min)
            return {
                isValid: false,
                error: `${fieldName} must be at least ${min}`,
            };
        if (max !== null && num > max)
            return {
                isValid: false,
                error: `${fieldName} must be less than ${max}`,
            };
        return { isValid: true, value: num };
    };

    const validatePrice = (price) => {
        const result = validateNumericField(price, "Price", 1, 100000);
        if (!result.isValid) return result;
        if (result.value % 1 !== 0)
            return { isValid: false, error: "Price must be a whole number" };
        return result;
    };

    const validateParticipants = (participants) => {
        const result = validateNumericField(
            participants,
            "Maximum participants",
            1,
            100
        );
        if (!result.isValid) return result;
        if (result.value % 1 !== 0)
            return {
                isValid: false,
                error: "Maximum participants must be a whole number",
            };
        return result;
    };

    const validateDuration = (days) => {
        const result = validateNumericField(days, "Duration days", 1, 30);
        if (!result.isValid) return result;
        if (result.value % 1 !== 0)
            return {
                isValid: false,
                error: "Duration days must be a whole number",
            };
        return result;
    };

    const validateDiscount = (discount, type) => {
        if (type === "percentage") {
            const result = validateNumericField(
                discount,
                "Discount percentage",
                1,
                100
            );
            if (!result.isValid) return result;
            if (result.value % 1 !== 0)
                return {
                    isValid: false,
                    error: "Discount percentage must be a whole number",
                };
            return result;
        } else {
            return validateNumericField(discount, "Discount amount", 1, 10000);
        }
    };

    const validateTextArea = (
        text,
        fieldName,
        minLength = 10,
        maxLength = 1000
    ) => {
        const sanitized = sanitizeText(text);
        if (!sanitized)
            return { isValid: false, error: `${fieldName} is required` };
        if (sanitized.length < minLength)
            return {
                isValid: false,
                error: `${fieldName} must be at least ${minLength} characters`,
            };
        if (sanitized.length > maxLength)
            return {
                isValid: false,
                error: `${fieldName} must be less than ${maxLength} characters`,
            };
        return { isValid: true, value: sanitized };
    };

    const validateEmail = (email) => {
        const sanitized = sanitizeText(email);
        if (!sanitized) return { isValid: false, error: "Email is required" };
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(sanitized))
            return {
                isValid: false,
                error: "Please enter a valid email address",
            };
        return { isValid: true, value: sanitized };
    };

    const validatePhone = (phone) => {
        const sanitized = sanitizeText(phone);
        if (!sanitized)
            return { isValid: false, error: "Phone number is required" };
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        if (!phoneRegex.test(sanitized.replace(/[\s\-\(\)]/g, ""))) {
            return {
                isValid: false,
                error: "Please enter a valid phone number",
            };
        }
        return { isValid: true, value: sanitized };
    };

    const validateUrl = (url) => {
        const sanitized = sanitizeText(url);
        if (!sanitized) return { isValid: true, value: "" }; // Optional field
        try {
            new URL(sanitized);
            return { isValid: true, value: sanitized };
        } catch {
            return { isValid: false, error: "Please enter a valid URL" };
        }
    };

    // Comprehensive form validation
    const validateForm = (formData) => {
        const errors = {};
        
        // Debug logging
        console.log('=== VALIDATION DEBUG ===');
        console.log('selectedServiceDates:', formData.selectedServiceDates);
        console.log('autoGeneratedDates:', formData.autoGeneratedDates);
        console.log('selectedServiceDays:', formData.selectedServiceDays);
        console.log('========================');

        // Required fields validation
        const requiredFields = [
            { field: 'title', validator: validateTitle },
            { field: 'destination_id', message: 'Destination is required' },
            { field: 'selectedCities', message: 'At least one city is required', isArray: true },
            { field: 'media', message: 'At least one image is required', isArray: true },
            { field: 'max_participants', validator: validateParticipants },
            { field: 'duration_days', validator: validateDuration },
            { field: 'base_price', validator: validatePrice },
            { field: 'cancellation_policy_id', message: 'Cancellation policy is required' },
        ];

        requiredFields.forEach(({ field, validator, message, isArray }) => {
            const value = formData[field];
            
            if (validator) {
                const result = validator(value);
                if (!result.isValid) {
                    errors[field] = result.error;
                }
            } else if (isArray) {
                if (!value || !Array.isArray(value) || value.length === 0) {
                    errors[field] = message;
                }
            } else {
                if (!value || value.toString().trim() === '') {
                    errors[field] = message;
                }
            }
        });

        // Validate inclusions (combined)
        const selectedInclusionIds = (formData.selectedInclusions || []).filter(id => id && id !== '');
        const customInclusionStrings = (formData.customInclusions || []).filter(item => item && typeof item === 'string' && item.trim() !== '');
        const totalInclusions = [...selectedInclusionIds, ...customInclusionStrings];

        if (totalInclusions.length === 0) {
            errors.inclusions = 'At least one inclusion is required';
        }

        // Validate service dates - accept either actual dates OR service days as sufficient
        const selectedDates = formData.selectedServiceDates || [];
        const autoGeneratedDates = formData.autoGeneratedDates || [];
        const selectedServiceDays = formData.selectedServiceDays || [];
        
        // If we have actual dates saved, use those
        const totalServiceDates = [...selectedDates, ...autoGeneratedDates];
        
        // If no dates are saved but we have service days selected, that's acceptable
        // (dates can be generated from service days during backend processing)
        if (totalServiceDates.length === 0 && selectedServiceDays.length === 0) {
            errors.serviceDates = 'At least one service day or date is required';
        }

        // Validate discount if enabled
        if (formData.has_discount) {
            if (!formData.discount_type) {
                errors.discount_type = 'Discount type is required when discount is enabled';
            }
            if (!formData.discount_value || formData.discount_value <= 0) {
                errors.discount_value = 'Discount value must be greater than 0';
            }
            if (formData.discount_type === 'percentage' && formData.discount_value > 100) {
                errors.discount_value = 'Percentage discount cannot exceed 100%';
            }
        }

        // Optional field validation
        if (formData.description) {
            const descResult = validateDescription(formData.description);
            if (!descResult.isValid) {
                errors.description = descResult.error;
            }
        }

        if (formData.short_description) {
            if (formData.short_description.length > 200) {
                errors.short_description = 'Short description must be less than 200 characters';
            }
        }

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    return {
        sanitizeText,
        validateTitle,
        validateDescription,
        validateNumericField,
        validatePrice,
        validateParticipants,
        validateDuration,
        validateDiscount,
        validateTextArea,
        validateEmail,
        validatePhone,
        validateUrl,
        validateForm,
    };
};

export default useTrekFormValidation;