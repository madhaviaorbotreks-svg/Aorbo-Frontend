
import React, { useState, useEffect } from 'react';
import type { FilterOptions } from '../../../Type/performanceTypes';
import { XMarkIcon } from './icons/Icons';

interface FilterSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    filters: FilterOptions;
    onApply: (newFilters: FilterOptions) => void;
    availableDestinations: string[];
}

const FilterSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="py-4 border-b border-slate-50 last:border-none">
        <h4 className="text-[10px] font-black text-indigo-900 uppercase tracking-widest mb-4">{title}</h4>
        <div className="space-y-3">{children}</div>
    </div>
);

const vendorTypes = ['All', 'Platinum', 'Gold', 'Normal'];
const statuses = ['All', 'Active', 'On Hold', 'Suspended', 'Banned'];

export const FilterSidebar: React.FC<FilterSidebarProps> = ({ 
    isOpen, 
    onClose, 
    filters, 
    onApply, 
    availableDestinations 
}) => {
    // Local state for staging filters before applying
    const [localFilters, setLocalFilters] = useState<FilterOptions>(filters);

    // Sync local state when prop filters change or sidebar is opened
    useEffect(() => {
        if (isOpen) {
            setLocalFilters(filters);
        }
    }, [isOpen, filters]);

    const handleFilterChange = (key: keyof FilterOptions, value: string | number) => {
        setLocalFilters(prev => ({ ...prev, [key]: value }));
    };

    const handleApplyClick = () => {
        onApply(localFilters);
        onClose();
    };

    return (
        <>
            <div 
                className={`fixed inset-0 bg-indigo-900/40 backdrop-blur-sm z-[60] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            ></div>
            <aside className={`fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-[70] transform transition-transform duration-300 ease-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="flex items-center justify-between p-6 bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
                    <h3 className="font-bold text-xl">Filters</h3>
                    <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition-colors">
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                </div>

                <div className="p-6 space-y-4 overflow-y-auto h-[calc(100vh-140px)] custom-scrollbar">
                    <FilterSection title="DESTINATION">
                        <select
                            value={localFilters.destination}
                            onChange={(e) => handleFilterChange('destination', e.target.value)}
                            className="w-full px-4 py-3 border border-indigo-100 rounded-xl text-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 bg-slate-50 text-slate-700 outline-none transition-all font-medium appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2024%2024%22%20stroke%3D%22%236366f1%22%3E%3Cpath%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%222%22%20d%3D%22M19%209l-7%207-7-7%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.25rem_1.25rem] bg-[right_1rem_center] bg-no-repeat"
                        >
                            <option value="All">All Destinations</option>
                            {availableDestinations.map(d => (
                                <option key={d} value={d}>{d}</option>
                            ))}
                        </select>
                    </FilterSection>

                    <FilterSection title="VENDOR TYPE">
                        <div className="grid grid-cols-1 gap-1">
                            {vendorTypes.map(type => (
                                <label key={type} className="flex items-center p-3 rounded-xl hover:bg-indigo-50/50 transition-colors cursor-pointer group">
                                    <input 
                                        type="radio" 
                                        name="localVendorType" 
                                        value={type} 
                                        checked={localFilters.vendorType === type} 
                                        onChange={() => handleFilterChange('vendorType', type)} 
                                        className="form-radio h-5 w-5 border-slate-300 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-0 transition-all"
                                    />
                                    <span className={`ml-3 text-sm font-semibold transition-colors ${localFilters.vendorType === type ? 'text-indigo-900' : 'text-slate-600 group-hover:text-indigo-600'}`}>
                                        {type}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </FilterSection>

                    <FilterSection title="STATUS">
                        <div className="grid grid-cols-1 gap-1">
                            {statuses.map(status => (
                                <label key={status} className="flex items-center p-3 rounded-xl hover:bg-indigo-50/50 transition-colors cursor-pointer group">
                                    <input 
                                        type="radio" 
                                        name="localStatus" 
                                        value={status} 
                                        checked={localFilters.status === status} 
                                        onChange={() => handleFilterChange('status', status)} 
                                        className="form-radio h-5 w-5 border-slate-300 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-0 transition-all"
                                    />
                                    <span className={`ml-3 text-sm font-semibold transition-colors ${localFilters.status === status ? 'text-indigo-900' : 'text-slate-600 group-hover:text-indigo-600'}`}>
                                        {status}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </FilterSection>

                    <div className="opacity-0 h-0 pointer-events-none overflow-hidden">
                        <FilterSection title="MIN CREDIBILITY">
                             <input
                                type="range"
                                min="0"
                                max="5"
                                step="0.1"
                                value={localFilters.minCredibility}
                                onChange={(e) => handleFilterChange('minCredibility', parseFloat(e.target.value))}
                                className="w-full h-2 bg-indigo-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                            />
                        </FilterSection>
                    </div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-slate-100 bg-white">
                    <button 
                        onClick={handleApplyClick} 
                        className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black uppercase tracking-widest py-4 rounded-2xl shadow-xl shadow-indigo-100 hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                        Apply Filters
                    </button>
                </div>
            </aside>
        </>
    );
};
