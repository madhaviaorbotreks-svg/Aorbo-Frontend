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
 * Calculate day offset from a base date
 * @param {Date} baseDate - The reference date (usually departure date)
 * @param {Date} targetDate - The date to calculate offset for
 * @returns {number} - Number of days difference
 */
export const calculateDayOffset = (baseDate, targetDate) => {
    const base = new Date(baseDate);
    const target = new Date(targetDate);
    
    // Reset time to start of day for accurate day calculation
    base.setHours(0, 0, 0, 0);
    target.setHours(0, 0, 0, 0);
    
    const diffTime = target.getTime() - base.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
};

/**
 * Apply day offset to a base date
 * @param {Date} baseDate - The reference date (departure date for new batch)
 * @param {number} dayOffset - Number of days to add
 * @returns {Date} - New date with offset applied
 */
export const applyDayOffset = (baseDate, dayOffset) => {
    const result = new Date(baseDate);
    result.setDate(result.getDate() + dayOffset);
    return result;
};

/**
 * Extract template from trek stages with exact dates
 * @param {Array} trekStages - Array of trek stages with date_time fields
 * @param {Date} baseDepartureDate - The departure date used as Day 0
 * @returns {Array} - Template stages with day offsets
 */
export const extractStageTemplate = (trekStages) => {
    if (!trekStages || !Array.isArray(trekStages)) {
        return [];
    }

    // 🔥 Find earliest stage date (true template base)
    const stageDates = trekStages
        .map(s => s.date_time?.split(' ')[0])
        .filter(Boolean)
        .map(d => new Date(d));

    if (!stageDates.length) return [];

    const templateBaseDate = new Date(Math.min(...stageDates));

    return trekStages.map(stage => {
        const stageDateTimeStr = stage.date_time;
        let stageDate = null;
        let timeStr = '';
        if (stageDateTimeStr) {
            const parts = stageDateTimeStr.split(' ');
            if (parts.length >= 3) {
                const dateStr = parts[0];
                timeStr = `${parts[1]} ${parts[2]}`;
                stageDate = new Date(dateStr);
            }
        }

        const dayOffset = stageDate ? calculateDayOffset(templateBaseDate, stageDate) : 0;

        return {
            ...stage,
            dayOffset,
            timeStr,
            isTemplate: true
        };
    });
};

/**
 * Generate trek stages for a new batch using template
 * @param {Array} stageTemplate - Template stages with day offsets
 * @param {Date} newDepartureDate - New departure date for the batch
 * @param {number} batchId - ID of the batch these stages belong to
 * @returns {Array} - New trek stages with calculated dates
 */
export const generateStagesFromTemplate = (stageTemplate, newDepartureDate, batchId) => {
    if (!stageTemplate || !Array.isArray(stageTemplate) || !newDepartureDate || !batchId) {
        return [];
    }

    return stageTemplate.map(templateStage => {
        // Apply the day offset to the new departure date
        const stageDate = applyDayOffset(newDepartureDate, templateStage.dayOffset);
        
        // Format date as YYYY-MM-DD (timezone-safe)
        const year = stageDate.getFullYear();
        const month = String(stageDate.getMonth() + 1).padStart(2, '0');
        const day = String(stageDate.getDate()).padStart(2, '0');
        const formattedDate = `${year}-${month}-${day}`;
        
        // Combine date with time string
        const dateTime = templateStage.timeStr ? 
            `${formattedDate} ${templateStage.timeStr}` : 
            `${formattedDate} 12:00 PM`;

        return {
            ...templateStage,
            batch_id: batchId,
            date_time: dateTime,
            isTemplate: false // Mark as actual stage, not template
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
 * Check if trek stages have template data (first trek)
 * @param {Array} trekStages - Trek stages array
 * @returns {boolean} - True if stages have template data
 */
export const hasTemplateData = (trekStages) => {
    return trekStages && Array.isArray(trekStages) && 
           trekStages.some(stage => stage.date_time && stage.date_time.includes('-'));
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