// FIXED(kiro): OSM-INTEGRATION - Route polyline component
// Feature: osm-trek-integration
// Purpose: Renders a polyline on the map representing the trek route

import React from 'react';
import { Polyline, Popup } from 'react-leaflet';

/**
 * RoutePolyline Component
 * 
 * Renders a sequential path between coordinates on the Leaflet map.
 * 
 * @param coordinates - Array of [lat, lng] pairs
 * @param color - Stroke color of the polyline
 * @param weight - Stroke width of the polyline
 * @param opacity - Stroke opacity (0-1)
 * @param dashArray - Pattern for dashed lines
 */
export const RoutePolyline = ({
  coordinates,
  color = '#3388ff',
  weight = 3,
  opacity = 0.7,
  dashArray = null,
}) => {
  if (!coordinates || coordinates.length < 2) {
    return null;
  }

  return (
    <Polyline
      positions={coordinates}
      pathOptions={{
        color,
        weight,
        opacity,
        dashArray,
        lineJoin: 'round',
        lineCap: 'round',
      }}
    >
      <Popup>
        <div className="text-sm font-medium">Trek Route</div>
        <p className="text-xs text-gray-500">Connecting all trek stages</p>
      </Popup>
    </Polyline>
  );
};
