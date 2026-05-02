import { useMemo } from 'react';
import { safeParseDate, safeFormatDate, isValidDate } from '../utils/dateUtils';

/**
 * Hook for safe date handling in React components
 * @param {any} dateValue - The date value to handle
 * @param {object} options - Options for date handling
 * @returns {object} Safe date utilities
 */
export function useSafeDate(dateValue, options = {}) {
    const {
        fallback = null,
        format = 'date',
        fallbackText = 'N/A'
    } = options;
    
    const safeDate = useMemo(() => {
        return safeParseDate(dateValue, fallback);
    }, [dateValue, fallback]);
    
    const formattedDate = useMemo(() => {
        return safeFormatDate(dateValue, format, fallbackText);
    }, [dateValue, format, fallbackText]);
    
    const isValid = useMemo(() => {
        return isValidDate(dateValue);
    }, [dateValue]);
    
    return {
        date: safeDate,
        formatted: formattedDate,
        isValid,
        raw: dateValue
    };
}

/**
 * Hook for handling multiple date fields in an object
 * @param {object} data - Object containing date fields
 * @param {string[]} dateFields - Array of field names that contain dates
 * @returns {object} Object with safe date handling for all fields
 */
export function useSafeDates(data, dateFields = []) {
    return useMemo(() => {
        if (!data || typeof data !== 'object') {
            return {};
        }
        
        const result = { ...data };
        
        // Auto-detect date fields if not provided
        const fieldsToCheck = dateFields.length > 0 ? dateFields : 
            Object.keys(data).filter(key => 
                key.includes('date') || key.includes('time') || key.includes('at') ||
                key.includes('created') || key.includes('updated') || key.includes('approved')
            );
        
        fieldsToCheck.forEach(field => {
            if (data[field] !== undefined) {
                result[field] = safeParseDate(data[field]);
                result[`${field}_formatted`] = safeFormatDate(data[field]);
                result[`${field}_valid`] = isValidDate(data[field]);
            }
        });
        
        return result;
    }, [data, dateFields]);
}