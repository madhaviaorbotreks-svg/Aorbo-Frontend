// FIXED(kiro): OSM-INTEGRATION - Reusable map container component
// Feature: osm-trek-integration
// Purpose: Provides a reusable wrapper for Leaflet map initialization with consistent configuration
// Uses OpenStreetMap tile server for map rendering

import React, { useEffect, useState } from 'react';
import { MapContainer as LeafletMapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet with Webpack/Vite
import L from 'leaflet';

// Fix default icon paths for Leaflet markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

/**
 * MapContainer Component
 * 
 * Reusable wrapper for Leaflet map initialization with OpenStreetMap tiles.
 * Provides zoom controls, attribution, and responsive height based on viewport width.
 * 
 * @param center - Map center coordinates [latitude, longitude]
 * @param zoom - Initial zoom level (1-18)
 * @param height - Optional CSS height override
 * @param className - Additional CSS classes
 * @param children - Child components (markers, polylines, etc.)
 * 
 * Responsive behavior:
 * - Mobile (< 768px): 300px height
 * - Desktop (>= 768px): 500px height
 * 
 * Requirements: 2.1, 2.4, 10.1, 10.5, 11.1, 15.2, 15.3
 */
export const MapContainer = ({
  center,
  zoom,
  height,
  className = '',
  children,
}) => {
  const [mapHeight, setMapHeight] = useState('500px');
  const [tileError, setTileError] = useState(false);

  // Responsive height based on viewport width
  useEffect(() => {
    const updateHeight = () => {
      if (!height) {
        // Mobile: < 768px = 300px, Desktop: >= 768px = 500px
        const isMobile = window.innerWidth < 768;
        setMapHeight(isMobile ? '300px' : '500px');
      }
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, [height]);

  const finalHeight = height || mapHeight;

  return (
    <div className={`relative ${className}`} style={{ height: finalHeight }}>
      {tileError && (
        <div className="absolute top-0 left-0 right-0 z-[1000] bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p className="font-bold">Map tiles unavailable</p>
          <p className="text-sm">Please check your connection and try again.</p>
          <button
            onClick={() => {
              setTileError(false);
              window.location.reload();
            }}
            className="mt-2 bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-3 rounded text-sm"
          >
            Retry
          </button>
        </div>
      )}
      
      <LeafletMapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        className="z-0"
        // Accessibility: Enable keyboard navigation
        keyboard={true}
        // Touch gestures for mobile devices
        touchZoom={true}
        dragging={true}
      >
        {/* OpenStreetMap tile layer - https://tile.openstreetmap.org/{z}/{x}/{y}.png */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          // Handle tile loading errors
          eventHandlers={{
            tileerror: () => {
              console.error('Map tile loading failed');
              setTileError(true);
            },
          }}
        />
        {children}
      </LeafletMapContainer>
    </div>
  );
};
