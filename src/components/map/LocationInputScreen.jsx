/**
 * LocationInputScreen Component (Step 1)
 * 
 * Mobile-first location input screen with boarding and drop-off point fields
 * Design: Clean form with orange/blue pin icons
 */

import React from 'react';
import { MapPin, Navigation, ChevronRight } from 'lucide-react';

export const LocationInputScreen = ({
  boardingPoint,
  dropoffPoint,
  onBoardingClick,
  onDropoffClick,
}) => {
  return (
    <div className="w-full min-h-screen bg-gray-50 p-4">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Select Locations
        </h1>
        <p className="text-sm text-gray-600">
          Choose your boarding and drop-off points
        </p>
      </div>

      {/* Location Input Fields */}
      <div className="space-y-4 mb-8">
        {/* Boarding Point Input */}
        <div
          onClick={onBoardingClick}
          className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-3">
            {/* Orange Pin Icon */}
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-orange-600" />
            </div>
            
            {/* Input Content */}
            <div className="flex-1 min-w-0">
              <label className="text-xs font-medium text-gray-500 block mb-1">
                Boarding Point
              </label>
              {boardingPoint ? (
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {boardingPoint.name}
                </p>
              ) : (
                <p className="text-sm text-gray-400">
                  Tap to select boarding point
                </p>
              )}
            </div>

            {/* Chevron */}
            <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
          </div>
        </div>

        {/* Drop-off Point Input */}
        <div
          onClick={onDropoffClick}
          className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-3">
            {/* Blue Pin Icon */}
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <Navigation className="w-5 h-5 text-blue-600" />
            </div>
            
            {/* Input Content */}
            <div className="flex-1 min-w-0">
              <label className="text-xs font-medium text-gray-500 block mb-1">
                Drop-off Point
              </label>
              {dropoffPoint ? (
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {dropoffPoint.name}
                </p>
              ) : (
                <p className="text-sm text-gray-400">
                  Tap to select drop-off point
                </p>
              )}
            </div>

            {/* Chevron */}
            <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
          </div>
        </div>
      </div>

      {/* User Details Section (Placeholder) */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          User Details
        </h2>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">
              Full Name
            </label>
            <input
              type="text"
              placeholder="Enter your name"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              placeholder="Enter your phone"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
