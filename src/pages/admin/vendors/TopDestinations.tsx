
import React from 'react';
import type { Destination } from '../../../Type/performanceTypes';

interface TopDestinationsProps {
    destinations: Destination[];
}

export const TopDestinations: React.FC<TopDestinationsProps> = ({ destinations }) => {
    return (
        <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Top Destinations by Bookings</h2>
            {destinations.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {destinations.map(dest => (
                        <div key={dest.name} className="relative rounded-lg overflow-hidden group h-40 shadow-md">
                            <img src={dest.image} alt={dest.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"/>
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                            <div className="absolute bottom-0 left-0 p-3 text-white">
                                <h3 className="font-bold">{dest.name}</h3>
                                <p className="text-sm">{dest.bookings.toLocaleString()} bookings</p>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-10 text-slate-500 bg-slate-50 rounded-md">
                    <p>No destination data for the selected period.</p>
                </div>
            )}
        </div>
    );
};