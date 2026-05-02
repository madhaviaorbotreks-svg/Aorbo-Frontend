// FIXED(kiro): OSM-INTEGRATION - Map bounds controller component
// Feature: osm-trek-integration
// Purpose: Automatically adjust map viewport to fit all markers with appropriate padding

import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';

/**
 * MapBoundsController Component
 * 
 * Automatically adjusts the map viewport to fit all markers with padding.
 * This is a utility component that doesn't render any visible elements.
 * 
 * @param markers - Array of marker positions [[lat, lon], ...]
 * @param padding - Optional padding around bounds [vertical, horizontal] (default: [50, 50])
 * 
 * Behavior:
 * - Calculates bounding box that encompasses all markers
 * - Adjusts map zoom and center to fit bounds
 * - Applies padding for better visibility
 * - Only updates when markers change
 * 
 * Requirements: 2.6, 7.5, 10.4
 */
export const MapBoundsController = ({
  markers,
  padding = [50, 50],
}) => {
  const map = useMap();

  useEffect(() => {
    // Filter out invalid markers
    const validMarkers = markers.filter(([lat, lon]) => {
      return (
        typeof lat === 'number' &&
        typeof lon === 'number' &&
        lat >= -90 &&
        lat <= 90 &&
        lon >= -180 &&
        lon <= 180
      );
    });

    if (validMarkers.length === 0) {
      console.warn('MapBoundsController: No valid markers to fit bounds');
      return;
    }

    // Create a LatLngBounds object from all valid markers
    const bounds = L.latLngBounds(validMarkers);

    // Fit the map to the bounds with padding
    map.fitBounds(bounds, {
      padding: padding,
      maxZoom: 15, // Prevent zooming in too close for single markers
      animate: true,
      duration: 0.5,
    });
  }, [markers, padding, map]);

  // This component doesn't render anything visible
  return null;
};
