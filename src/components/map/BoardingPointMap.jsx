// FIXED(kiro): OSM-INTEGRATION - Boarding point map component
// Feature: osm-trek-integration
// Purpose: Display boarding points for selected source city on an interactive map

import React from 'react';
import { MapContainer } from './MapContainer';
import { MarkerWithPopup } from './MarkerWithPopup';
import { MapBoundsController } from './MapBoundsController';
import { Loader2 } from 'lucide-react';

// Default map center (India) when no boarding points
const DEFAULT_CENTER = [20.5937, 78.9629];
const DEFAULT_ZOOM = 5;

/**
 * BoardingPointMap Component
 * 
 * Displays boarding points for the selected source city on an interactive map.
 * Filters boarding points by sourceCityId and shows appropriate messages.
 * 
 * @param boardingPoints - Array of boarding points
 * @param sourceCityId - Selected source city ID (null if no city selected)
 * @param loading - Loading state indicator
 * 
 * Features:
 * - Filters boarding points by sourceCityId (client-side validation)
 * - Renders markers with distinct boarding point icon
 * - Auto-fits map bounds to show all boarding points
 * - Shows loading spinner while fetching data
 * - Displays "select a source city" message if no city selected
 * - Displays "no boarding points" message if filtered list is empty
 * - Supports touch gestures for mobile devices
 * 
 * Requirements: 6.3, 6.4, 6.6, 6.7, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 15.4
 */
export const BoardingPointMap = ({
  boardingPoints,
  sourceCityId,
  loading = false,
}) => {
  // Filter boarding points by sourceCityId (client-side validation)
  const filteredBoardingPoints = sourceCityId
    ? boardingPoints.filter((bp) => bp.cityId === sourceCityId)
    : [];

  // Filter boarding points with valid coordinates
  const boardingPointsWithCoordinates = filteredBoardingPoints.filter(
    (bp) =>
      bp.latitude !== null &&
      bp.longitude !== null &&
      typeof bp.latitude === 'number' &&
      typeof bp.longitude === 'number' &&
      bp.latitude >= -90 &&
      bp.latitude <= 90 &&
      bp.longitude >= -180 &&
      bp.longitude <= 180
  );

  // Extract coordinates for bounds
  const coordinates = boardingPointsWithCoordinates.map(
    (bp) => [bp.latitude, bp.longitude]
  );

  // Determine map center
  const mapCenter =
    coordinates.length > 0 ? coordinates[0] : DEFAULT_CENTER;
  const mapZoom = coordinates.length > 0 ? 12 : DEFAULT_ZOOM;

  // Loading state
  if (loading) {
    return (
      <div className="relative w-full h-[500px] flex items-center justify-center bg-gray-100 rounded-lg">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-gray-600" />
          <p className="text-sm text-gray-600">Loading boarding points...</p>
        </div>
      </div>
    );
  }

  // No source city selected
  if (!sourceCityId) {
    return (
      <div className="relative w-full">
        <MapContainer center={DEFAULT_CENTER} zoom={DEFAULT_ZOOM}>
          {/* Empty map centered on India */}
        </MapContainer>
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[1000] bg-blue-100 border border-blue-400 text-blue-800 px-4 py-2 rounded shadow-lg">
          <p className="text-sm font-medium">
            Please select a source city first
          </p>
        </div>
      </div>
    );
  }

  // No boarding points available for selected city
  if (boardingPointsWithCoordinates.length === 0) {
    return (
      <div className="relative w-full">
        <MapContainer center={DEFAULT_CENTER} zoom={DEFAULT_ZOOM}>
          {/* Empty map centered on India */}
        </MapContainer>
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[1000] bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-2 rounded shadow-lg">
          <p className="text-sm font-medium">
            No boarding points available in this city
          </p>
        </div>
      </div>
    );
  }

  return (
    <MapContainer center={mapCenter} zoom={mapZoom}>
      {/* Render markers for each boarding point with distinct icon */}
      {boardingPointsWithCoordinates.map((bp) => (
        <MarkerWithPopup
          key={bp.id}
          position={[bp.latitude, bp.longitude]}
          title={bp.name}
          description={bp.address || 'Boarding point location'}
          icon="boarding"
        />
      ))}

      {/* Auto-fit map bounds to show all boarding points */}
      <MapBoundsController markers={coordinates} padding={[50, 50]} />
    </MapContainer>
  );
};
