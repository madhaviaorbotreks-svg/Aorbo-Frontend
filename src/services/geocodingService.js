// FIXED(kiro): OSM-INTEGRATION - Frontend geocoding service
// Feature: osm-trek-integration
// Purpose: Frontend service for geocoding with debouncing to minimize API calls

import { apiAdmin } from '../lib/api';

let debounceTimer = null;

/**
 * Search for locations using the Nominatim geocoding API
 * 
 * @param query - Location search query (minimum 3 characters)
 * @param featureType - Filter by feature type ('city' or 'all')
 * @returns Array of geocoded location results
 * 
 * Requirements: 3.1, 5.1
 */
export async function searchLocations(query, featureType = 'all') {
  // Validate query length
  if (!query || query.trim().length < 3) {
    return [];
  }

  try {
    // Call backend geocoding endpoint
    const response = await apiAdmin.post('/api/admin/geocode', {
      query: query.trim(),
      featureType,
    });

    return response.data || [];
  } catch (error) {
    console.error('Geocoding error:', error);
    throw error;
  }
}

/**
 * Debounced search function to prevent excessive API calls
 * 
 * Delays the API call by 500ms after the user stops typing.
 * If the user types again within 500ms, the previous timer is cancelled.
 * 
 * @param query - Location search query
 * @param callback - Callback function to receive results
 * @param delay - Debounce delay in milliseconds (default: 500ms)
 * 
 * Requirements: 3.2, 5.1
 */
export function debouncedSearch(query, callback, delay = 500) {
  // Clear previous timer if it exists
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  // Set new timer
  debounceTimer = setTimeout(async () => {
    try {
      const results = await searchLocations(query);
      callback(results);
    } catch (error) {
      // Return empty array on error
      callback([]);
    }
  }, delay);
}

/**
 * Cancel any pending debounced search
 * Useful for cleanup when component unmounts
 */
export function cancelDebouncedSearch() {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
}
