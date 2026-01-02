
import React, { useState } from 'react';

interface FilterProps {
  filters: any;
  setFilters: (f: any) => void;
  onClear: () => void;
}

const FilterBar: React.FC<FilterProps> = ({ filters, setFilters, onClear }) => {
  const [showOtherInput, setShowOtherInput] = useState(false);

  const operators = ['All Operators', 'Alpine Adventures', 'Himalayan Hikers', 'Eco Trek India', 'Other'];

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Search ID */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Search ID</label>
          <div className="relative">
            <input
              type="text"
              placeholder="TBR-1000"
              className="w-full border rounded-lg px-3 py-2 pl-10 focus:ring-2 focus:ring-indigo-500 outline-none"
              value={filters.searchId}
              onChange={(e) => setFilters({...filters, searchId: e.target.value})}
            />
            <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
          </div>
        </div>

        {/* Operator */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Operator</label>
          <select
            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            value={filters.operator}
            onChange={(e) => {
              setFilters({...filters, operator: e.target.value});
              setShowOtherInput(e.target.value === 'Other');
            }}
          >
            {operators.map(op => <option key={op} value={op}>{op}</option>)}
          </select>
          {showOtherInput && (
            <input
              type="text"
              placeholder="Type operator name"
              className="mt-2 w-full border rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          )}
        </div>

        {/* Request Status */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Request Status</label>
          <select
            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            value={filters.status}
            onChange={(e) => setFilters({...filters, status: e.target.value})}
          >
            <option value="Any">Any</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Active">Active</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Date Filter: From */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">From Date</label>
          <input
            type="date"
            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
            value={filters.fromDate}
            onChange={(e) => setFilters({...filters, fromDate: e.target.value})}
          />
        </div>

        {/* Date Filter: To */}
        <div className="flex items-end space-x-2">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">To Date</label>
            <input
              type="date"
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
              value={filters.toDate}
              onChange={(e) => setFilters({...filters, toDate: e.target.value})}
            />
          </div>
          <button
            onClick={onClear}
            className="px-4 py-2 text-indigo-600 font-medium hover:bg-indigo-50 rounded-lg transition h-[42px]"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilterBar;
