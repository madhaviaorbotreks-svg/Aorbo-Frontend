/**
 * IST (Indian Standard Time) Date Utilities for Frontend
 * Centralized timezone handling for consistent date operations
 */

const IST_TIMEZONE = 'Asia/Kolkata';
const IST_OFFSET = '+05:30';

/**
 * Get current date and time in IST
 * @returns {Date} Current date in IST
 */
export const getCurrentISTDate = () => {
    return new Date(new Date().toLocaleString("en-US", { timeZone: IST_TIMEZONE }));
};

/**
 * Convert any date to IST
 * @param {Date|string} date - Date to convert
 * @returns {Date} Date in IST
 */
export const toISTDate = (date) => {
    const inputDate = new Date(date);
    return new Date(inputDate.toLocaleString("en-US", { timeZone: IST_TIMEZONE }));
};

/**
 * Format date to YYYY-MM-DD in IST (timezone-safe)
 * @param {Date|string} date - Date to format
 * @returns {string} Date in YYYY-MM-DD format (IST)
 */
export const formatISTDate = (date = new Date()) => {
    // Convert to IST first
    const istDate = typeof date === 'string' ? new Date(date) : date;

    // Get IST components directly to avoid timezone issues
    const istDateString = istDate.toLocaleDateString('en-CA', {
        timeZone: IST_TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });

    return istDateString; // Returns YYYY-MM-DD format
};

/**
 * Format date to YYYY-MM-DD HH:MM:SS in IST
 * @param {Date|string} date - Date to format
 * @returns {string} DateTime in YYYY-MM-DD HH:MM:SS format (IST)
 */
export const formatISTDateTime = (date = new Date()) => {
    const istDate = typeof date === 'string' ? new Date(date) : date;

    // Get date part
    const dateStr = formatISTDate(istDate);

    // Get time part in IST
    const timeStr = istDate.toLocaleTimeString('en-GB', {
        timeZone: IST_TIMEZONE,
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });

    return `${dateStr} ${timeStr}`;
};

/**
 * Parse date string and ensure it's treated as IST
 * @param {string} dateString - Date string (YYYY-MM-DD or YYYY-MM-DD HH:MM:SS)
 * @returns {Date} Parsed date
 */
export const parseISTDate = (dateString) => {
    if (!dateString) return null;

    // If date string doesn't include time, assume midnight
    const dateTimeString = dateString.includes(' ') ? dateString : `${dateString} 00:00:00`;

    // Parse as local date (assuming input is in IST)
    const date = new Date(dateTimeString);
    return date;
};

/**
 * Add days to a date in IST
 * @param {Date|string} date - Base date
 * @param {number} days - Number of days to add
 * @returns {Date} New date
 */
export const addDaysIST = (date, days) => {
    const baseDate = typeof date === 'string' ? parseISTDate(date) : new Date(date);
    const newDate = new Date(baseDate);
    newDate.setDate(newDate.getDate() + days);
    return newDate;
};

/**
 * Calculate difference in days between two dates
 * @param {Date|string} startDate - Start date
 * @param {Date|string} endDate - End date
 * @returns {number} Difference in days
 */
export const daysDifferenceIST = (startDate, endDate) => {
    const start = typeof startDate === 'string' ? parseISTDate(startDate) : new Date(startDate);
    const end = typeof endDate === 'string' ? parseISTDate(endDate) : new Date(endDate);

    // Reset time to start of day for accurate day calculation
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    const diffTime = end.getTime() - start.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

/**
 * Check if a date is today in IST
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if date is today in IST
 */
export const isToday = (date) => {
    const today = formatISTDate();
    const checkDate = formatISTDate(date);
    return today === checkDate;
};

/**
 * Check if a date is in the past in IST
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if date is in the past
 */
export const isPast = (date) => {
    const today = getCurrentISTDate();
    const checkDate = typeof date === 'string' ? parseISTDate(date) : new Date(date);
    checkDate.setHours(23, 59, 59, 999); // End of day for comparison
    return checkDate < today;
};

/**
 * Check if a date is in the future in IST
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if date is in the future
 */
export const isFuture = (date) => {
    const today = getCurrentISTDate();
    const checkDate = typeof date === 'string' ? parseISTDate(date) : new Date(date);
    checkDate.setHours(0, 0, 0, 0); // Start of day for comparison
    return checkDate > today;
};

/**
 * Format date for user display in Indian format
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date (e.g., "18 Sep 2025")
 */
export const formatDisplayDate = (date) => {
    const inputDate = typeof date === 'string' ? parseISTDate(date) : date;
    return inputDate.toLocaleDateString('en-IN', {
        timeZone: IST_TIMEZONE,
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
};

/**
 * Format date and time for user display in Indian format
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted datetime (e.g., "18 Sep 2025, 10:30 AM")
 */
export const formatDisplayDateTime = (date) => {
    const inputDate = typeof date === 'string' ? parseISTDate(date) : date;
    return inputDate.toLocaleString('en-IN', {
        timeZone: IST_TIMEZONE,
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
};

/**
 * Get start of day in IST
 * @param {Date|string} date - Date
 * @returns {Date} Start of day
 */
export const startOfDayIST = (date = new Date()) => {
    const inputDate = typeof date === 'string' ? parseISTDate(date) : new Date(date);
    inputDate.setHours(0, 0, 0, 0);
    return inputDate;
};

/**
 * Get end of day in IST
 * @param {Date|string} date - Date
 * @returns {Date} End of day
 */
export const endOfDayIST = (date = new Date()) => {
    const inputDate = typeof date === 'string' ? parseISTDate(date) : new Date(date);
    inputDate.setHours(23, 59, 59, 999);
    return inputDate;
};

/**
 * Create date range in IST-safe format
 * @param {Date|string} startDate - Start date
 * @param {number} durationDays - Duration in days
 * @returns {Object} Object with start_date and end_date in YYYY-MM-DD format
 */
export const createDateRange = (startDate, durationDays) => {
    const start = typeof startDate === 'string' ? parseISTDate(startDate) : startDate;
    const end = addDaysIST(start, durationDays - 1); // Duration includes start date

    return {
        start_date: formatISTDate(start),
        end_date: formatISTDate(end)
    };
};

// Export constants
export { IST_TIMEZONE, IST_OFFSET };

// Default export
export default {
    IST_TIMEZONE,
    IST_OFFSET,
    getCurrentISTDate,
    toISTDate,
    formatISTDate,
    formatISTDateTime,
    parseISTDate,
    addDaysIST,
    daysDifferenceIST,
    isToday,
    isPast,
    isFuture,
    startOfDayIST,
    endOfDayIST,
    formatDisplayDate,
    formatDisplayDateTime,
    createDateRange
};