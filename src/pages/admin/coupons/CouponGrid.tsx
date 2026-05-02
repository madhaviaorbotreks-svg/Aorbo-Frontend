import React, { useState, useEffect } from 'react';
import { Search, Plus } from 'lucide-react';
import { Coupon, CouponStatus } from '../../../Type/CouponTypes';
import CouponCard from './CouponCard';
import ScopeKPISection from './components/ScopeKPISection';
import { analyticsApi, ScopeAnalytics } from '../../../lib/inventaryServices/analyticsApi';

interface CouponGridProps {
  coupons: Coupon[];
  scope: string;
  onEdit: (coupon: Coupon) => void;
  onView: (coupon: Coupon) => void;
  onDelete: (id: string) => void;
  onRestore?: (id: string) => void;
  onToggleStatus: (id: string, current: CouponStatus) => void;
  onCreate: () => void;
}

const CouponGrid: React.FC<CouponGridProps> = ({ 
  coupons, scope, onEdit, onView, onDelete, onRestore, onToggleStatus, onCreate 
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [analyticsData, setAnalyticsData] = useState<ScopeAnalytics | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  // Fetch analytics data for this scope
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoadingAnalytics(true);
        const data = await analyticsApi.getScopeAnalytics(scope, {});
        setAnalyticsData(data);
      } catch (err) {
        console.error(`Failed to fetch ${scope} analytics:`, err);
        // Don't show error, just fail silently and hide KPIs
      } finally {
        setLoadingAnalytics(false);
      }
    };

    fetchAnalytics();
  }, [scope]);

  const filteredCoupons = coupons.filter(c => {
    console.log('🔍 Filtering coupon:', c.code, 'scope:', c.scope, 'vs expected:', scope, 'status:', c.status, 'vs expected:', filterStatus);
    
    // [KIRO FIX] Normalize scope to uppercase before comparing — the DB ENUM returns uppercase
    // but defensive normalization prevents invisible coupons if the value ever comes back mixed-case.
    const couponScope = (c.scope || '').toUpperCase();
    const expectedScope = (scope || '').toUpperCase();

    // Each tab corresponds 1:1 with the DB scope field.
    // NORMAL tab shows ALL NORMAL scope coupons — both vendor-specific and "all vendors" (no vendor_id).
    if (couponScope !== expectedScope) {
      console.log('❌ Scope mismatch for', c.code);
      return false;
    }
    if (filterStatus !== 'ALL' && c.status !== filterStatus) return false;
    
    const searchLower = search.toLowerCase();
    if (search && 
        !c.code.includes(search.toUpperCase()) && 
        !(c.description || '').toLowerCase().includes(searchLower) &&
        !(c.title || '').toLowerCase().includes(searchLower) &&
        !(c.createdBy || c.created_by || c.vendor?.user?.name || '').toLowerCase().includes(searchLower)
    ) return false;
    
    console.log('✅ Coupon', c.code, 'passed filters');
    return true;
  });
  
  console.log('🎯 Filtered coupons count:', filteredCoupons.length);

  return (
    <div className="space-y-6">
      {/* Comprehensive KPI Analytics Section */}
      <ScopeKPISection 
        scope={scope}
        analyticsData={analyticsData}
        loading={loadingAnalytics}
      />

      {/* Coupon Management Grid */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full">
        {/* Header & Controls */}
        <div className="p-6 border-b border-gray-100 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex p-1 bg-gray-100/80 rounded-xl overflow-x-auto">
            {[
              { key: 'ALL', label: 'All' },
              { key: 'ACTIVE', label: 'Active' },
              { key: 'INACTIVE', label: 'Draft' },
              { key: 'EXPIRED', label: 'Expired' },
              { key: 'DELETED', label: 'Deleted' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilterStatus(key)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  filterStatus === key
                    ? 'bg-white text-gray-900 shadow-sm ring-1 ring-black/5'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {filterStatus !== 'DELETED' && (
            <button 
              onClick={onCreate}
              className="flex items-center gap-2 bg-gray-900 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-black whitespace-nowrap shadow-lg shadow-gray-200 transition-all active:scale-95"
            >
              <Plus size={18} />
              Create Coupon
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search code, description..." 
              className="pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 w-full bg-gray-50/50"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Coupon Grid */}
      <div className="flex-1 overflow-auto p-6">
        {filteredCoupons.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCoupons.map((coupon) => (
              <CouponCard
                key={coupon.id}
                coupon={coupon}
                onEdit={onEdit}
                onView={onView}
                onDelete={onDelete}
                onRestore={onRestore}
                onToggleStatus={onToggleStatus}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <Search size={32} className="text-gray-300" />
            </div>
            <p className="text-sm font-bold text-gray-900">No {scope.toLowerCase()} coupons found</p>
            <p className="text-xs mt-1 text-gray-500">No {filterStatus.toLowerCase()} {scope.toLowerCase()} coupons match your filters.</p>
          </div>
        )}
      </div>
      </div>
    </div>
  );
};

export default CouponGrid;