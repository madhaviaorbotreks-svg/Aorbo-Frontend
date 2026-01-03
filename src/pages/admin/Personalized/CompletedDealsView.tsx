import React, { useState, useMemo } from 'react';
import { CompletedDeal, TrekStatus } from '../../../Type/personalizeTrekTypes';

interface CompletedDealsViewProps {
  deals: CompletedDeal[];
  simulatedToday: Date;
}

// Helper function to parse the custom date string format from the deal object
const parseDealDate = (dateStr: string): Date | null => {
    // Example format: "27 Nov 2025, 08:00"
    const parts = dateStr.replace(',', '').split(' ');
    if (parts.length < 4) return null; // Should have day, month, year, time

    const day = parts[0];
    const month = parts[1];
    const year = parts[2];
    const time = parts[3];

    // Reconstruct into a format Date.parse understands
    const parsableDateStr = `${day} ${month} ${year} ${time}`;
    const date = new Date(parsableDateStr);

    return isNaN(date.getTime()) ? null : date;
};


// Utility function to determine trek status dynamically
const getTrekStatus = (deal: CompletedDeal, currentDate: Date): TrekStatus => {
    const departureDateTime = parseDealDate(deal.departureDate);
    const arrivalDateTime = parseDealDate(deal.arrivalDate);

    if (!departureDateTime || !arrivalDateTime) return 'Upcoming'; // Default status if dates are invalid

    if (currentDate > arrivalDateTime) {
      return 'Completed';
    }
    if (currentDate >= departureDateTime && currentDate <= arrivalDateTime) {
      return 'Ongoing';
    }
    return 'Upcoming';
};


const CopyIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline-block ml-1 text-gray-400 group-hover:text-blue-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const LocationPinIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline-block mr-1 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
    </svg>
);

const FilterButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            isActive ? 'bg-blue-600 text-white shadow' : 'bg-white text-gray-700 hover:bg-gray-100'
        }`}
    >
        {label}
    </button>
);

const StatusBadge: React.FC<{ status: TrekStatus }> = ({ status }) => {
    const statusStyles = {
        Upcoming: 'bg-yellow-100 text-yellow-800',
        Ongoing: 'bg-cyan-100 text-cyan-800',
        Completed: 'bg-green-100 text-green-800',
    };
    return (
        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[status]}`}>
            {status}
        </span>
    );
};

const CompletedDealsAnalytics: React.FC<{deals: CompletedDeal[]}> = ({ deals }) => {
    const totalRevenue = useMemo(() => deals.reduce((sum, deal) => sum + deal.invoiceAmount, 0), [deals]);
    const dealsCompleted = deals.length;
    const totalPassengers = useMemo(() => deals.reduce((sum, deal) => sum + deal.passengers, 0), [deals]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
             <AnalyticsCard title="Total Revenue" value={new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(totalRevenue)} icon={<CurrencyRupeeIcon />} />
             <AnalyticsCard title="Deals Completed" value={dealsCompleted} icon={<CheckCircleIcon />} />
             <AnalyticsCard title="Total Passengers" value={totalPassengers} icon={<UsersIcon />} />
        </div>
    );
};

const AnalyticsCard: React.FC<{ title: string; value: string | number; icon: React.ReactElement }> = ({ title, value, icon }) => (
  <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center space-x-4">
    <div className="bg-blue-100 text-blue-600 rounded-full p-3">
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  </div>
);


const CompletedDealsView: React.FC<CompletedDealsViewProps> = ({ deals, simulatedToday }) => {
    const [activeStatusFilter, setActiveStatusFilter] = useState<TrekStatus | 'All'>('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [hoveredDealId, setHoveredDealId] = useState<number | null>(null);

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text).catch(err => console.error('Failed to copy text: ', err));
    };

    const filteredDeals = useMemo(() => {
        return deals.filter(deal => {
            const status = getTrekStatus(deal, simulatedToday);
            const matchesStatus = activeStatusFilter === 'All' || status === activeStatusFilter;
            const matchesSearch = searchTerm === '' ||
                deal.trekId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                deal.submitterDetails.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                deal.submitterDetails.id.toLowerCase().includes(searchTerm.toLowerCase());
            
            return matchesStatus && matchesSearch;
        });
    }, [deals, activeStatusFilter, searchTerm, simulatedToday]);

    const headers = [
        'SUBMITTED AT', 'TREK ID', 'SUBMITTER DETAILS', 'DEAL FOR', 'FROM', 'TO', 
        'DEPARTURE DATE', 'ARRIVAL DATE', 'DURATION', 'PASSENGERS', 'INVOICE AMOUNT',
        'DEAL CLOSED', 'TREK STATUS', 'INVOICE'
    ];

    return (
        <div>
            {/* Analytics */}
            <CompletedDealsAnalytics deals={filteredDeals} />
            
            {/* Filter Controls */}
            <div className="bg-white p-4 mb-6 flex flex-wrap items-center gap-4 border border-gray-200 rounded-lg shadow-sm">
                <div className="flex items-center space-x-2">
                    <FilterButton label="All" isActive={activeStatusFilter === 'All'} onClick={() => setActiveStatusFilter('All')} />
                    <FilterButton label="Upcoming" isActive={activeStatusFilter === 'Upcoming'} onClick={() => setActiveStatusFilter('Upcoming')} />
                    <FilterButton label="Ongoing" isActive={activeStatusFilter === 'Ongoing'} onClick={() => setActiveStatusFilter('Ongoing')} />
                    <FilterButton label="Completed" isActive={activeStatusFilter === 'Completed'} onClick={() => setActiveStatusFilter('Completed')} />
                </div>
                <div className="flex-grow min-w-[250px]">
                     <input
                      type="text"
                      placeholder="Search Trek ID, vendor, user name"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </div>

            {/* Deals Table */}
            <div className="bg-white border border-gray-200">
                <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                {headers.map(header => (
                                    <th key={header} scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200 border-r last:border-r-0">
                                        {header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {filteredDeals.map(deal => (
                                <tr key={deal.id} className="border-b border-gray-200 last:border-b-0">
                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700 border-r">{deal.submittedAt}</td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-blue-600 border-r">{deal.trekId}</td>
                                    <td className="px-4 py-4 whitespace-nowrap border-r">
                                        <div className="font-bold text-gray-800">{deal.submitterDetails.name}, {deal.submitterDetails.age}, {deal.submitterDetails.gender}</div>
                                        <div className="text-sm text-blue-600 font-medium">{deal.submitterDetails.id}</div>
                                        <div className="text-sm flex items-center group cursor-pointer mt-1" onClick={() => copyToClipboard(deal.submitterDetails.phone)}>
                                            {deal.submitterDetails.phone} <CopyIcon />
                                        </div>
                                        <div className="text-sm flex items-center group cursor-pointer" onClick={() => copyToClipboard(deal.submitterDetails.email)}>
                                            {deal.submitterDetails.email} <CopyIcon />
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-800 border-r">
                                        {(() => {
                                            const { type, name, details } = deal.dealFor;
                                            switch (type) {
                                                case 'self':
                                                    return <span className="font-medium">{name}</span>;
                                                case 'other_individual':
                                                    return (
                                                        <div>
                                                            <div className="font-bold text-gray-800">{name}, {details?.age}, {details?.gender}</div>
                                                            <div className="text-sm flex items-center group cursor-pointer mt-1" onClick={() => copyToClipboard(details?.phone || '')}>
                                                                {details?.phone} <CopyIcon />
                                                            </div>
                                                            <div className="text-sm flex items-center group cursor-pointer" onClick={() => copyToClipboard(details?.email || '')}>
                                                                {details?.email} <CopyIcon />
                                                            </div>
                                                        </div>
                                                    );
                                                case 'entity':
                                                    return (
                                                        <div>
                                                            <div className="font-bold text-gray-800">{name}</div>
                                                            <div className="text-sm text-gray-500">{details?.address}</div>
                                                        </div>
                                                    );
                                                default:
                                                    return null;
                                            }
                                        })()}
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap border-r">
                                        <div className="font-bold text-gray-800">{deal.from}</div>
                                        <div className="text-sm text-gray-500 flex items-center mt-1">
                                            <LocationPinIcon /> Pickup: {deal.pickupLocation}
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap font-bold text-gray-800 text-sm border-r">{deal.to}</td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-800 border-r">{deal.departureDate}</td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-800 border-r">{deal.arrivalDate}</td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-800 border-r">{deal.duration}</td>
                                    <td 
                                       className="px-4 py-4 whitespace-nowrap text-sm text-gray-800 border-r relative text-center"
                                       onMouseEnter={() => { if (deal.dealFor.type !== 'entity' && deal.passengers > 0) setHoveredDealId(deal.id) }}
                                       onMouseLeave={() => setHoveredDealId(null)}
                                    >
                                        <span className="cursor-default">{deal.passengers}</span>
                                        {hoveredDealId === deal.id && (
                                            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-72 bg-gray-800 text-white text-sm rounded-lg shadow-lg z-50 p-3 text-left">
                                                <div className="absolute left-1/2 -translate-x-1/2 top-[-8px] w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-b-8 border-b-gray-800"></div>
                                                <h4 className="font-bold text-base mb-2 border-b border-gray-600 pb-2">Traveler Details</h4>
                                                <ul className="max-h-48 overflow-y-auto pr-2">
                                                    <li className="py-1.5 border-b border-gray-700">
                                                        <div className="flex justify-between items-center">
                                                            <span className="font-semibold text-blue-300 truncate">1. {deal.dealFor.type === 'self' ? deal.submitterDetails.name : deal.dealFor.name}</span>
                                                            <span className="text-xs text-gray-400 font-medium ml-2 flex-shrink-0">Primary</span>
                                                        </div>
                                                        <div className="text-xs text-gray-300 pl-4">
                                                            Age: {deal.dealFor.type === 'self' ? deal.submitterDetails.age : deal.dealFor.details?.age}, Gender: {deal.dealFor.type === 'self' ? deal.submitterDetails.gender : deal.dealFor.details?.gender}
                                                        </div>
                                                    </li>
                                                    {deal.subTravelers?.map((traveler, index) => (
                                                        <li key={index} className="py-1.5 border-b border-gray-700 last:border-b-0">
                                                            <div className="flex justify-between items-center">
                                                                <span className="font-semibold truncate">{index + 2}. {traveler.name}</span>
                                                            </div>
                                                            <div className="text-xs text-gray-300 pl-4">
                                                                Age: {traveler.age}, Gender: {traveler.gender}
                                                            </div>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm font-bold text-green-600 border-r">
                                        {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(deal.invoiceAmount)}
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700 border-r">{deal.dealClosed}</td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm border-r">
                                        <StatusBadge status={getTrekStatus(deal, simulatedToday)} />
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap text-center text-sm font-medium">
                                        <button className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all">
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                             {filteredDeals.length === 0 && (
                              <tr>
                                <td colSpan={headers.length} className="text-center py-10 text-gray-500">
                                  No completed deals match your criteria.
                                </td>
                              </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

// SVG Icons for Analytics
const CurrencyRupeeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 8h6m-5 4h4m5 6H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v1m-3 9l-4-4m0 0l-4 4m4-4v12" />
    </svg>
);
const CheckCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);
const UsersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197" />
  </svg>
);

export default CompletedDealsView;