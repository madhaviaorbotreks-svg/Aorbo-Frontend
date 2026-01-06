
import React, { useState, useMemo } from 'react';
// Added PremiumTier to imports
import { Vendor, Trek, PremiumTier } from '../../../Type/vendorManagementTypes';
import { Card, CardContent, CardHeader } from './ui/Card';
import { MapPinIcon, UsersIcon, TrendingUpIcon, ArrowRightIcon, XCircleIcon, StarIcon, GlobeIcon } from './icons';
import { Badge } from './ui/Badge';

interface SourceCityAnalyticsProps {
  vendors: Vendor[];
  onSelectVendor: (vendor: Vendor) => void;
}

interface RouteDetails {
  vendorIds: Set<string>;
  treks: Trek[];
  minPrice: number;
}

const RouteVendorModal: React.FC<{ 
    source: string; 
    destination: string; 
    details: RouteDetails; 
    allVendors: Vendor[];
    onClose: () => void;
    onSelectVendor: (vendor: Vendor) => void;
}> = ({ source, destination, details, allVendors, onClose, onSelectVendor }) => {
    const vendorsOnRoute = useMemo(() => allVendors.filter(v => details.vendorIds.has(v.id)), [allVendors, details.vendorIds]);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 rounded-t-xl gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 flex items-center flex-wrap">
                            {source} <span className="mx-2 text-slate-400">-</span> {destination}
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">Operating Vendors & Trek Details</p>
                    </div>
                    <div className="flex items-center">
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors ml-1">
                            <XCircleIcon className="h-6 w-6" />
                        </button>
                    </div>
                </div>
                <div className="p-6 overflow-y-auto bg-slate-50/50">
                    <div className="grid gap-6">
                        {vendorsOnRoute.length > 0 ? (
                            vendorsOnRoute.map(vendor => {
                                // Calculate price range for display if needed
                                const vendorTreks = details.treks.filter(t => vendor.trekManagement.some(vt => vt.tbrId === t.tbrId));
                                const prices = vendorTreks.map(t => t.price);
                                const minPrice = prices.length ? Math.min(...prices) : 0;

                                return (
                                    <div key={vendor.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 hover:border-indigo-300 transition-all duration-200">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h3 className="font-bold text-lg text-slate-800">{vendor.companyName}</h3>
                                                <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-500">
                                                    {/* Fixed check for premium status using premiumTier */}
                                                    <Badge className={vendor.premiumTier !== PremiumTier.None ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-slate-100 text-slate-600 border-slate-200'}>
                                                        {vendor.premiumTier !== PremiumTier.None ? 'Premium' : 'Standard'}
                                                    </Badge>
                                                    {vendor.yoe < 1 && (
                                                        <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                                                            New
                                                        </Badge>
                                                    )}
                                                    <span className="text-slate-300">|</span>
                                                    <span className="font-mono">ID: {vendor.id}</span>
                                                    <span className="text-slate-300">|</span>
                                                    <span className="flex items-center text-amber-600 font-medium">
                                                        <StarIcon className="h-3 w-3 mr-1 fill-current" /> {vendor.rating.average}
                                                    </span>
                                                    <span className="text-slate-300">|</span>
                                                    <span className="flex items-center text-slate-500">
                                                        <MapPinIcon className="h-3 w-3 mr-1" /> {vendor.location}
                                                    </span>
                                                    <span className="text-slate-300">|</span>
                                                    <span>Exp: {vendor.yoe} Years</span>
                                                    {minPrice > 0 && (
                                                        <>
                                                            <span className="text-slate-300">|</span>
                                                            <span className="font-semibold text-slate-700">Starts ₹{minPrice.toLocaleString()}</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => onSelectVendor(vendor)}
                                                className="text-sm text-indigo-600 hover:text-indigo-800 font-medium hover:underline whitespace-nowrap ml-4"
                                            >
                                                View Profile
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="text-center py-10 text-slate-500">
                                No vendors found matching the route criteria.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export const SourceCityAnalytics: React.FC<SourceCityAnalyticsProps> = ({ vendors, onSelectVendor }) => {
  // Pivoted Logic: Focus on Destination -> Source City
  const [selectedDestination, setSelectedDestination] = useState<string | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<{source: string, dest: string} | null>(null);

  // Data Structure: Destination -> Source Cities -> Route Details
  const destinationData = useMemo<Record<string, Record<string, RouteDetails>>>(() => {
    const data: Record<string, Record<string, RouteDetails>> = {};

    vendors.forEach(vendor => {
      vendor.trekManagement.forEach(trek => {
        const source = trek.sourceCity || 'Unknown'; // e.g. Delhi
        const dest = trek.destination; // e.g. Manali

        if (!data[dest]) data[dest] = {};
        if (!data[dest][source]) {
            data[dest][source] = {
                vendorIds: new Set(),
                treks: [],
                minPrice: 0
            };
        }

        data[dest][source].vendorIds.add(vendor.id);
        data[dest][source].treks.push(trek);
      });
    });

    // Calculate aggregates
    Object.keys(data).forEach(dest => {
        Object.keys(data[dest]).forEach(source => {
            const route = data[dest][source];
            const prices = route.treks.map(t => t.price);
            route.minPrice = prices.length > 0 ? Math.min(...prices) : 0;
        });
    });

    return data;
  }, [vendors]);

  const sortedDestinations = useMemo(() => {
      return Object.keys(destinationData).sort((a, b) => {
          // Sort by volume of treks first, then by number of source cities
          const treksA = (Object.values(destinationData[a]) as RouteDetails[]).reduce((sum, r) => sum + r.treks.length, 0);
          const treksB = (Object.values(destinationData[b]) as RouteDetails[]).reduce((sum, r) => sum + r.treks.length, 0);
          return treksB - treksA;
      });
  }, [destinationData]);

  // Set initial selected destination
  useMemo(() => {
      if (!selectedDestination && sortedDestinations.length > 0) {
          setSelectedDestination(sortedDestinations[0]);
      }
  }, [sortedDestinations]);

  const currentDestinationStats = useMemo(() => {
      if (!selectedDestination || !destinationData[selectedDestination]) return null;
      const routes = destinationData[selectedDestination];
      const totalSources = Object.keys(routes).length;
      const uniqueVendors = new Set<string>();
      let totalTreks = 0;
      
      (Object.values(routes) as RouteDetails[]).forEach((r) => {
          r.vendorIds.forEach(id => uniqueVendors.add(id));
          totalTreks += r.treks.length;
      });

      return { totalSources, totalVendors: uniqueVendors.size, totalTreks };
  }, [selectedDestination, destinationData]);


  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-8rem)] gap-6">
        {/* Sidebar: Destination List */}
        <div className="w-full md:w-1/4 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 bg-slate-50">
                <h3 className="font-bold text-slate-700">Top Destinations</h3>
                <p className="text-xs text-slate-500">{sortedDestinations.length} active hubs</p>
            </div>
            <div className="overflow-y-auto flex-1">
                {sortedDestinations.map(dest => {
                    const sourceCount = Object.keys(destinationData[dest]).length;
                    const totalTreks = (Object.values(destinationData[dest]) as RouteDetails[]).reduce((sum, r) => sum + r.treks.length, 0);
                    
                    return (
                        <button
                            key={dest}
                            onClick={() => setSelectedDestination(dest)}
                            className={`w-full text-left px-4 py-3 border-b border-slate-50 transition-colors flex justify-between items-center ${
                                selectedDestination === dest 
                                ? 'bg-indigo-50 border-l-4 border-l-indigo-600 text-indigo-900' 
                                : 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            <div>
                                <span className="font-medium text-sm block">{dest}</span>
                                <span className="text-[10px] text-slate-400">{totalTreks} Treks</span>
                            </div>
                            <Badge className={selectedDestination === dest ? 'bg-indigo-200 text-indigo-800' : 'bg-slate-100 text-slate-500'}>
                                {sourceCount} Sources
                            </Badge>
                        </button>
                    );
                })}
            </div>
        </div>

        {/* Main Content: Route Grid */}
        <div className="flex-1 flex flex-col space-y-6 overflow-y-auto pr-2">
            {selectedDestination && currentDestinationStats && (
                <>
                    {/* Header Stats for Selected Destination */}
                    <div className="grid grid-cols-3 gap-4">
                        <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-none">
                            <CardContent className="p-4">
                                <p className="text-indigo-100 text-xs font-medium uppercase tracking-wider">Connected Sources</p>
                                <div className="flex items-center mt-1">
                                    <GlobeIcon className="h-5 w-5 mr-2 opacity-80" />
                                    <span className="text-2xl font-bold">{currentDestinationStats.totalSources}</span>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Operating Vendors</p>
                                <div className="flex items-center mt-1 text-slate-800">
                                    <UsersIcon className="h-5 w-5 mr-2 text-indigo-500" />
                                    <span className="text-2xl font-bold">{currentDestinationStats.totalVendors}</span>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Total Treks Managed</p>
                                <div className="flex items-center mt-1 text-slate-800">
                                    <TrendingUpIcon className="h-5 w-5 mr-2 text-emerald-500" />
                                    <span className="text-2xl font-bold">{currentDestinationStats.totalTreks}</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Route Grid (Sources feeding into Destination) */}
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                            Incoming Routes to <span className="text-indigo-600 ml-1">{selectedDestination}</span>
                        </h3>
                        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                            {Object.entries(destinationData[selectedDestination]).map(([source, details]: [string, RouteDetails]) => (
                                <Card key={source} className="hover:shadow-md transition-shadow border-slate-200">
                                    <CardHeader className="pb-2 pt-4 px-4 border-b-0">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="text-xs text-slate-400 uppercase font-semibold flex items-center"><ArrowRightIcon className="h-3 w-3 mr-1"/> From Source</p>
                                                <h4 className="text-lg font-bold text-slate-800">{source}</h4>
                                            </div>
                                            <div className="bg-indigo-50 p-2 rounded-full text-indigo-600">
                                                <MapPinIcon className="h-4 w-4" />
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="px-4 pb-4 pt-0">
                                        <div className="mt-3 space-y-2">
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-500">Vendors</span>
                                                <span className="font-medium text-slate-800">{details.vendorIds.size}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-500">Starts from</span>
                                                <span className="font-medium text-slate-800">₹{details.minPrice.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-500">Volume</span>
                                                <span className="font-medium text-slate-800">{details.treks.length} Treks</span>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => setSelectedRoute({ source: source, dest: selectedDestination })}
                                            className="w-full mt-4 bg-slate-50 hover:bg-indigo-50 text-indigo-600 text-sm font-medium py-2 rounded-lg border border-slate-200 hover:border-indigo-200 transition-all"
                                        >
                                            View Details
                                        </button>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>

        {selectedRoute && selectedDestination && (
            <RouteVendorModal 
                source={selectedRoute.source}
                destination={selectedRoute.dest}
                details={destinationData[selectedRoute.dest][selectedRoute.source]}
                allVendors={vendors}
                onClose={() => setSelectedRoute(null)}
                onSelectVendor={onSelectVendor}
            />
        )}
    </div>
  );
};
