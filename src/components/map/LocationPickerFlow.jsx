/**
 * LocationPickerFlow Component
 * 
 * Mobile-first 3-step location picker for trekking website
 * Step 1: Location Input (Boarding + Drop-off)
 * Step 2: Map Selection (Interactive map with bottom sheet)
 * Step 3: Address Details Form
 * 
 * Design: Orange gradient primary, blue secondary, mobile-first responsive
 * Technology: React + Leaflet + OpenStreetMap + Nominatim
 */

import React, { useState } from 'react';
import { MapPin, Navigation } from 'lucide-react';
import { LocationInputScreen } from './LocationInputScreen';
import { MapSelectionScreen } from './MapSelectionScreen';
import { AddressDetailsScreen } from './AddressDetailsScreen';

/**
 * Main LocationPickerFlow Component
 * Manages 3-step flow state and navigation
 */
export const LocationPickerFlow = ({ onComplete, initialData = {} }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [locationData, setLocationData] = useState({
    boardingPoint: initialData.boardingPoint || null,
    dropoffPoint: initialData.dropoffPoint || null,
    addressDetails: initialData.addressDetails || null,
  });
  const [activeField, setActiveField] = useState(null); // 'boarding' or 'dropoff'

  // Handle location input screen - user clicks on input field
  const handleLocationInputClick = (fieldType) => {
    setActiveField(fieldType);
    setCurrentStep(2); // Move to map selection
  };

  // Handle map selection - user confirms location from map
  const handleMapSelection = (location) => {
    if (activeField === 'boarding') {
      setLocationData(prev => ({ ...prev, boardingPoint: location }));
    } else if (activeField === 'dropoff') {
      setLocationData(prev => ({ ...prev, dropoffPoint: location }));
    }
    setCurrentStep(3); // Move to address details
  };

  // Handle address details submission
  const handleAddressSubmit = (addressDetails) => {
    const finalData = {
      ...locationData,
      addressDetails,
    };
    setLocationData(finalData);
    
    // Call parent callback with complete data
    if (onComplete) {
      onComplete(finalData);
    }
    
    // Reset to step 1
    setCurrentStep(1);
    setActiveField(null);
  };

  // Handle back navigation
  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="w-full h-full">
      {/* Step 1: Location Input */}
      {currentStep === 1 && (
        <LocationInputScreen
          boardingPoint={locationData.boardingPoint}
          dropoffPoint={locationData.dropoffPoint}
          onBoardingClick={() => handleLocationInputClick('boarding')}
          onDropoffClick={() => handleLocationInputClick('dropoff')}
        />
      )}

      {/* Step 2: Map Selection */}
      {currentStep === 2 && (
        <MapSelectionScreen
          fieldType={activeField}
          onConfirm={handleMapSelection}
          onBack={handleBack}
        />
      )}

      {/* Step 3: Address Details */}
      {currentStep === 3 && (
        <AddressDetailsScreen
          fieldType={activeField}
          location={activeField === 'boarding' ? locationData.boardingPoint : locationData.dropoffPoint}
          onSubmit={handleAddressSubmit}
          onBack={handleBack}
        />
      )}
    </div>
  );
};
