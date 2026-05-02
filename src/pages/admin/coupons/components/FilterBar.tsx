import React, { useState } from 'react';
import { Calendar, Download, Filter, X } from 'lucide-react';

export interface FilterState {
  period: 'all' | 'today' | 'week' | 'month' | 'year' | 'custom';
  startDate?: string;
  endDate?: string;
  scope?: string;
  status?: string;
}

interface FilterBarProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onExport?: () => void;
  showScopeFilter?: boolean;
  showStatusFilter?: boolean;
  loading?: boolean;
}

const PERIOD_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'year', label: 'This Year' },
  { value: 'custom', label: 'Custom Range' }
];

const SCOPE_OPTIONS = [
  { value: '', label: 'All Scopes' },
  { value: 'PLATFORM', label: 'Platform' },
  { value: 'NORMAL', label: 'Partner' },
  { value: 'SPECIAL', label: 'Special' },
  { value: 'PREMIUM', label: 'Premium' },
  { value: 'INFLUENCER', label: 'Influencer' }
];

const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Draft' },
  { value: 'EXPIRED', label: 'Expired' },
  { value: 'DELETED', label: 'Deleted' }
];

const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onFiltersChange,
  onExport,
  showScopeFilter = true,
  showStatusFilter = true,
  loading = false
}) => {
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(filters.period === 'custom');

  const handlePeriodChange = (period: FilterState['period']) => {
    const newFilters: FilterState = { ...filters, period };
    
    // Calculate date range based on period
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (period) {
      case 'today':
        newFilters.startDate = today.toISOString().split('T')[0];
        newFilters.endDate = today.toISOString().split('T')[0];
        break;
      case 'week':
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        newFilters.startDate = weekStart.toISOString().split('T')[0];
        newFilters.endDate = today.toISOString().split('T')[0];
        break;
      case 'month':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        newFilters.startDate = monthStart.toISOString().split('T')[0];
        newFilters.endDate = today.toISOString().split('T')[0];
        break;
      case 'year':
        const yearStart = new Date(now.getFullYear(), 0, 1);
        newFilters.startDate = yearStart.toISOString().split('T')[0];
        newFilters.endDate = today.toISOString().split('T')[0];
        break;
      case 'custom':
        setShowCustomDatePicker(true);
        // Keep existing dates if they exist
        break;
      default:
        // 'all' - remove date filters
        delete newFilters.startDate;
        delete newFilters.endDate;
        setShowCustomDatePicker(false);
        break;
    }
    
    if (period !== 'custom') {
      setShowCustomDatePicker(false);
    }
    
    onFiltersChange(newFilters);
  };

  const handleDateChange = (field: 'startDate' | 'endDate', value: string) => {
    onFiltersChange({
      ...filters,
      [field]: value
    });
  };

  const handleScopeChange = (scope: string) => {
    onFiltersChange({
      ...filters,
      scope: scope || undefined
    });
  };

  const handleStatusChange = (status: string) => {
    onFiltersChange({
      ...filters,
      status: status || undefined
    });
  };

  const clearFilters = () => {
    onFiltersChange({
      period: 'all'
    });
    setShowCustomDatePicker(false);
  };

  const hasActiveFilters = filters.period !== 'all' || filters.scope || filters.status;

  return (
    <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-4">
      {/* Period Filter */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 text-sm text-gray-600">
          <Calendar size={16} />
          <span className="font-medium">Period:</span>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {PERIOD_OPTIONS.map((option) => (
            <button
              key={option.value}
              onClick={() => handlePeriodChange(option.value as FilterState['period'])}
              disabled={loading}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                filters.period === option.value
                  ? 'bg-blue-100 text-blue-700 border border-blue-200'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
              } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Date Range */}
      {showCustomDatePicker && (
        <div className="flex flex-wrap items-center gap-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-600">From:</label>
            <input
              type="date"
              value={filters.startDate || ''}
              onChange={(e) => handleDateChange('startDate', e.target.value)}
              disabled={loading}
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-600">To:</label>
            <input
              type="date"
              value={filters.endDate || ''}
              onChange={(e) => handleDateChange('endDate', e.target.value)}
              disabled={loading}
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      )}

      {/* Additional Filters */}
      {(showScopeFilter || showStatusFilter) && (
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1 text-sm text-gray-600">
            <Filter size={16} />
            <span className="font-medium">Filters:</span>
          </div>

          {showScopeFilter && (
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-600">Scope:</label>
              <select
                value={filters.scope || ''}
                onChange={(e) => handleScopeChange(e.target.value)}
                disabled={loading}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                {SCOPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {showStatusFilter && (
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-600">Status:</label>
              <select
                value={filters.status || ''}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={loading}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              disabled={loading}
              className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 transition-colors"
            >
              <X size={14} />
              Clear Filters
            </button>
          )}
        </div>

        {onExport && (
          <button
            onClick={onExport}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download size={16} />
            Export Data
          </button>
        )}
      </div>
    </div>
  );
};

export default FilterBar;