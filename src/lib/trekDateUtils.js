/**
 * Trek Date Template Generation Utilities
 * 
 * This module handles the template-based date generation for trek stages.
 * The logic works as follows:
 * 
 * 1. First trek: Admin enters exact dates for all stages
 * 2. System calculates day offsets from the departure date (Day 0, Day +1, etc.)
 * 3. Future batches: System applies these offsets to new departure dates
 */

/**
 * Parse a date string like "2026-03-09" or "2026-03-09 08:09 PM" into a
 * local Date object WITHOUT timezone shifting.
 *
 * Why: new Date("2026-03-09") parses as UTC midnight, which can shift to
 * the wrong local day in non-UTC timezones, causing dayOffset to be off by 1.
 */
const parseDateStringLocal = (dateStr) => {
    if (!dateStr) return null;
    const datePart = dateStr.split(' ')[0];
    const [year, month, day] = datePart.split('-').map(Number);
    if (!year || !month || !day) return null;
    return new Date(year, month - 1, day);
};

/**
 * Calculate day offset from a base date
 * @param {Date} baseDate - The reference date (usually departure date)
 * @param {Date} stageDate - The date to calculate offset for
 * @returns {number} - Number of days difference
 */
export const calculateDayOffset = (baseDate, stageDate) => {
    const base = new Date(
        baseDate.getFullYear(),
        baseDate.getMonth(),
        baseDate.getDate()
    );
    const stage = new Date(
        stageDate.getFullYear(),
        stageDate.getMonth(),
        stageDate.getDate()
    );
    const msPerDay = 24 * 60 * 60 * 1000;
    return Math.round((stage - base) / msPerDay);
};

/**
 * Apply day offset to a base date
 * @param {Date} baseDate - The reference date (departure date for new batch)
 * @param {number} dayOffset - Number of days to add
 * @returns {Date} - New date with offset applied
 */
export const applyDayOffset = (baseDate, dayOffset = 0) => {
    const result = new Date(
        baseDate.getFullYear(),
        baseDate.getMonth(),
        baseDate.getDate() + dayOffset
    );
    return result;
};

/**
 * Check if trek stages have template data (first trek)
 * @param {Array} trekStages - Trek stages array
 * @returns {boolean} - True if stages have template data
 */
export const hasTemplateData = (trekStages) => {
    return (
        trekStages &&
        Array.isArray(trekStages) &&
        trekStages.some(
            (stage) => stage.date_time && stage.date_time.includes('-')
        )
    );
};

/**
 * Extract template from trek stages with exact dates.
 * Uses timezone-safe local date parsing to ensure correct dayOffset values
 * regardless of the server/browser timezone.
 *
 * @param {Array} trekStages - Array of trek stages with date_time fields
 * @returns {Array} - Template stages with day offsets
 */
export const extractStageTemplate = (trekStages, batchStartDate) => {
    if (!trekStages || !Array.isArray(trekStages)) return [];

    // Use the batch start date as offset 0, not earliest stage date
    const templateBaseDate = parseDateStringLocal(batchStartDate);
    if (!templateBaseDate) return [];

    return trekStages.map((stage) => {
        const stageDateTimeStr = stage.date_time;
        let stageDate = null;
        let timeStr = '';

        if (stageDateTimeStr) {
            const parts = stageDateTimeStr.split(' ');
            if (parts.length >= 3) {
                timeStr = `${parts[1]} ${parts[2]}`;
                stageDate = parseDateStringLocal(parts[0]);
            } else if (parts.length === 1) {
                stageDate = parseDateStringLocal(parts[0]);
            }
        }

        // If no date_time (e.g. boarding), default to offset 0
        const dayOffset = stageDate
            ? calculateDayOffset(templateBaseDate, stageDate)
            : 0;

        return {
            ...stage,
            dayOffset,
            timeStr,
            isTemplate: true,
        };
    });
};

/**
 * Generate trek stages for a new batch using template
 * @param {Array} stageTemplate - Template stages with day offsets
 * @param {Date} newDepartureDate - New departure date for the batch
 * @param {string} batchId - ID of the batch these stages belong to
 * @returns {Array} - New trek stages with calculated dates
 */
export const generateStagesFromTemplate = (stageTemplate, newDepartureDate, batchId) => {
    if (!stageTemplate || !Array.isArray(stageTemplate) || !newDepartureDate || !batchId) {
        return [];
    }

    return stageTemplate.map((templateStage) => {
        const stageDate = applyDayOffset(newDepartureDate, templateStage.dayOffset);

        // Format as YYYY-MM-DD (always local, timezone-safe)
        const year = stageDate.getFullYear();
        const month = String(stageDate.getMonth() + 1).padStart(2, '0');
        const day = String(stageDate.getDate()).padStart(2, '0');
        const formattedDate = `${year}-${month}-${day}`;

        const dateTime = templateStage.timeStr
            ? `${formattedDate} ${templateStage.timeStr}`
            : `${formattedDate} 12:00 PM`;

        return {
            ...templateStage,
            batch_id: batchId,
            date_time: dateTime,
            isTemplate: false,
        };
    });
};

/**
 * Format date for display
 * @param {Date} date - Date to format
 * @returns {string} - Formatted date string
 */
export const formatDateForDisplay = (date) => {
    if (!date) return '';
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

/**
 * Parse date-time string to components
 * @param {string} dateTimeStr - Date-time string like "2024-08-26 10:30 AM"
 * @returns {Object} - Object with date, time, and ampm components
 */
export const parseDateTimeString = (dateTimeStr) => {
    if (!dateTimeStr) return { date: '', time: '', ampm: 'AM' };

    const parts = dateTimeStr.split(' ');
    if (parts.length < 3) return { date: '', time: '', ampm: 'AM' };

    return {
        date: parts[0], // "2024-08-26"
        time: parts[1], // "10:30"
        ampm: parts[2] // "AM"
    };
};

/**
 * Combine date, time, and ampm into date-time string
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {string} time - Time in HH:MM format
 * @param {string} ampm - AM or PM
 * @returns {string} - Combined date-time string
 */
export const combineDateTimeString = (date, time, ampm) => {
    if (!date || !time) return '';
    return `${date} ${time} ${ampm || 'AM'}`;
};