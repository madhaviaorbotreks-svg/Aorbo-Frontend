// FIXED(kiro): OSM-INTEGRATION - Trek route map component
// Feature: osm-trek-integration
// Purpose: Display complete trek route with all stages on an interactive map

import React from 'react';
import { MapContainer } from './MapContainer';
import { MarkerWithPopup } from './MarkerWithPopup';
import { RoutePolyline } from './RoutePolyline';
import { MapBoundsController } from './MapBoundsController';
import { Loader2 } from 'lucide-react';

// Default map center (India) when no stages have coordinates
const DEFAULT_CENTER = [20.5937, 78.9629];
const DEFAULT_ZOOM = 5;

/**
 * TrekRouteMap Component
 * 
 * Displays the complete trek route with markers for each stage and a polyline connecting them.
 * Automatically fits the map bounds to show all stages.
 * 
 * @param trekStages - Array of trek stages with coordinates
 * @param loading - Loading state indicator
 * 
 * Features:
 * - Filters stages with valid coordinates
 * - Renders markers for each stage with popup showing details
 * - Draws polyline connecting stages in sequential order
 * - Auto-fits map bounds to show all stages
 * - Shows loading spinner while fetching data
 * - Displays appropriate messages for empty data
 * - Falls back to India-centered map if no coordinates
 * 
 * Requirements: 2.1, 2.2, 2.3, 2.5, 2.6, 2.7, 11.6
 */
export const TrekRouteMap = ({
  trekStages,
  loading = false,
}) => {
  // Filter stages with valid coordinates (check both stage and city coordinates)
  const stagesWithCoordinates = trekStages.filter(
    (stage) => {
      // Check if stage has direct coordinates
      const hasStageCoords = 
        stage.latitude !== null &&
        stage.longitude !== null &&
        typeof stage.latitude === 'number' &&
        typeof stage.longitude === 'number' &&
        stage.latitude >= -90 &&
        stage.latitude <= 90 &&
        stage.longitude >= -180 &&
        stage.longitude <= 180;
      
      // Check if associated city has coordinates
      const hasCityCoords = 
        stage.city &&
        stage.city.latitude !== null &&
        stage.city.longitude !== null &&
        typeof stage.city.latitude === 'number' &&
        typeof stage.city.longitude === 'number' &&
        stage.city.latitude >= -90 &&
        stage.city.latitude <= 90 &&
        stage.city.longitude >= -180 &&
        stage.city.longitude <= 180;
      
      return hasStageCoords || hasCityCoords;
    }
  );

  // Extract coordinates for polyline and bounds (prefer stage coords, fallback to city coords)
  const coordinates = stagesWithCoordinates.map((stage) => {
    if (stage.latitude !== null && stage.longitude !== null) {
      return [stage.latitude, stage.longitude];
    } else if (stage.city?.latitude !== null && stage.city?.longitude !== null) {
      return [stage.city.latitude, stage.city.longitude];
    }
    return null;
  }).filter(coord => coord !== null);

  // Determine map center
  const mapCenter =
    coordinates.length > 0 ? coordinates[0] : DEFAULT_CENTER;
  const mapZoom = coordinates.length > 0 ? 10 : DEFAULT_ZOOM;

  // Loading state
  if (loading) {
    return (
      <div className="relative w-full h-[500px] flex items-center justify-center bg-gray-100 rounded-lg">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-gray-600" />
          <p className="text-sm text-gray-600">Loading trek route...</p>
        </div>
      </div>
    );
  }

  // No location data available
  if (stagesWithCoordinates.length === 0) {
    return (
      <div className="relative w-full">
        <MapContainer center={DEFAULT_CENTER} zoom={DEFAULT_ZOOM}>
          {/* Empty map centered on India */}
        </MapContainer>
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[1000] bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-2 rounded shadow-lg">
          <p className="text-sm font-medium">
            No location data available for this trek
          </p>
        </div>
      </div>
    );
  }

  return (
    <MapContainer center={mapCenter} zoom={mapZoom}>
      {/* Render markers for each stage */}
      {stagesWithCoordinates.map((stage) => {
        // Get coordinates (prefer stage coords, fallback to city coords)
        const lat = stage.latitude !== null ? stage.latitude : stage.city?.latitude;
        const lon = stage.longitude !== null ? stage.longitude : stage.city?.longitude;
        
        return (
          <MarkerWithPopup
            key={stage.id}
            position={[lat, lon]}
            title={stage.stage_name}
            description={`${stage.destination} - ${stage.means_of_transport}`}
            icon="destination"
          />
        );
      })}

      {/* Draw polyline connecting stages if there are multiple stages */}
      {coordinates.length > 1 && (
        <RoutePolyline coordinates={coordinates} color="#3388ff" weight={3} />
      )}

      {/* Auto-fit map bounds to show all stages */}
      <MapBoundsController markers={coordinates} padding={[50, 50]} />
    </MapContainer>
  );
};
