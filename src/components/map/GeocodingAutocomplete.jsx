// FIXED(kiro): OSM-INTEGRATION - Geocoding autocomplete component
// Feature: osm-trek-integration
// Purpose: Search and select locations with Nominatim autocomplete

import React, { useState, useEffect, useRef } from 'react';
import { debouncedSearch, cancelDebouncedSearch } from '../../services/geocodingService';
import { Loader2 } from 'lucide-react';

/**
 * GeocodingAutocomplete Component
 * 
 * Provides a search input with autocomplete suggestions from Nominatim API.
 * Debounces user input by 500ms to minimize API calls.
 * 
 * @param placeholder - Input placeholder text
 * @param onSelect - Callback when user selects a location
 * @param featureType - Filter results by type ('city' or 'all')
 * @param value - Controlled input value (optional)
 * @param onChange - Controlled input change handler (optional)
 * 
 * Features:
 * - Debounced search (500ms delay)
 * - Loading indicator during search
 * - Dropdown with suggestions
 * - Keyboard navigation (Arrow keys, Enter, Escape)
 * - Click outside to close dropdown
 * - Error handling with user-friendly messages
 * 
 * Requirements: 3.1, 3.2, 3.3, 3.7, 3.8, 5.1, 5.2, 5.3, 5.6, 5.7
 */
export const GeocodingAutocomplete = ({
  placeholder,
  onSelect,
  featureType = 'all',
  value: controlledValue,
  onChange: controlledOnChange,
}) => {
  const [inputValue, setInputValue] = useState(controlledValue || '');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  // Handle controlled vs uncontrolled input
  const displayValue = controlledValue !== undefined ? controlledValue : inputValue;

  // Cleanup debounced search on unmount
  useEffect(() => {
    return () => {
      cancelDebouncedSearch();
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        inputRef.current &&
        !inputRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleInputChange = (e) => {
    const value = e.target.value;
    
    // Update input value
    if (controlledOnChange) {
      controlledOnChange(value);
    } else {
      setInputValue(value);
    }

    setError(null);
    setSelectedIndex(-1);

    // If input is empty, clear suggestions
    if (!value.trim()) {
      setSuggestions([]);
      setShowDropdown(false);
      setLoading(false);
      return;
    }

    // Show loading indicator
    setLoading(true);
    setShowDropdown(true);

    // Debounced search with 500ms delay
    debouncedSearch(
      value,
      (results) => {
        setLoading(false);
        
        // Limit results to 10 suggestions (Requirement 5.6)
        const limitedResults = results.slice(0, 10);
        setSuggestions(limitedResults);

        // Handle empty results
        if (limitedResults.length === 0) {
          const message = featureType === 'city' 
            ? 'No cities found' 
            : 'No locations found';
          setError(message);
        }
      },
      500
    );
  };

  const handleSelectSuggestion = (location) => {
    onSelect(location);
    
    // Update input with selected location name
    if (controlledOnChange) {
      controlledOnChange(location.display_name);
    } else {
      setInputValue(location.display_name);
    }
    
    setSuggestions([]);
    setShowDropdown(false);
    setError(null);
  };

  const handleKeyDown = (e) => {
    if (!showDropdown || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSelectSuggestion(suggestions[selectedIndex]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setShowDropdown(false);
        setSelectedIndex(-1);
        break;
    }
  };

  return (
    <div className="relative w-full">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={displayValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0 || error) {
              setShowDropdown(true);
            }
          }}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-ring focus-visible:border-2"
          aria-label={placeholder}
          aria-autocomplete="list"
          aria-controls="geocoding-suggestions"
          aria-expanded={showDropdown}
        />
        {loading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          </div>
        )}
      </div>

      {showDropdown && (suggestions.length > 0 || error) && (
        <div
          ref={dropdownRef}
          id="geocoding-suggestions"
          className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto"
          role="listbox"
        >
          {error && suggestions.length === 0 ? (
            <div className="px-4 py-3 text-sm text-gray-500">
              {error}
            </div>
          ) : (
            suggestions.map((location, index) => (
              <div
                key={index}
                className={`px-4 py-2 cursor-pointer hover:bg-gray-100 ${
                  index === selectedIndex ? 'bg-gray-100' : ''
                }`}
                onClick={() => handleSelectSuggestion(location)}
                role="option"
                aria-selected={index === selectedIndex}
              >
                <div className="text-sm font-medium text-gray-900">
                  {location.display_name}
                </div>
                <div className="text-xs text-gray-500">
                  {location.lat.toFixed(4)}, {location.lon.toFixed(4)}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
