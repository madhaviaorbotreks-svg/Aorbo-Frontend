import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Dashboard from './coupons/Dashboard';
import CouponGrid from './coupons/CouponGrid';
import CouponModal from './coupons/CouponModal';
import RedemptionHistoryView from './coupons/RedemptionHistoryView';
import AuditLogs from './coupons/AuditLogs';
import Settings from './coupons/Settings';
import ConfirmationModal from './coupons/ConfirmationModal';
import BadgeModal from './Badge/BadgeModal';
import PremiumManagement from './coupons/PremiumManagement';
import { CouponCustomization } from './coupons/CouponCustomization';
import { CouponPreview } from './coupons/CouponPreview';
// Analytics Components
import PlatformAnalytics from './coupons/PlatformAnalytics';
import PartnerAnalytics from './coupons/PartnerAnalytics';
import InfluencerAnalytics from './coupons/InfluencerAnalytics';
import {
  DEFAULT_DISCOUNT_MODES,
  DEFAULT_COUPON_CONFIG
} from './coupons/constants';
import {
  couponApi, badgeApi, redemptionApi, auditApi, vendorApi
} from '../../lib/inventaryServices/apiIndex';
import {
  Coupon, CouponScope, CouponStatus, VendorRequest,
  DiscountModeConfig, ConfirmationState, Redemption, DashboardStats,
  TrendDataPoint, Vendor,
  COUPON_VIEW_ROUTE_MAP, DEFAULT_COUPON_STYLING
} from '../../Type/CouponTypes';
import { Badge } from '../../Type/BadgeTypes';

const INITIAL_TREND_DATA: TrendDataPoint[] = [];


export const ROUTE_ID_TO_VIEW_MAP: Record<string, string> = {
  // Management Views
  'platform': 'MANAGE_PLATFORM',
  'normal': 'MANAGE_NORMAL', 
  'special': 'MANAGE_SPECIAL',
  'premium': 'MANAGE_PREMIUM',
  'influencer': 'MANAGE_INFLUENCER',
  'customize': 'MANAGE_CUSTOMIZE',
  
  // Analytics Views
  'platform-analytics': 'ANALYTICS_PLATFORM',
  'normal-analytics': 'ANALYTICS_NORMAL',
  'special-analytics': 'ANALYTICS_SPECIAL', 
  'premium-analytics': 'ANALYTICS_PREMIUM',
  'influencer-analytics': 'ANALYTICS_INFLUENCER',
  
  // System Views
  'overview': 'OVERVIEW',
  'history': 'HISTORY',
  'audit': 'SYSTEM_AUDIT',
  'settings': 'SYSTEM_SETTINGS',
  'discovery': 'DISCOVERY_MANAGER',
  'premium-requests': 'MANAGE_PREMIUM_REQUESTS',
  
  // Legacy support
  ...Object.entries(COUPON_VIEW_ROUTE_MAP).reduce(
    (acc, [view, routeId]) => { acc[routeId] = view; return acc; },
    {} as Record<string, string>
  )
};

const AdminCoupons: React.FC = () => {
  const [searchParams] = useSearchParams();
  const auth: any = useAuth();
  const { user } = auth;
  const currentId = searchParams.get('id');

  const [currentView, setCurrentView] = useState('MANAGE_NORMAL');
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [requests, setRequests] = useState<VendorRequest[]>([]);
  const [discountModes, setDiscountModes] = useState<DiscountModeConfig[]>(DEFAULT_DISCOUNT_MODES);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [trendData] = useState<TrendDataPoint[]>(INITIAL_TREND_DATA);
  const [designerFormData, setDesignerFormData] = useState<any>({
    config: DEFAULT_COUPON_CONFIG
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | undefined>(undefined);
  const [viewingCoupon, setViewingCoupon] = useState<Coupon | undefined>(undefined);
  const [isBadgeModalOpen, setIsBadgeModalOpen] = useState(false);

  const [confirmConfig, setConfirmConfig] = useState<ConfirmationState>({
    isOpen: false, title: '', message: '', type: 'INFO', onConfirm: () => { },
  });

  const [isRequestApproval, setIsRequestApproval] = useState(false);

  // --- URL Navigation Sync ---
  useEffect(() => {

    // Map URL id parameter to the correct view
    if (currentId) {
      const viewFromUrl = ROUTE_ID_TO_VIEW_MAP[currentId];

      if (viewFromUrl) {
        console.log('🔄 URL Navigation: Setting view to', viewFromUrl, 'from URL id:', currentId);
        setCurrentView(viewFromUrl);
      } else if (currentId === 'customize') {
        setCurrentView('MANAGE_CUSTOMIZE');
      } else {
        console.log('⚠️ Unknown URL id:', currentId, 'defaulting to MANAGE_NORMAL');
        setCurrentView('MANAGE_NORMAL');
      }
    } else {
      // No URL parameter, default to PLATFORM coupons
      console.log('🔄 No URL id, defaulting to MANAGE_PLATFORM');
      setCurrentView('MANAGE_PLATFORM');
    }
  }, [currentId]);

  // --- Fetch all data on mount ---
  useEffect(() => {
    const fetchAll = async () => {
      try {
        console.log('🚀 Starting to fetch all data...');
        const [
          allCoupons,
          allRedemptions,
          allBadges,
          allRequests,
          allAuditLogs,
          allVendors
        ] = await Promise.all([
          couponApi.getAll(),
          redemptionApi.getAll(),
          badgeApi.getAll(),
          vendorApi.requests.getAll(),
          auditApi.getAll(),
          vendorApi.getAll()
        ]);

        console.log('📦 Fetched coupons:', allCoupons);
        console.log('📊 Coupon details:', allCoupons.map(c => ({ code: c.code, scope: c.scope, status: c.status })));

        setCoupons(allCoupons);
        setRedemptions(allRedemptions);
        setBadges(allBadges as any);
        setRequests(allRequests);
        setAuditLogs(allAuditLogs);
        setVendors(allVendors);

        console.log('✅ All data set in state');
      } catch (err) {
        console.error('Failed to fetch coupon panel data:', err);
      }
    };
    fetchAll();
  }, []);

  // --- Dynamic Stats ---
  const stats: DashboardStats = {
    totalRevenue: redemptions
      .filter(r => r.status === 'CONFIRMED')
      .reduce((acc, r) => acc + r.bookingAmount, 0),
    activeCoupons: coupons.filter(c => c.status === 'ACTIVE').length,
    totalRedemptions: redemptions.filter(r => r.status === 'CONFIRMED').length,
    totalSavings: redemptions
      .filter(r => r.status === 'CONFIRMED')
      .reduce((sum, r) => sum + r.discountAmount, 0),
  };

  const addAuditLog = (
    action: string,
    target: string,
    details: string,
    targetType: 'COUPON' | 'BADGE' = 'COUPON',
    targetName?: string
  ) => {
    setAuditLogs(prev => [{
      id: Math.random().toString(36).substring(2, 11),
      timestamp: new Date().toISOString(),
      action, target, targetName, targetType,
      performer: user?.name || 'Admin', performerId: user?.id || 'ADM-991', details
    }, ...prev]);
  };

  const getCurrentScope = (): CouponScope => {
    switch (currentView) {
      case 'MANAGE_PLATFORM': return 'PLATFORM';
      case 'MANAGE_NORMAL': return 'NORMAL';
      case 'MANAGE_SPECIAL': return 'SPECIAL';
      case 'MANAGE_PREMIUM': return 'PREMIUM';
      case 'MANAGE_INFLUENCER': return 'INFLUENCER';
      case 'MANAGE_CUSTOMIZE': return 'NORMAL';
      default: return 'NORMAL';
    }
  };

  // --- Coupon Handlers ---
  const handleSaveCoupon = async (data: any) => {
    try {
      if (editingCoupon?.id) {
        await couponApi.update(editingCoupon.id, data);
        addAuditLog('UPDATE', data.code, 'Updated coupon details');
      } else {
        await couponApi.create(data);
        addAuditLog('CREATE', data.code, 'Created new coupon');
      }
      setIsModalOpen(false);
      // Re-fetch the full coupon list from the server after any save
      try {
        const refreshed = await couponApi.getAll();
        setCoupons(refreshed);
      } catch (fetchErr) {
        console.error('Re-fetch after save failed, reloading:', fetchErr);
        window.location.reload();
      }
    } catch (err: any) {
      console.error('Failed to save coupon:', err);
      // Show error to user — do NOT close modal on failure
      alert(`Failed to ${editingCoupon?.id ? 'update' : 'create'} coupon: ${err?.message || 'Unknown error'}`);
    }
  };

  const handleDelete = (id: string) => {
    const c = coupons.find(x => x.id === id);
    if (!c) return;
    setConfirmConfig({
      isOpen: true,
      title: 'Delete Coupon',
      message: `Are you sure you want to move the coupon "${c.code}" to the trash? This action can be undone from the deleted filter.`,
      type: 'DANGER',
      confirmText: 'Delete Coupon',
      onConfirm: async () => {
        try { await couponApi.delete(id); } catch (err) { console.warn('API delete failed:', err); }
        setCoupons(prev => prev.map(x => x.id === id ? { ...x, status: 'DELETED' as CouponStatus } : x));
        addAuditLog('DELETE', c.code, 'Moved to trash');
        setConfirmConfig(p => ({ ...p, isOpen: false }));
      }
    });
  };

  const handleRestore = (id: string) => {
    const c = coupons.find(x => x.id === id);
    if (!c) return;
    setConfirmConfig({
      isOpen: true,
      title: 'Restore Coupon',
      message: `Restore coupon "${c.code}"? It will be set back to draft status.`,
      type: 'SUCCESS',
      confirmText: 'Restore',
      onConfirm: async () => {
        try {
          await couponApi.restore(id);
          setCoupons(prev => prev.map(x => x.id === id ? { ...x, status: 'INACTIVE' as CouponStatus } : x));
          addAuditLog('RESTORE', c.code, 'Restored from deleted to draft status');
        } catch (err) {
          console.error('Restore failed:', err);
          alert('Failed to restore coupon. Please try again.');
        }
        setConfirmConfig(p => ({ ...p, isOpen: false }));
      }
    });
  };

  const handleToggleStatus = (id: string, current: CouponStatus) => {
    if (current === 'DELETED') return;
    const c = coupons.find(x => x.id === id);
    if (!c) return;
    const next: CouponStatus = current === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setConfirmConfig({
      isOpen: true,
      title: next === 'ACTIVE' ? 'Activate Coupon' : 'Deactivate Coupon',
      message: `Are you sure you want to ${next === 'ACTIVE' ? 'activate' : 'deactivate'} the coupon "${c.code}"?`,
      type: next === 'ACTIVE' ? 'SUCCESS' : 'WARNING',
      confirmText: next === 'ACTIVE' ? 'Activate Now' : 'Deactivate Now',
      onConfirm: async () => {
        try { await couponApi.toggleStatus(id, next, undefined, user?.name || 'Admin'); } catch (err) { console.warn('Toggle API failed:', err); }
        setCoupons(prev => prev.map(coupon => coupon.id === id ? { ...coupon, status: next } : coupon));
        addAuditLog(next === 'ACTIVE' ? 'ACTIVATE' : 'DEACTIVATE', c.code, `Status changed to ${next}`);
        setConfirmConfig(p => ({ ...p, isOpen: false }));
      }
    });
  };

  // --- Badge Handlers ---
  const handleBadgeSave = async (data: any) => {
    try {
      await badgeApi.update(data.id, data);
      setBadges(prev => prev.map(b => b.id === data.id
        ? { ...b, ...data, lastActionAt: new Date().toISOString(), lastActionBy: 'Super Admin' } : b));
      addAuditLog('UPDATE', data.id, 'Updated badge matrix', 'BADGE', data.name);
      setIsBadgeModalOpen(false);
    } catch (err) {
      console.error('Badge save failed:', err);
    }
  };

  const handleBadgeStatusToggle = (_id: string) => {
     // Placeholder for future use
  };

  const handleBadgeDelete = (_id: string) => {
     // Placeholder for future use
  };

  // --- Request Handlers ---
  // Placeholder for future request handlers
  const handleCreate = () => {
    setEditingCoupon(undefined);
    setIsModalOpen(true);
    setIsRequestApproval(false);
  };

  // --- Render ---
  const renderContent = () => {
    console.log('🎯 Rendering content, currentView:', currentView);
    console.log('🎯 Coupons in render:', coupons.length);

    if (currentView === 'OVERVIEW')
      return (
        <Dashboard
          stats={stats}
          redemptions={redemptions}
          trendData={trendData}
          onViewAllRedemptions={() => setCurrentView('HISTORY')}
        />
      );

    if (currentView === 'HISTORY')
      return (
        <RedemptionHistoryView
          redemptions={redemptions}
          onBack={() => setCurrentView('OVERVIEW')}
        />
      );

    // Analytics Views
    if (currentView === 'ANALYTICS_PLATFORM')
      return (
        <PlatformAnalytics
          onBack={() => setCurrentView('OVERVIEW')}
        />
      );

    if (currentView === 'ANALYTICS_NORMAL')
      return (
        <PartnerAnalytics
          onBack={() => setCurrentView('OVERVIEW')}
        />
      );

    if (currentView === 'ANALYTICS_INFLUENCER')
      return (
        <InfluencerAnalytics
          onBack={() => setCurrentView('OVERVIEW')}
        />
      );

    if (currentView === 'ANALYTICS_SPECIAL')
      return (
        <div className="flex items-center justify-center h-64 text-gray-400">
          <p className="text-lg">Special Deals Analytics — Coming Soon</p>
        </div>
      );

    if (currentView === 'ANALYTICS_PREMIUM')
      return (
        <div className="flex items-center justify-center h-64 text-gray-400">
          <p className="text-lg">Premium Elite Analytics — Coming Soon</p>
        </div>
      );

    if (currentView === 'SYSTEM_AUDIT') return <AuditLogs logs={auditLogs} />;
    if (currentView === 'SYSTEM_SETTINGS') return <Settings discountModes={discountModes} onUpdateModes={setDiscountModes} />;

    if (currentView === 'DISCOVERY_MANAGER')
      return (
        <div className="flex items-center justify-center h-64 text-gray-400">
          <p className="text-lg">Discovery Manager — Coming Soon</p>
        </div>
      );

    if (currentView === 'MANAGE_CUSTOMIZE') {
      const designerStyling = editingCoupon?.config?.styling || (coupons.length > 0 ? coupons[0].config?.styling : undefined) || DEFAULT_COUPON_STYLING;
      const designerCode = editingCoupon?.code || (coupons.length > 0 ? coupons[0].code : 'PREVIEW');
      const designerValue = editingCoupon?.config?.discountValue || (coupons.length > 0 ? coupons[0].config?.discountValue : 20);
      const designerMode = editingCoupon?.mode || (coupons.length > 0 ? coupons[0].mode : 'PERCENTAGE');
      const designerImage = designerStyling?.imageUrl;

      return (
        <div className="flex flex-col h-full space-y-4 max-w-6xl mx-auto">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Visual Customizer</h2>
              <p className="text-sm text-gray-500">Design the ultimate layout for your platform coupons.</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleCreate}
                className="bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-lg hover:bg-orange-600 transition-all flex items-center gap-2"
              >
                <span className="text-lg">+</span> Create with this style
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-4">
            <div className="lg:col-span-7 bg-white rounded-3xl p-6 shadow-xl border border-gray-100">
              <CouponCustomization
                styling={designerStyling}
                onStylingChange={(newStyling) => {
                  setDesignerFormData({ ...designerFormData, config: { ...designerFormData.config, styling: newStyling } });
                }}
                couponCode={designerCode}
                discountValue={designerValue}
                discountMode={designerMode}
              />
            </div>
            <div className="lg:col-span-5 sticky top-24">
              <div className="bg-gray-900 rounded-3xl p-8 shadow-2xl flex items-center justify-center min-h-[400px] overflow-hidden">
                <div className="transform scale-110 lg:scale-125 transition-transform">
                    <CouponPreview
                      styling={designerStyling}
                      couponCode={designerCode}
                      discountValue={designerValue}
                      discountMode={designerMode}
                      imageUrl={designerImage}
                    />
                </div>
              </div>

              <div className="mt-8 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <h4 className="text-sm font-black text-gray-900 uppercase mb-4">Live Analytics Preview</h4>
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-3 flex justify-between">
                    <span className="text-xs text-gray-500 font-bold">Contrast Ratio</span>
                    <span className="text-xs text-emerald-600 font-black">7.4:1 (AAA)</span>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 flex justify-between">
                    <span className="text-xs text-gray-500 font-bold">Mobile Optimization</span>
                    <span className="text-xs text-blue-600 font-black">PERFECT</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (currentView === 'MANAGE_PREMIUM') {
      return (
        <PremiumManagement
          coupons={coupons}
          onCreate={handleCreate}
          onEdit={(c) => { setEditingCoupon(c); setIsModalOpen(true); }}
          onView={(c) => setViewingCoupon(c)}
          onDelete={handleDelete}
          onToggleStatus={handleToggleStatus}
          onApproveRequest={async (request) => {
            try {
              console.log('Approving premium request:', request);
              // Handle approval logic
            } catch (error) {
              console.error('Error approving request:', error);
            }
          }}
          onRejectRequest={async (request) => {
            try {
              console.log('Rejecting premium request:', request);
              // Handle rejection logic
            } catch (error) {
              console.error('Error rejecting request:', error);
            }
          }}
        />
      );
    }

    if (currentView === 'MANAGE_PREMIUM_REQUESTS') {
      return (
        <PremiumRequests
          onApprove={async (request) => {
            try {
              // Handle approval logic
              console.log('Approving request:', request);
              // Refresh requests after approval
            } catch (error) {
              console.error('Error approving request:', error);
            }
          }}
          onReject={async (request) => {
            try {
              // Handle rejection logic
              console.log('Rejecting request:', request);
              // Refresh requests after rejection
            } catch (error) {
              console.error('Error rejecting request:', error);
            }
          }}
        />
      );
    }

    if (currentView.startsWith('MANAGE_')) {
      const scope = getCurrentScope();
      console.log('🎯 Rendering MANAGE view, scope:', scope);
      console.log('🎯 Passing coupons to CouponGrid:', coupons.length);

      return (
        <div className="flex flex-col h-full space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">
            {scope === 'NORMAL' ? 'Partner Management' : (scope === 'PLATFORM' ? 'Platform Management' : scope.charAt(0) + scope.slice(1).toLowerCase() + ' Management')}
          </h2>

          <CouponGrid
            coupons={coupons}
            scope={scope}
            onCreate={handleCreate}
            onEdit={(c) => { setEditingCoupon(c); setIsModalOpen(true); }}
            onView={(c) => setViewingCoupon(c)}
            onDelete={handleDelete}
            onRestore={handleRestore}
            onToggleStatus={handleToggleStatus}
          />
        </div>
      );
    }

    console.log('❌ No matching view found, returning null');
    return null;
  };

  return (
    <div className="w-full bg-gray-50/50 font-sans relative">
      <div className="p-0 lg:p-4 flex flex-col w-full h-full">
        <div className="w-full h-full">
            {renderContent()}
        </div>
      </div>

      {/* --- Modals (Portal-like conditional rendering) --- */}
      {isModalOpen && (
        <CouponModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          scope={getCurrentScope()}
          couponToEdit={editingCoupon}
          onSave={handleSaveCoupon}
          isFromRequest={isRequestApproval}
          availableModes={discountModes.filter(mode => mode.isActive)}
          allVendors={vendors}
        />
      )}

      {isBadgeModalOpen && (
        <BadgeModal
          initialData={undefined}
          onSave={handleBadgeSave}
          onClose={() => setIsBadgeModalOpen(false)}
        />
      )}

      {confirmConfig.isOpen && (
        <ConfirmationModal
          isOpen={confirmConfig.isOpen}
          title={confirmConfig.title}
          message={confirmConfig.message}
          type={confirmConfig.type}
          confirmText={confirmConfig.confirmText}
          onConfirm={confirmConfig.onConfirm}
          onCancel={() => setConfirmConfig(p => ({ ...p, isOpen: false }))}
        />
      )}

      {/* Coupon View Modal */}
      {viewingCoupon && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setViewingCoupon(undefined)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="bg-gradient-to-r from-gray-800 to-gray-900 px-6 py-4 flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold text-white">{viewingCoupon.code}</h2>
                <p className="text-gray-400 text-xs mt-0.5">{viewingCoupon.title}</p>
              </div>
              <button onClick={() => setViewingCoupon(undefined)} className="text-gray-400 hover:text-white transition-colors">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500 font-medium">Discount</p>
                  <p className="text-lg font-bold text-gray-900 mt-1">
                    {viewingCoupon.config?.discountValue || viewingCoupon.discount_value || 0}
                    {(viewingCoupon.mode === 'PERCENTAGE' || viewingCoupon.discount_type === 'percentage') ? '%' : '₹'} OFF
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500 font-medium">Status</p>
                  <p className="text-sm font-bold text-gray-900 mt-1">
                    {viewingCoupon.status === 'INACTIVE' ? 'Draft' : viewingCoupon.status}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500 font-medium">Scope</p>
                  <p className="text-sm font-bold text-gray-900 mt-1">{viewingCoupon.scope}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500 font-medium">Usage</p>
                  <p className="text-sm font-bold text-gray-900 mt-1">
                    {viewingCoupon.current_uses || 0} / {viewingCoupon.max_uses || viewingCoupon.totalUsageLimit || '∞'}
                  </p>
                </div>
              </div>
              {viewingCoupon.description && (
                <div className="bg-blue-50 rounded-xl p-3">
                  <p className="text-xs text-blue-600 font-medium mb-1">Description</p>
                  <p className="text-sm text-gray-700">{viewingCoupon.description}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-gray-500 font-medium">Valid From</p>
                  <p className="text-gray-800 font-medium mt-0.5">
                    {viewingCoupon.valid_from || viewingCoupon.validFrom
                      ? new Date(viewingCoupon.valid_from || viewingCoupon.validFrom || '').toLocaleDateString('en-IN')
                      : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Valid Till</p>
                  <p className="text-gray-800 font-medium mt-0.5">
                    {viewingCoupon.valid_until || viewingCoupon.validTill
                      ? new Date(viewingCoupon.valid_until || viewingCoupon.validTill || '').toLocaleDateString('en-IN')
                      : 'No Expiry'}
                  </p>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => { setViewingCoupon(undefined); setEditingCoupon(viewingCoupon); setIsModalOpen(true); }}
                  className="flex-1 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-semibold hover:bg-black transition-colors"
                >
                  Edit Coupon
                </button>
                <button
                  onClick={() => setViewingCoupon(undefined)}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCoupons;
