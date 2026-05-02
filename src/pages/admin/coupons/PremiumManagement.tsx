import React, { useState } from 'react';
import { Tag, MessageSquare } from 'lucide-react';
import CouponGrid from './CouponGrid';
import PremiumRequests from './PremiumRequests';
import { Coupon, CouponStatus } from '../../../Type/CouponTypes';

interface PremiumManagementProps {
  coupons: Coupon[];
  onCreate: () => void;
  onEdit: (coupon: Coupon) => void;
  onView: (coupon: Coupon) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, current: CouponStatus) => void;
  onApproveRequest: (request: any) => void;
  onRejectRequest: (request: any) => void;
}

const PremiumManagement: React.FC<PremiumManagementProps> = ({
  coupons,
  onCreate,
  onEdit,
  onView,
  onDelete,
  onToggleStatus,
  onApproveRequest,
  onRejectRequest,
}) => {
  const [activeTab, setActiveTab] = useState<'coupons' | 'requests'>('coupons');

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Header with Tabs */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Premium Elite Management</h2>
        
        {/* Tab Switcher */}
        <div className="flex p-1 bg-gray-100/80 rounded-xl">
          <button
            onClick={() => setActiveTab('coupons')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'coupons'
                ? 'bg-white text-gray-900 shadow-sm ring-1 ring-black/5'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Tag size={16} />
            Coupons
          </button>
          <button
            onClick={() => setActiveTab('requests')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'requests'
                ? 'bg-white text-gray-900 shadow-sm ring-1 ring-black/5'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <MessageSquare size={16} />
            Requests
          </button>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'coupons' ? (
        <CouponGrid
          coupons={coupons}
          scope="PREMIUM"
          onCreate={onCreate}
          onEdit={onEdit}
          onView={onView}
          onDelete={onDelete}
          onToggleStatus={onToggleStatus}
        />
      ) : (
        <PremiumRequests
          onApprove={onApproveRequest}
          onReject={onRejectRequest}
        />
      )}
    </div>
  );
};

export default PremiumManagement;
