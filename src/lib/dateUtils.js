/**
 * Date utility functions for handling timezone-aware date operations
 * Uses Asia/Kolkata (IST, UTC+5:30) timezone consistently
 */

/**
 * Parse ISO date string and treat as UTC midnight, then convert to Asia/Kolkata
 * @param {string} dateString - ISO date string (e.g., "2025-09-11")
 * @returns {Date} Date object in Asia/Kolkata timezone
 */
export const parseISODateAsIST = (dateString) => {
    if (!dateString) return null;

    // Treat YYYY-MM-DD as UTC midnight
    const utcDate = new Date(`${dateString}T00:00:00Z`);

    if (isNaN(utcDate.getTime())) return null;

    // Convert to Asia/Kolkata timezone
    // IST is UTC+5:30, so we add 5.5 hours
    const istOffset = 5.5 * 60 * 60 * 1000; // 5.5 hours in milliseconds
    const istDate = new Date(utcDate.getTime() + istOffset);

    return istDate;
};

/**
 * Format date as "DD MMM YYYY" in Asia/Kolkata timezone
 * @param {string} dateString - ISO date string (e.g., "2025-09-11")
 * @returns {string} Formatted date string (e.g., "11 Sep 2025")
 */
export const formatDateAsIST = (dateString) => {
    if (!dateString) return "Not set";

    const istDate = parseISODateAsIST(dateString);
    if (!istDate) return "Invalid date";

    const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
    ];

    const day = istDate.getDate().toString().padStart(2, "0");
    const month = months[istDate.getMonth()];
    const year = istDate.getFullYear();

    return `${day} ${month} ${year}`;
};

/**
 * Format date range as "DD MMM YYYY → DD MMM YYYY" in Asia/Kolkata timezone
 * @param {string} startDate - ISO start date string
 * @param {string} endDate - ISO end date string
 * @returns {string} Formatted date range string
 */
export const formatDateRangeAsIST = (startDate, endDate) => {
    if (!startDate || !endDate) return "Dates not set";

    const start = formatDateAsIST(startDate);
    const end = formatDateAsIST(endDate);

    return `${start} → ${end}`;
};

/**
 * Check if a batch is editable (not entirely in the past)
 * @param {string} endDate - ISO end date string
 * @returns {boolean} True if batch is editable
 */
export const isBatchEditable = (endDate) => {
    if (!endDate) return false;

    const batchEndDate = parseISODateAsIST(endDate);
    if (!batchEndDate) return false;

    // Get today's date in IST
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const todayIST = new Date(now.getTime() + istOffset);
    todayIST.setHours(0, 0, 0, 0); // Start of day

    // Batch is editable if end_date >= today
    return batchEndDate >= todayIST;
};

/**
 * Get current date in Asia/Kolkata timezone
 * @returns {Date} Current date in IST
 */
export const getCurrentDateIST = () => {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    return new Date(now.getTime() + istOffset);
};

/**
 * Format date for display with timezone indicator
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date with IST indicator
 */
export const formatDateWithTimezone = (dateString) => {
    if (!dateString) return "Not set";

    const istDate = parseISODateAsIST(dateString);
    if (!istDate) return "Invalid date";

    const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
    ];

    const day = istDate.getDate().toString().padStart(2, "0");
    const month = months[istDate.getMonth()];
    const year = istDate.getFullYear();

    return `${day} ${month} ${year} (IST)`;
};



/**
 * Format ISO date string for HTML inputs (date or datetime-local)
 * Specifically handles stripping the 'Z' and milliseconds which cause browser warnings
 * @param {string|Date} dateSource - ISO string or Date object
 * @param {'date' | 'datetime-local'} type - Input type
 * @returns {string} Formatted string compatible with input value
 */
export const formatDateForInput = (dateSource, type = 'date') => {
    if (!dateSource) return "";
    const date = new Date(dateSource);
    if (isNaN(date.getTime())) return "";

    const pad = (num) => String(num).padStart(2, "0");
    const yyyy = date.getFullYear();
    const mm = pad(date.getMonth() + 1);
    const dd = pad(date.getDate());

    if (type === "datetime-local") {
        const hh = pad(date.getHours());
        const min = pad(date.getMinutes());
        return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
    }

    return `${yyyy}-${mm}-${dd}`;
};
