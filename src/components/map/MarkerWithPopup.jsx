// FIXED(kiro): OSM-INTEGRATION - Reusable marker component with popup
// Feature: osm-trek-integration
// Purpose: Display a location marker with interactive popup on the map
// Supports different marker icons for different location types

import React from 'react';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// Custom marker icons for different location types
const createCustomIcon = (type) => {
  const colors = {
    default: '#3388ff',
    boarding: '#ff6b6b',
    destination: '#51cf66',
  };

  const color = colors[type];

  // Create a custom SVG icon
  const svgIcon = `
    <svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
      <path d="M12.5 0C5.6 0 0 5.6 0 12.5c0 8.4 12.5 28.5 12.5 28.5S25 20.9 25 12.5C25 5.6 19.4 0 12.5 0z" fill="${color}" stroke="#fff" stroke-width="2"/>
      <circle cx="12.5" cy="12.5" r="5" fill="#fff"/>
    </svg>
  `;

  return L.divIcon({
    html: svgIcon,
    className: 'custom-marker-icon',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  });
};

/**
 * MarkerWithPopup Component
 * 
 * Displays a location marker with an interactive popup on the map.
 * Validates coordinates before rendering and supports keyboard navigation.
 * 
 * @param position - Marker coordinates [latitude, longitude]
 * @param title - Popup title text
 * @param description - Optional popup description text
 * @param icon - Marker icon type (default, boarding, or destination)
 * 
 * Coordinate validation:
 * - Latitude must be between -90 and 90
 * - Longitude must be between -180 and 180
 * 
 * Accessibility:
 * - Includes ARIA labels for screen readers
 * - Supports keyboard navigation (Tab to focus, Enter to open popup)
 * 
 * Requirements: 2.5, 7.3, 10.2, 11.2, 15.5, 15.6, 15.7
 */
export const MarkerWithPopup = ({
  position,
  title,
  description,
  icon = 'default',
}) => {
  const [lat, lon] = position;

  // Validate coordinates before rendering
  // Latitude must be between -90 and 90, longitude between -180 and 180
  if (
    typeof lat !== 'number' ||
    typeof lon !== 'number' ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    console.error('Invalid coordinates for marker:', { lat, lon, title });
    return null; // Skip rendering invalid markers
  }

  const customIcon = createCustomIcon(icon);

  return (
    <Marker
      position={position}
      icon={customIcon}
      // Accessibility: ARIA label for screen readers
      aria-label={`Location marker: ${title}`}
      // Keyboard navigation: marker can be focused and activated
      keyboard={true}
      eventHandlers={{
        // Open popup when marker is focused via keyboard
        keypress: (e) => {
          if (e.originalEvent.key === 'Enter') {
            e.target.openPopup();
          }
        },
      }}
    >
      <Popup>
        <div className="p-2">
          <h3 className="font-bold text-base mb-1">{title}</h3>
          {description && (
            <p className="text-sm text-gray-600">{description}</p>
          )}
        </div>
      </Popup>
    </Marker>
  );
};
