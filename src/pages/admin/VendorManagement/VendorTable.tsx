import React, { useRef, useEffect } from 'react';

// Fix: Import PremiumTier and VendorStatus as values, not just types
import type { Vendor, Pagination } from '../../../Type/vendorManagementTypes';
import { VendorStatus, PremiumTier } from '../../../Type/vendorManagementTypes';

import { Badge } from './ui/Badge';
import { StarIcon, ChevronRightIcon } from './icons';

interface VendorTableProps {
  vendors: Vendor[];
  pagination: Pagination;
  onPageChange: (page: number) => void;
  onSelectVendor: (vendor: Vendor) => void;
  selectedVendorIds: Set<string>;
  onSelectOne: (vendorId: string) => void;
  onSelectAll: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export const VendorTable: React.FC<VendorTableProps> = ({ 
  vendors, 
  pagination,
  onPageChange,
  onSelectVendor, 
  selectedVendorIds, 
  onSelectOne, 
  onSelectAll 
}) => {
  
  const getStatusColor = (status: VendorStatus) => {
    switch (status) {
      case VendorStatus.Active:
        return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
      case VendorStatus.Suspended:
        return 'bg-amber-100 text-amber-800 border border-amber-200';
      case VendorStatus.Inactive:
        return 'bg-amber-100 text-amber-800 border border-amber-200';
      case VendorStatus.Banned:
        return 'bg-rose-100 text-rose-800 border border-rose-200';
    }
  };

  const getTierBadge = (tier: PremiumTier) => {
    switch (tier) {
      case PremiumTier.Platinum:
        return (
          <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
            <StarIcon className="h-3 w-3 mr-1 fill-current text-indigo-500" />
            PLATINUM
          </span>
        );
      case PremiumTier.Gold:
        return (
          <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <StarIcon className="h-3 w-3 mr-1 fill-current text-amber-500" />
            GOLD
          </span>
        );
      case PremiumTier.Silver:
        return (
          <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
            <StarIcon className="h-3 w-3 mr-1 fill-current text-slate-500" />
            SILVER
          </span>
        );
      case PremiumTier.Bronze:
        return (
          <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-800 border border-orange-200">
            <StarIcon className="h-3 w-3 mr-1 fill-current text-orange-500" />
            BRONZE
          </span>
        );
      default:
        return null;
    }
  };
  
  const headerCheckboxRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (headerCheckboxRef.current) {
      const numSelected = selectedVendorIds.size;
      const numVendors = vendors.length;
      headerCheckboxRef.current.checked = numSelected === numVendors && numVendors > 0;
      headerCheckboxRef.current.indeterminate = numSelected > 0 && numSelected < numVendors;
    }
  }, [selectedVendorIds, vendors]);

  return (
    <div className="bg-white shadow-sm rounded-xl overflow-hidden border border-slate-200">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white">
        <h2 className="text-lg font-bold text-slate-800">Vendor List</h2>
        <span className="text-xs font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded-md">
          {vendors.length} entries
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {/* <th scope="col" className="px-6 py-4 text-left w-4">
                <input
                  type="checkbox"
                  ref={headerCheckboxRef}
                  onChange={onSelectAll}
                  className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                />
              </th> */}
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Vendor Profile
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Contact Details
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Status
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Location
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Created At
              </th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {vendors.map((vendor) => (
              <tr 
                key={vendor.id} 
                className={`group transition-colors cursor-pointer ${
                  selectedVendorIds.has(vendor.id) ? 'bg-indigo-50/50' : 'hover:bg-slate-50'
                }`}
                onClick={() => onSelectVendor(vendor)}
              >
                {/* <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                  <input 
                    type="checkbox" 
                    checked={selectedVendorIds.has(vendor.id)}
                    onChange={() => onSelectOne(vendor.id)}
                    className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                  />
                </td> */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col">
                    <div className="flex items-center">
                      <span className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {vendor?.business_name}
                      </span>
                      { vendor?.application_status == "NEW" && <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">NEW</span>}
                      {getTierBadge(vendor?.premiumTier)}
                    </div>
                    <div className="flex items-center mt-1.5 text-xs text-slate-500 space-x-2">
                      <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 text-slate-600">
                        {vendor?.vin_id || ('VID-'+vendor?.id)}
                      </span>
                      <span className="text-slate-300">|</span>
                      <span className="flex items-center" title={`Credibility Score: ${vendor?.creditScore}`}>
                        Score: 
                        <span className={`ml-1 font-medium ${
                          vendor?.creditScore >= 4.0 
                            ? 'text-emerald-600' 
                            : vendor?.creditScore >= 2.5 
                            ? 'text-amber-600' 
                            : 'text-rose-600'
                        }`}>
                          {(vendor.creditScore || 0).toFixed(2)}
                        </span>
                        <span className="text-slate-400 text-[10px] ml-0.5">/5.0</span>
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                  <div className="flex flex-col">
                    <span className="text-slate-900 font-medium">{vendor?.OperatorDetails?.operatorMobile}</span>
                    <span className="text-slate-500 text-xs">{vendor?.OperatorDetails?.operatorEmail}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <Badge className={getStatusColor(vendor.status)}>{vendor?.status?.charAt(0).toUpperCase() + vendor?.status?.slice(1).toLowerCase()}</Badge>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                   {vendor?.address?.length > 20 ? vendor.address.slice(0, 20) + "..." : vendor?.address}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                  {new Date(vendor.createdAt).toLocaleString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-right" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => onSelectVendor(vendor)}
                    className="text-indigo-600 hover:text-indigo-800 font-medium text-xs bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-md transition-colors"
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Pagination UI */}
      <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/50">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing{' '}<span className="font-medium text-slate-900">{(pagination.currentPage - 1) * pagination.pageSize + 1}</span>{' '}to{' '}
            <span className="font-medium text-slate-900">{Math.min(pagination.currentPage * pagination.pageSize, pagination.totalRecords)}</span>{' '}of{' '}
            <span className="font-medium text-slate-900">{pagination.totalRecords}</span> results
          </p>
          <nav className="inline-flex rounded-md shadow-sm -space-x-px">
            <button
              onClick={() => onPageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage <= 1}
              className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-slate-300 bg-white text-sm font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="sr-only">Previous</span>
              <div className="h-5 w-5 flex items-center justify-center transform rotate-180">
                <ChevronRightIcon className="h-4 w-4" />
              </div>
            </button>
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => onPageChange(page)}
                className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium transition-colors ${
                  page === pagination.currentPage
                    ? 'z-10 bg-indigo-50 border-indigo-500 text-indigo-600'
                    : 'bg-white border-slate-300 text-slate-500 hover:bg-slate-50'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => onPageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage >= pagination.totalPages}
              className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-slate-300 bg-white text-sm font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="sr-only">Next</span>
              <ChevronRightIcon className="h-5 w-5" />
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
};