/**
 * Slot Preferences Management
 * Handles saving and loading user's slot preferences for trek editing
 */

const STORAGE_KEY = "vendor_slot_preferences";
const SELECTED_DATES_KEY = "selected_dates";
const BLOCKED_DATES_KEY = "blocked_dates";
const TREK_SPECIFIC_KEY = "trek_specific";

/**
 * Save slot preferences to localStorage
 * @param {Object} preferences - Object containing slot preferences
 * @param {string} vendorId - Vendor ID for user-specific storage
 */
export const saveSlotPreferences = (preferences, vendorId) => {
    try {
        const key = `${STORAGE_KEY}_${vendorId}`;
        const existingData = localStorage.getItem(key);
        const data = existingData ? JSON.parse(existingData) : {};

        // Merge with existing data
        const updatedData = {
            ...data,
            ...preferences,
            lastUpdated: new Date().toISOString(),
        };

        localStorage.setItem(key, JSON.stringify(updatedData));
        return true;
    } catch (error) {
        console.error("Error saving slot preferences:", error);
        return false;
    }
};

/**
 * Load slot preferences from localStorage
 * @param {string} vendorId - Vendor ID for user-specific storage
 * @returns {Object} Slot preferences object
 */
export const loadSlotPreferences = (vendorId) => {
    try {
        const key = `${STORAGE_KEY}_${vendorId}`;
        const data = localStorage.getItem(key);

        if (!data) {
            return {
                selectedDates: [],
                blockedDates: [],
                trekSpecific: {},
                lastUpdated: null,
            };
        }

        const preferences = JSON.parse(data);

        // Convert date strings back to Date objects
        const selectedDates = (preferences.selectedDates || []).map(
            (dateStr) => new Date(dateStr)
        );
        const blockedDates = (preferences.blockedDates || []).map(
            (dateStr) => new Date(dateStr)
        );

        return {
            selectedDates,
            blockedDates,
            trekSpecific: preferences.trekSpecific || {},
            lastUpdated: preferences.lastUpdated,
        };
    } catch (error) {
        console.error("Error loading slot preferences:", error);
        return {
            selectedDates: [],
            blockedDates: [],
            trekSpecific: {},
            lastUpdated: null,
        };
    }
};

/**
 * Save trek-specific slot preferences
 * @param {string} vendorId - Vendor ID
 * @param {string} trekId - Trek ID
 * @param {Object} preferences - Trek-specific preferences
 */
export const saveTrekSpecificPreferences = (vendorId, trekId, preferences) => {
    try {
        const key = `${STORAGE_KEY}_${vendorId}`;
        const existingData = localStorage.getItem(key);
        const data = existingData ? JSON.parse(existingData) : {};

        // Update trek-specific preferences
        const updatedData = {
            ...data,
            trekSpecific: {
                ...data.trekSpecific,
                [trekId]: {
                    ...preferences,
                    lastUpdated: new Date().toISOString(),
                },
            },
        };

        localStorage.setItem(key, JSON.stringify(updatedData));
        return true;
    } catch (error) {
        console.error("Error saving trek-specific preferences:", error);
        return false;
    }
};

/**
 * Load trek-specific slot preferences
 * @param {string} vendorId - Vendor ID
 * @param {string} trekId - Trek ID
 * @returns {Object} Trek-specific preferences
 */
export const loadTrekSpecificPreferences = (vendorId, trekId) => {
    try {
        const key = `${STORAGE_KEY}_${vendorId}`;
        const data = localStorage.getItem(key);

        if (!data) return null;

        const preferences = JSON.parse(data);
        const trekPrefs = preferences.trekSpecific?.[trekId];

        if (!trekPrefs) return null;

        // Convert date strings back to Date objects
        const selectedDates = (trekPrefs.selectedDates || []).map(
            (dateStr) => new Date(dateStr)
        );
        const blockedDates = (trekPrefs.blockedDates || []).map(
            (dateStr) => new Date(dateStr)
        );

        return {
            selectedDates,
            blockedDates,
            lastUpdated: trekPrefs.lastUpdated,
        };
    } catch (error) {
        console.error("Error loading trek-specific preferences:", error);
        return null;
    }
};

/**
 * Clear all slot preferences for a vendor
 * @param {string} vendorId - Vendor ID
 */
export const clearSlotPreferences = (vendorId) => {
    try {
        const key = `${STORAGE_KEY}_${vendorId}`;
        localStorage.removeItem(key);
        return true;
    } catch (error) {
        console.error("Error clearing slot preferences:", error);
        return false;
    }
};

/**
 * Export slot preferences as JSON
 * @param {string} vendorId - Vendor ID
 * @returns {string} JSON string of preferences
 */
export const exportSlotPreferences = (vendorId) => {
    try {
        const preferences = loadSlotPreferences(vendorId);
        return JSON.stringify(preferences, null, 2);
    } catch (error) {
        console.error("Error exporting slot preferences:", error);
        return null;
    }
};

/**
 * Import slot preferences from JSON
 * @param {string} vendorId - Vendor ID
 * @param {string} jsonString - JSON string of preferences
 * @returns {boolean} Success status
 */
export const importSlotPreferences = (vendorId, jsonString) => {
    try {
        const preferences = JSON.parse(jsonString);

        // Validate the structure
        if (!preferences || typeof preferences !== "object") {
            throw new Error("Invalid preferences format");
        }

        // Save the imported preferences
        return saveSlotPreferences(preferences, vendorId);
    } catch (error) {
        console.error("Error importing slot preferences:", error);
        return false;
    }
};

/**
 * Get storage usage information
 * @param {string} vendorId - Vendor ID
 * @returns {Object} Storage usage info
 */
export const getStorageInfo = (vendorId) => {
    try {
        const key = `${STORAGE_KEY}_${vendorId}`;
        const data = localStorage.getItem(key);

        if (!data) {
            return {
                size: 0,
                itemCount: 0,
                lastUpdated: null,
            };
        }

        const preferences = JSON.parse(data);
        const trekCount = Object.keys(preferences.trekSpecific || {}).length;

        return {
            size: new Blob([data]).size, // Size in bytes
            itemCount: trekCount + 2, // selectedDates + blockedDates + trek-specific
            lastUpdated: preferences.lastUpdated,
        };
    } catch (error) {
        console.error("Error getting storage info:", error);
        return {
            size: 0,
            itemCount: 0,
            lastUpdated: null,
        };
    }
};


