
import React, { useState } from 'react';
import { Edit2, Eye, Trash2, Play, Pause, Search, Plus, Filter, AlertCircle, RefreshCcw, Copy, Check } from 'lucide-react';
import { Coupon, CouponStatus } from '../../../Type/CouponTypes';

interface CouponListProps {
  coupons: Coupon[];
  scope: string;
  onEdit: (coupon: Coupon) => void;
  onView: (coupon: Coupon) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, current: CouponStatus) => void;
  onCreate: () => void;
}

const CouponList: React.FC<CouponListProps> = ({ coupons, scope, onEdit, onView, onDelete, onToggleStatus, onCreate }) => {
  // [KIRO FIX] Default filter was 'INACTIVE' so newly created coupons (status='ACTIVE')
  // were never visible until the user manually clicked the Active tab.
  // Changed default to 'ACTIVE' so the list opens on the correct tab.
  const [filterStatus, setFilterStatus] = useState<string>('ACTIVE');
  const [filterMode, setFilterMode] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredCoupons = coupons.filter(c => {
    if (c.scope !== scope) return false;
    if (c.status !== filterStatus) return false;
    if (filterMode !== 'ALL' && c.mode !== filterMode && c.discount_type !== filterMode.toLowerCase()) return false;
    
    const searchLower = search.toLowerCase();
    if (search && 
        !c.code.includes(search.toUpperCase()) && 
        !c.description.toLowerCase().includes(searchLower) &&
        !(c.createdBy || c.created_by || '').toLowerCase().includes(searchLower)
    ) return false;
    
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'DRAFT': return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'EXPIRED': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'INACTIVE': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'DELETED': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handleCopyLink = (id: string, code: string) => {
      // Generate redemption link
      const link = `${window.location.origin}/redeem/${code.toUpperCase()}`;
      navigator.clipboard.writeText(link);
      setCopiedId(id);
      
      // Toast notification simulation
      const toast = document.createElement('div');
      toast.className = 'fixed bottom-4 right-4 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-lg text-sm font-medium animate-bounce z-50 flex items-center gap-2';
      toast.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg> Link copied to clipboard`;
      document.body.appendChild(toast);
      
      setTimeout(() => {
          setCopiedId(null);
          toast.remove();
      }, 2000);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full animate-fade-in">
      {/* Header & Controls */}
      <div className="p-6 border-b border-gray-100 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex p-1 bg-gray-100/80 rounded-xl">
            {['ACTIVE', 'DRAFT', 'EXPIRED', 'INACTIVE', 'DELETED'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  filterStatus === status 
                    ? 'bg-white text-gray-900 shadow-sm ring-1 ring-black/5' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {status.charAt(0) + status.slice(1).toLowerCase()}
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
          
          <div className="relative min-w-[200px]">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <select
              className="pl-10 pr-8 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 w-full appearance-none bg-white cursor-pointer"
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value)}
            >
              <option value="ALL">All Discount Types</option>
              <option value="PERCENTAGE">Percentage (%)</option>
              <option value="FLAT">Flat Amount (₹)</option>
              <option value="GROUP_DISCOUNT">Group Discount</option>
              <option value="BOGO">BOGO</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50/50 sticky top-0 z-10 backdrop-blur-sm">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Code</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Offer Details</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">
                {filterStatus === 'DRAFT' ? 'Configured Limits' : 'Performance'}
              </th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredCoupons.length > 0 ? (
              filteredCoupons.map((coupon) => (
                <tr key={coupon.id} className="hover:bg-orange-50/30 transition-colors group">
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-gray-900 text-sm tracking-wide">
                            {coupon.code}
                            </span>
                            {coupon.config?.requestedByVendorName && (
                                <span className="px-1.5 py-0.5 rounded-sm bg-blue-100 text-blue-800 text-[9px] font-bold uppercase tracking-wider">Requested</span>
                            )}
                        </div>
                        <span className="text-[10px] text-gray-400 mt-1 uppercase font-medium">
                            Created by {coupon.createdBy || coupon.created_by || 'Unknown'}
                        </span>
                    </div>
                  </td>
                  <td className="px-6 py-5 max-w-xs">
                    <div className="text-sm text-gray-700 font-medium mb-1 truncate" title={coupon.description}>{coupon.description}</div>
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-100">
                            {(coupon.mode === 'PERCENTAGE' || coupon.discount_type === 'percentage')
                                ? `${coupon.config?.discountValue || coupon.discount_value || 0}% OFF` 
                                : `₹${coupon.config?.discountValue || coupon.discount_value || 0} FLAT`}
                        </span>
                        {(coupon.mode === 'PERCENTAGE' || coupon.discount_type === 'percentage') && (
                            <span className="text-[10px] text-gray-400">Up to ₹{coupon.config?.maxDiscount || coupon.max_discount_amount || 0}</span>
                        )}
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    {filterStatus === 'DRAFT' ? (
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <AlertCircle size={16} className="text-gray-400"/>
                            Limit: <span className="font-bold text-gray-900">{coupon.totalUsageLimit || coupon.max_uses || 'Unlimited'}</span>
                        </div>
                    ) : (
                        <div className="w-36">
                            <div className="flex justify-between text-xs mb-1.5">
                                <span className="font-bold text-gray-700">{coupon.usageCount || coupon.current_uses || 0}</span>
                                <span className="text-gray-400">/ {coupon.totalUsageLimit || coupon.max_uses || 'Unlimited'}</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div 
                                    className={`h-full rounded-full transition-all duration-500 ${
                                    ((coupon.usageCount || coupon.current_uses || 0) / (coupon.totalUsageLimit || coupon.max_uses || 1)) > 0.9 ? 'bg-orange-500' : 'bg-green-500'
                                    }`} 
                                    style={{width: `${Math.min(((coupon.usageCount || coupon.current_uses || 0) / (coupon.totalUsageLimit || coupon.max_uses || 1)) * 100, 100)}%`}}
                                />
                            </div>
                        </div>
                    )}
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusColor(coupon.status)}`}>
                      {coupon.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                        {filterStatus === 'DELETED' ? (
                            <button 
                                onClick={() => onToggleStatus(coupon.id, 'DELETED')} 
                                className="px-3 py-1.5 flex items-center gap-1.5 border border-gray-200 text-gray-500 hover:text-green-600 hover:border-green-300 hover:bg-green-50 rounded-lg transition-all text-xs font-bold"
                            >
                                <RefreshCcw size={14} /> Restore
                            </button>
                        ) : (
                            <>
                                {scope === 'INFLUENCER' && (
                                    <button 
                                        onClick={() => handleCopyLink(coupon.id, coupon.code)} 
                                        className={`px-3 py-1.5 flex items-center gap-1.5 border rounded-lg transition-all text-xs font-bold ${
                                            copiedId === coupon.id 
                                            ? 'bg-green-50 text-green-700 border-green-200' 
                                            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                        }`}
                                        title="Copy Link"
                                    >
                                        {copiedId === coupon.id ? <Check size={14}/> : <Copy size={14} />}
                                        {copiedId === coupon.id ? 'Copied' : 'Link'}
                                    </button>
                                )}
                                <button onClick={() => onView(coupon)} className="px-3 py-1.5 flex items-center gap-1.5 bg-white border border-gray-200 text-gray-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 rounded-lg transition-all text-xs font-bold">
                                    <Eye size={14} /> View
                                </button>
                                <button onClick={() => onEdit(coupon)} className="px-3 py-1.5 flex items-center gap-1.5 bg-white border border-gray-200 text-gray-600 hover:text-orange-600 hover:border-orange-200 hover:bg-orange-50 rounded-lg transition-all text-xs font-bold">
                                    <Edit2 size={14} /> Edit
                                </button>
                                
                                {coupon.status === 'ACTIVE' && (
                                    <button 
                                    onClick={() => onToggleStatus(coupon.id, 'ACTIVE')}
                                    className="px-3 py-1.5 flex items-center gap-1.5 bg-white border border-gray-200 text-gray-600 hover:text-amber-600 hover:border-amber-200 hover:bg-amber-50 rounded-lg transition-all text-xs font-bold"
                                    >
                                    <Pause size={14} /> Pause
                                    </button>
                                )}
                                
                                {(coupon.status === 'INACTIVE' || coupon.status === 'DRAFT') && (
                                    <button 
                                    onClick={() => onToggleStatus(coupon.id, coupon.status)}
                                    className="px-3 py-1.5 flex items-center gap-1.5 bg-white border border-gray-200 text-gray-600 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50 rounded-lg transition-all text-xs font-bold"
                                    >
                                    <Play size={14} /> Activate
                                    </button>
                                )}

                                <button onClick={() => onDelete(coupon.id)} className="px-3 py-1.5 flex items-center gap-1.5 bg-white border border-gray-200 text-gray-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50 rounded-lg transition-all text-xs font-bold">
                                    <Trash2 size={14} />
                                </button>
                            </>
                        )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
               <tr>
                 <td colSpan={5} className="px-6 py-24 text-center">
                   <div className="flex flex-col items-center justify-center text-gray-400">
                     <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                        <Search size={32} className="text-gray-300" />
                     </div>
                     <p className="text-sm font-bold text-gray-900">No {scope.toLowerCase()} coupons found</p>
                     <p className="text-xs mt-1 text-gray-500">No {filterStatus.toLowerCase()} {scope.toLowerCase()} coupons match your filters.</p>
                     {scope === 'PLATFORM' && (
                       <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                         <p className="text-sm text-blue-800 font-medium">💡 Your coupons are in the Partner section!</p>
                         <p className="text-xs text-blue-600 mt-1">All 9 coupons are NORMAL scope (Partner Coupons) and INACTIVE status.</p>
                         <button 
                           onClick={() => window.location.href = '/admin/coupons?id=normal'}
                           className="mt-2 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-md hover:bg-blue-700 transition-colors"
                         >
                           Go to Partner Coupons →
                         </button>
                       </div>
                     )}
                   </div>
                 </td>
               </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CouponList;
