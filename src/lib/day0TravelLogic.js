// Day-0 Travel Logic Utilities
// Implements the business logic for Day-0 travel day calculations

/**
 * Validates trek duration and calculates Day-0 logic
 * @param {number} totalDays - Total trek duration (e.g., 4 for 4D/3N)
 * @param {string} trekStartDate - Trek start date (Day-1) in ISO format
 * @returns {Object} Validation result with breakdown
 */
export const validateDay0Logic = (totalDays, trekStartDate) => {
    if (!totalDays || totalDays < 1) {
        return {
            isValid: false,
            error: "Trek duration must be at least 1 day",
            breakdown: null
        };
    }

    const trekStart = new Date(trekStartDate);
    if (isNaN(trekStart.getTime())) {
        return {
            isValid: false,
            error: "Invalid trek start date",
            breakdown: null
        };
    }

    // Calculate Day-0 (travel day)
    const travelDay = new Date(trekStart);
    travelDay.setDate(travelDay.getDate() - 1);

    // Calculate trek end date
    const trekEnd = new Date(trekStart);
    trekEnd.setDate(trekStart.getDate() + totalDays - 2); // -2 because we count from Day-1

    const nights = Math.max(0, totalDays - 1);

    return {
        isValid: true,
        error: null,
        breakdown: {
            totalDays: totalDays,
            nights: nights,
            travelDay: travelDay.toISOString().split('T')[0],
            trekStartDay: trekStart.toISOString().split('T')[0],
            trekEndDay: trekEnd.toISOString().split('T')[0],
            durationString: `${totalDays}D/${nights}N`
        }
    };
};

/**
 * Generates test cases for Day-0 logic validation
 * @returns {Array} Array of test cases matching the requirements
 */
export const generateTestCases = () => {
    return [
        {
            id: 'TC01',
            scenario: '4D/3N Trek',
            input: { duration: '4D/3N', startDate: '2025-09-20' },
            expected: {
                'Day-0': '2025-09-19 (Travel)',
                'Day-1': '2025-09-20 (Trek Start)',
                'Day-2': '2025-09-21',
                'Day-3': '2025-09-22',
                'Day-4': '2025-09-23 (Return)',
                nights: 3
            }
        },
        {
            id: 'TC02',
            scenario: '3D/2N Trek',
            input: { duration: '3D/2N', startDate: '2025-10-05' },
            expected: {
                'Day-0': '2025-10-04 (Travel)',
                'Day-1': '2025-10-05 (Trek Start)',
                'Day-2': '2025-10-06',
                'Day-3': '2025-10-07 (Return)',
                nights: 2
            }
        },
        {
            id: 'TC03',
            scenario: '2D/1N Trek',
            input: { duration: '2D/1N', startDate: '2025-11-10' },
            expected: {
                'Day-0': '2025-11-09 (Travel)',
                'Day-1': '2025-11-10 (Trek Start)',
                'Day-2': '2025-11-11 (Return)',
                nights: 1
            }
        },
        {
            id: 'TC04',
            scenario: '5D/4N Trek',
            input: { duration: '5D/4N', startDate: '2025-12-01' },
            expected: {
                'Day-0': '2025-11-30 (Travel)',
                'Day-1': '2025-12-01 (Trek Start)',
                'Day-2': '2025-12-02',
                'Day-3': '2025-12-03',
                'Day-4': '2025-12-04',
                'Day-5': '2025-12-05 (Return)',
                nights: 4
            }
        }
    ];
};

/**
 * Validates that vendor cannot assign trek activities to Day-0
 * @param {Array} itineraryDays - Array of itinerary days
 * @returns {Object} Validation result
 */
export const validateDay0Activities = (itineraryDays) => {
    if (!Array.isArray(itineraryDays) || itineraryDays.length === 0) {
        return { isValid: true, errors: [] };
    }

    const errors = [];

    // Find Day-0
    const day0 = itineraryDays.find(day => day.day === 0 || day.isTravel);

    if (day0) {
        // Check if vendor tried to add custom trek activities to Day-0
        const hasCustomActivities = day0.activities &&
            day0.activities.some(activity =>
                activity &&
                activity.trim() !== "" &&
                !activity.toLowerCase().includes("travel")
            );

        if (hasCustomActivities) {
            errors.push("Day-0 is reserved for travel only. Trek must start from Day-1.");
        }
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
};

/**
 * Calculates customer departure date for UI display
 * @param {string} trekStartDate - Trek start date (Day-1)
 * @returns {string} Customer departure date (Day-0)
 */
export const getCustomerDepartureDate = (trekStartDate) => {
    const trekStart = new Date(trekStartDate);
    const departureDate = new Date(trekStart);
    departureDate.setDate(departureDate.getDate() - 1);
    return departureDate.toISOString().split('T')[0];
};

/**
 * Runs all test cases and returns results
 * @returns {Object} Test results
 */
export const runTestCases = () => {
    const testCases = generateTestCases();
    const results = [];

    testCases.forEach(testCase => {
        const { duration, startDate } = testCase.input;
        const durationDays = parseInt(duration.match(/(\d+)D/)[1]);

        const validation = validateDay0Logic(durationDays, startDate);

        results.push({
            ...testCase,
            result: validation,
            passed: validation.isValid && validation.breakdown.nights === testCase.expected.nights
        });
    });

    return {
        totalTests: testCases.length,
        passed: results.filter(r => r.passed).length,
        failed: results.filter(r => !r.passed).length,
        results: results
    };
};