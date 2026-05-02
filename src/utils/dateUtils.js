/**
 * Safe Date Utilities
 * Handles invalid date values gracefully to prevent "Invalid time value" errors
 */

/**
 * Safely parse a date value
 * @param {any} dateValue - The date value to parse
 * @param {Date|string} fallback - Fallback value if parsing fails
 * @returns {Date|null} Valid Date object or null
 */
export function safeParseDate(dateValue, fallback = null) {
    // Handle null/undefined
    if (dateValue === null || dateValue === undefined) {
        return fallback ? new Date(fallback) : null;
    }
    
    // Handle empty strings
    if (dateValue === '' || dateValue === '0000-00-00' || dateValue === '0000-00-00 00:00:00') {
        return fallback ? new Date(fallback) : null;
    }
    
    // Try to parse the date
    try {
        const date = new Date(dateValue);
        
        // Check if the date is valid
        if (isNaN(date.getTime())) {
            console.warn('Invalid date value:', dateValue);
            return fallback ? new Date(fallback) : null;
        }
        
        return date;
    } catch (error) {
        console.warn('Error parsing date:', dateValue, error);
        return fallback ? new Date(fallback) : null;
    }
}

/**
 * Format a date safely
 * @param {any} dateValue - The date value to format
 * @param {string} format - Format type ('date', 'datetime', 'time', 'relative')
 * @param {string} fallback - Fallback text if date is invalid
 * @returns {string} Formatted date string or fallback
 */
export function safeFormatDate(dateValue, format = 'date', fallback = 'N/A') {
    const date = safeParseDate(dateValue);
    
    if (!date) {
        return fallback;
    }
    
    try {
        switch (format) {
            case 'date':
                return date.toLocaleDateString();
            case 'datetime':
                return date.toLocaleString();
            case 'time':
                return date.toLocaleTimeString();
            case 'iso':
                return date.toISOString();
            case 'relative':
                return getRelativeTime(date);
            default:
                return date.toLocaleDateString();
        }
    } catch (error) {
        console.warn('Error formatting date:', dateValue, error);
        return fallback;
    }
}

/**
 * Get relative time (e.g., "2 hours ago")
 * @param {Date} date - The date to compare
 * @returns {string} Relative time string
 */
function getRelativeTime(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffSecs < 60) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    if (diffDays < 30) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString();
}

/**
 * Check if a date value is valid
 * @param {any} dateValue - The date value to check
 * @returns {boolean} True if valid date
 */
export function isValidDate(dateValue) {
    const date = safeParseDate(dateValue);
    return date !== null;
}

/**
 * Get a safe date for form inputs
 * @param {any} dateValue - The date value
 * @returns {string} Date string in YYYY-MM-DD format or empty string
 */
export function safeInputDate(dateValue) {
    const date = safeParseDate(dateValue);
    if (!date) return '';
    
    try {
        return date.toISOString().split('T')[0];
    } catch (error) {
        console.warn('Error converting date for input:', dateValue, error);
        return '';
    }
}

/**
 * Get a safe datetime for form inputs
 * @param {any} dateValue - The date value
 * @returns {string} Datetime string in YYYY-MM-DDTHH:mm format or empty string
 */
export function safeInputDateTime(dateValue) {
    const date = safeParseDate(dateValue);
    if (!date) return '';
    
    try {
        return date.toISOString().slice(0, 16);
    } catch (error) {
        console.warn('Error converting datetime for input:', dateValue, error);
        return '';
    }
}