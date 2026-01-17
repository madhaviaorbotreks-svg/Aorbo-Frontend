
import React, { useState, useEffect } from 'react';
import Sidebar from './coupons/Sidebar';
import Dashboard from './coupons/Dashboard';
import CouponList from './coupons/CouponList';
import CouponModal from './coupons/CouponModal';
import CouponDetailView from './coupons/CouponDetailView';
import RedemptionHistoryView from './coupons/RedemptionHistoryView';
import VendorRequests from './coupons/VendorRequests';
import AuditLogs from './coupons/AuditLogs';
import Settings from './coupons/Settings';
import ConfirmationModal from './coupons/ConfirmationModal';
import { MOCK_COUPONS, MOCK_LOGS, DEFAULT_DISCOUNT_MODES, MOCK_REQUESTS, MOCK_VENDORS } from './coupons/constants';
import { Coupon, CouponScope, CouponStatus, AuditLog, VendorRequest, DiscountModeConfig, ConfirmationState, Redemption, DashboardStats, TrendDataPoint, CommissionStatus, COUPON_VIEW_ROUTE_MAP } from '../../Type/CouponTypes';
import { Ticket, FileText } from 'lucide-react';
import { useSearchParams, useLocation } from "react-router-dom";

const INITIAL_TREND_DATA: TrendDataPoint[] = [
  { name: 'Mon', savings: 4000, redemptions: 12 },
  { name: 'Tue', savings: 3000, redemptions: 18 },
  { name: 'Wed', savings: 2000, redemptions: 10 },
  { name: 'Thu', savings: 2780, redemptions: 15 },
  { name: 'Fri', savings: 1890, redemptions: 22 },
  { name: 'Sat', savings: 2390, redemptions: 30 },
  { name: 'Sun', savings: 3490, redemptions: 28 },
];

export const ROUTE_ID_TO_VIEW_MAP: Record<string, string> =
  Object.entries(COUPON_VIEW_ROUTE_MAP).reduce(
    (acc, [view, routeId]) => {
      acc[routeId] = view;
      return acc;
    },
    {} as Record<string, string>
  );

// Helper to generate Trek ID
const generateTrekId = () => `TBR${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

// Enhanced Initial Data Generator that respects coupon logic
const generateInitialRedemptions = (): Redemption[] => {
    const arr: Redemption[] = [];
    const users = ['Trekker 99', 'Priya Singh', 'Amit Kumar', 'Sarah Smith', 'Rohan_X', 'Mike Ross', 'Adv. Sarah'];
    const treks = [
        {id: generateTrekId(), name: 'Kedarkantha'}, 
        {id: generateTrekId(), name: 'Hampta Pass'},
        {id: generateTrekId(), name: 'Kashmir Great Lakes'},
        {id: generateTrekId(), name: 'Brahmatal'},
        {id: generateTrekId(), name: 'Sandakphu'}
    ];
    
    // Loop through mock coupons and generate records equal to their usageCount (capped to avoid performance hit)
    MOCK_COUPONS.forEach(coupon => {
        if (coupon.usageCount > 0) {
            // Generate a reasonable number of recent history items (max 20 per coupon for initial load)
            const countToGen = Math.min(coupon.usageCount, 20);
            
            for(let i=0; i<countToGen; i++) {
                // Determine Valid Vendor
                let vendor;
                if (coupon.scope === 'SPECIAL' && coupon.targetVendorIds && coupon.targetVendorIds.length > 0) {
                    // MUST be one of the targets
                    const targetId = coupon.targetVendorIds[Math.floor(Math.random() * coupon.targetVendorIds.length)];
                    vendor = MOCK_VENDORS.find(v => v.id === targetId) || MOCK_VENDORS[0];
                } else if (coupon.scope === 'PREMIUM' && coupon.config.tierTarget) {
                    // Should be specific tier
                    const validVendors = MOCK_VENDORS.filter(v => 
                        coupon.config.tierTarget === 'BOTH' ? (v.tier === 'GOLD' || v.tier === 'PLATINUM') : v.tier === coupon.config.tierTarget
                    );
                    vendor = validVendors.length > 0 ? validVendors[Math.floor(Math.random() * validVendors.length)] : MOCK_VENDORS[0];
                } else {
                    // Random vendor for Platform/Normal/Influencer
                    vendor = MOCK_VENDORS[Math.floor(Math.random() * MOCK_VENDORS.length)];
                }

                const trek = treks[Math.floor(Math.random() * treks.length)];
                const bookingRef = `BK-${Math.floor(Math.random() * 900000)}`;
                const bookingAmount = Math.floor(Math.random() * 30000) + 15000;
                const discountAmount = coupon.mode === 'FLAT' ? coupon.config.discountValue : Math.floor(bookingAmount * (coupon.config.discountValue / 100));
                
                // Commission Logic Calculation
                let commissionBase = 0;
                let commissionAmt = 0;
                let commissionRate = '-';
                let commissionStatus: CommissionStatus = 'PENDING';
                let payoutBatchId = undefined;

                if (coupon.scope === 'INFLUENCER' && coupon.config.commissionType) {
                    // Base Calculation
                    if (coupon.config.commissionBasis === 'BOOKING_BEFORE_DISCOUNT') commissionBase = bookingAmount;
                    else if (coupon.config.commissionBasis === 'BOOKING_AFTER_DISCOUNT') commissionBase = bookingAmount - discountAmount;
                    else if (coupon.config.commissionBasis === 'DISCOUNT_AMOUNT') commissionBase = discountAmount;
                    else commissionBase = bookingAmount; // default

                    // Amount Calculation
                    if (coupon.config.commissionType === 'FLAT') {
                        commissionAmt = coupon.config.commissionValue || 0;
                        commissionRate = `₹${commissionAmt}`;
                    } else if (coupon.config.commissionType === 'PERCENTAGE') {
                        commissionAmt = Math.floor(commissionBase * ((coupon.config.commissionValue || 0) / 100));
                        commissionRate = `${coupon.config.commissionValue}%`;
                    }
                    
                    // Mock Status: Randomize
                    const rand = Math.random();
                    if (rand > 0.8) { commissionStatus = 'PAID'; payoutBatchId = 'PB_001'; }
                    else if (rand > 0.5) commissionStatus = 'PAYABLE';
                    else commissionStatus = 'PENDING';
                }

                arr.push({
                    id: `TXN${Math.floor(Math.random() * 90000) + 10000}`,
                    userId: `USR${Math.floor(Math.random() * 5000)}`,
                    userName: users[Math.floor(Math.random() * users.length)],
                    couponCode: coupon.code,
                    scope: coupon.scope,
                    trekName: trek.name,
                    trekId: trek.id,
                    date: new Date(Date.now() - Math.floor(Math.random() * 1000000000)).toISOString(), // Random time in past
                    discountAmount,
                    bookingAmount,
                    platform: Math.random() > 0.6 ? 'App' : 'Web',
                    vendorName: vendor.name,
                    vendorId: vendor.id,
                    influencerName: coupon.scope === 'INFLUENCER' ? (coupon.config.influencerName || 'Unknown Influencer') : undefined,
                    status: 'CONFIRMED',
                    bookingRef,
                    commissionBaseAmount: commissionBase,
                    commissionAmount: commissionAmt,
                    commissionRate: commissionRate,
                    commissionStatus: commissionStatus,
                    payoutBatchId: payoutBatchId
                });
            }
        }
    });
    
    return arr.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

const AdminCoupons: React.FC = () => {
  const [searchParams] = useSearchParams();
  const currentId = searchParams.get('id');
  console.log(currentId);
  const [currentView, setCurrentView] = useState('OVERVIEW');
  const [coupons, setCoupons] = useState<Coupon[]>(MOCK_COUPONS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(MOCK_LOGS);
  const [requests, setRequests] = useState<VendorRequest[]>(MOCK_REQUESTS);
  const [discountModes, setDiscountModes] = useState<DiscountModeConfig[]>(DEFAULT_DISCOUNT_MODES);
  
  // Calculate stats dynamically based on coupons and redemptions
  const [trendData, setTrendData] = useState<TrendDataPoint[]>(INITIAL_TREND_DATA);
  const [redemptions, setRedemptions] = useState<Redemption[]>(generateInitialRedemptions());

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | undefined>(undefined);
  
  // CHANGED: Store ID instead of object to support live updates
  const [viewingCouponId, setViewingCouponId] = useState<string | null>(null);
  const viewingCoupon = coupons.find(c => c.id === viewingCouponId) || null;
  
  const [confirmConfig, setConfirmConfig] = useState<ConfirmationState>({
    isOpen: false, title: '', message: '', type: 'INFO', onConfirm: () => {},
  });
  
  const [requestApprovalData, setRequestApprovalData] = useState<any>(undefined);
  const [isRequestApproval, setIsRequestApproval] = useState(false);
  const [premiumTab, setPremiumTab] = useState<'COUPONS' | 'REQUESTS'>('COUPONS');

  useEffect(() => {
    setViewingCouponId(null);
    if (!currentId) {
        setCurrentView('OVERVIEW');
        return;
    }
    const view = ROUTE_ID_TO_VIEW_MAP[currentId];
    setCurrentView(view ?? 'OVERVIEW');
  }, [currentId]);

  // Dynamic Stats Calculation
  const stats: DashboardStats = {
      totalRevenue: redemptions.reduce((acc, r) => acc + r.bookingAmount, 0),
      activeCoupons: coupons.filter(c => c.status === 'ACTIVE').length,
      totalRedemptions: redemptions.length,
      totalSavings: redemptions.reduce((sum, r) => sum + r.discountAmount, 0)
  };

  // --- AUTOMATION ENGINE (FASTER) ---
  useEffect(() => {
      // Simulate traffic every 3 seconds (High Traffic Mode)
      const interval = setInterval(() => {
          // 1. Find Active Coupons
          const activeCoupons = coupons.filter(c => c.status === 'ACTIVE');
          if (activeCoupons.length === 0) return;

          // 2. Select 1-3 Random Coupons to Redeem simultaneously
          const numRedemptions = Math.floor(Math.random() * 3) + 1; // 1 to 3 bookings per tick
          const newRedemptions: Redemption[] = [];
          
          let totalSavingsAdd = 0;
          const couponUsageUpdates = new Map<string, number>();

          // Pre-defined random treks with TBR IDs
          const randomTreks = [
            { name: 'Kedarkantha', id: 'TBR9XJ2A' },
            { name: 'Hampta Pass', id: 'TBR5K9L1' },
            { name: 'KGL Trek', id: 'TBR2M4P9' },
            { name: 'Brahmatal', id: 'TBR7Y1Q3' },
            { name: 'Sandakphu', id: 'TBR4H8N2' }
          ];

          for(let i=0; i<numRedemptions; i++) {
              const randomCoupon = activeCoupons[Math.floor(Math.random() * activeCoupons.length)];
              
              // Validate usage limits
              const currentUsage = randomCoupon.usageCount + (couponUsageUpdates.get(randomCoupon.id) || 0);
              if (randomCoupon.totalUsageLimit > 0 && currentUsage >= randomCoupon.totalUsageLimit) {
                  continue; // Skip full coupons
              }

              // Determine Logic-Correct Vendor
              let selectedVendor: any;
              
              if (randomCoupon.scope === 'SPECIAL' && randomCoupon.targetVendorIds && randomCoupon.targetVendorIds.length > 0) {
                 const tId = randomCoupon.targetVendorIds[Math.floor(Math.random() * randomCoupon.targetVendorIds.length)];
                 selectedVendor = MOCK_VENDORS.find(v => v.id === tId) || MOCK_VENDORS[0];
              } else if (randomCoupon.scope === 'PREMIUM' && randomCoupon.config.tierTarget) {
                 const allowedTiers = randomCoupon.config.tierTarget === 'BOTH' ? ['GOLD', 'PLATINUM'] : [randomCoupon.config.tierTarget];
                 const validVs = MOCK_VENDORS.filter(v => allowedTiers.includes(v.tier));
                 selectedVendor = validVs.length > 0 ? validVs[Math.floor(Math.random() * validVs.length)] : MOCK_VENDORS[0];
              } else {
                 selectedVendor = MOCK_VENDORS[Math.floor(Math.random() * MOCK_VENDORS.length)];
              }

              const bookingAmount = Math.floor(Math.random() * 30000) + 15000;
              const discountAmt = randomCoupon.mode === 'FLAT' 
                    ? randomCoupon.config.discountValue 
                    : Math.floor(bookingAmount * (randomCoupon.config.discountValue / 100));

              const randomTrek = randomTreks[Math.floor(Math.random() * randomTreks.length)];
              const randomUser = ['Trekker 99', 'Live User', 'Adv. Sarah', 'Rohan_X', 'Priya.Hikes', 'New_User_12'][Math.floor(Math.random() * 6)];
              const bookingRef = `BK-${Date.now().toString().slice(-6)}`;

              // Commission Calculation for Automation
              let commissionBase = 0;
              let commissionAmt = 0;
              let commissionRate = '-';
              
              if (randomCoupon.scope === 'INFLUENCER' && randomCoupon.config.commissionType) {
                    if (randomCoupon.config.commissionBasis === 'BOOKING_BEFORE_DISCOUNT') commissionBase = bookingAmount;
                    else if (randomCoupon.config.commissionBasis === 'BOOKING_AFTER_DISCOUNT') commissionBase = bookingAmount - discountAmt;
                    else if (randomCoupon.config.commissionBasis === 'DISCOUNT_AMOUNT') commissionBase = discountAmt;
                    else commissionBase = bookingAmount;

                    if (randomCoupon.config.commissionType === 'FLAT') {
                        commissionAmt = randomCoupon.config.commissionValue || 0;
                        commissionRate = `₹${commissionAmt}`;
                    } else if (randomCoupon.config.commissionType === 'PERCENTAGE') {
                        commissionAmt = Math.floor(commissionBase * ((randomCoupon.config.commissionValue || 0) / 100));
                        commissionRate = `${randomCoupon.config.commissionValue}%`;
                    }
              }

              newRedemptions.push({
                  id: `TXN${Date.now() + i}`, // Unique ID
                  userId: `USR${Math.floor(Math.random()*10000)}`,
                  userName: randomUser,
                  couponCode: randomCoupon.code,
                  scope: randomCoupon.scope,
                  trekName: randomTrek.name,
                  trekId: randomTrek.id,
                  date: new Date().toISOString(),
                  discountAmount: Math.round(discountAmt),
                  bookingAmount: bookingAmount,
                  platform: Math.random() > 0.5 ? 'App' : 'Web',
                  vendorName: selectedVendor.name,
                  vendorId: selectedVendor.id,
                  influencerName: randomCoupon.scope === 'INFLUENCER' ? (randomCoupon.config.influencerName || 'Unknown Influencer') : undefined,
                  status: 'CONFIRMED',
                  bookingRef,
                  commissionBaseAmount: commissionBase,
                  commissionAmount: commissionAmt,
                  commissionRate: commissionRate,
                  commissionStatus: 'PENDING'
              });

              totalSavingsAdd += discountAmt;
              couponUsageUpdates.set(randomCoupon.id, (couponUsageUpdates.get(randomCoupon.id) || 0) + 1);
          }

          if (newRedemptions.length === 0) return;

          // 3. Update State Immutably
          setRedemptions(prev => [...newRedemptions, ...prev]);
          
          // 4. Update Trend Data
          setTrendData(prev => {
              const newData = [...prev];
              if (newData.length > 0) {
                  const lastIdx = newData.length - 1;
                  newData[lastIdx] = {
                      ...newData[lastIdx],
                      savings: newData[lastIdx].savings + totalSavingsAdd,
                      redemptions: newData[lastIdx].redemptions + newRedemptions.length
                  };
              }
              return newData;
          });

          // 5. Update Coupon Usage & Auto-Inactivate
          setCoupons(prevCoupons => prevCoupons.map(c => {
              if (couponUsageUpdates.has(c.id)) {
                  const added = couponUsageUpdates.get(c.id) || 0;
                  const newCount = c.usageCount + added;
                  let newStatus = c.status;
                  // Check Limit
                  if (c.totalUsageLimit > 0 && newCount >= c.totalUsageLimit) {
                      newStatus = 'INACTIVE'; // Auto Inactivate
                  }
                  return { ...c, usageCount: newCount, status: newStatus };
              }
              return c;
          }));

      }, 3000); // 3 seconds interval

      return () => clearInterval(interval);
  }, [coupons]);

  const addAuditLog = (action: AuditLog['action'], target: string, details: string) => {
    setAuditLogs(prev => [{
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        action, target, performer: 'Super Admin', details
    }, ...prev]);
  };

  const getCurrentScope = (): CouponScope => {
    switch (currentView) {
      case 'MANAGE_PLATFORM': return 'PLATFORM';
      case 'MANAGE_NORMAL': return 'NORMAL';
      case 'MANAGE_SPECIAL': return 'SPECIAL';
      case 'MANAGE_PREMIUM': return 'PREMIUM';
      case 'MANAGE_INFLUENCER': return 'INFLUENCER';
      default: return 'PLATFORM';
    }
  };

  const handleSaveCoupon = (data: any) => {
    if (editingCoupon?.id) {
        setCoupons(prev => prev.map(c => c.id === editingCoupon.id ? { ...c, ...data } : c));
        addAuditLog('UPDATE', data.code, 'Updated coupon details');
    } else {
        const newCoupon = {
            ...data,
            id: `c_${Date.now()}`,
            status: 'DRAFT',
            usageCount: 0,
            createdAt: new Date().toISOString(),
            createdBy: 'Admin'
        };
        setCoupons(prev => [...prev, newCoupon]);
        addAuditLog('CREATE', data.code, 'Created new coupon');
        
        if (isRequestApproval) {
             setRequests(prev => prev.map(r => r.id === requestApprovalData?.id ? { ...r, status: 'APPROVED' } : r));
        }
    }
    setIsModalOpen(false);
  };

  // --- ACTIONS WITH CONFIRMATION ---

  const handleDelete = (id: string) => {
     const c = coupons.find(x => x.id === id);
     if (!c) return;
     setConfirmConfig({
         isOpen: true,
         title: 'Delete Coupon',
         message: `Are you sure you want to move the coupon "${c.code}" to the trash? This action can be undone from the deleted filter.`,
         type: 'DANGER',
         confirmText: 'Delete Coupon',
         onConfirm: () => {
             setCoupons(prev => prev.map(x => x.id === id ? { ...x, status: 'DELETED' } : x));
             addAuditLog('DELETE', c.code, 'Moved to trash');
             setConfirmConfig(p => ({...p, isOpen: false}));
         }
     });
  };

  const handleToggleStatus = (id: string, current: CouponStatus) => {
      if(current === 'DELETED') return;
      
      const c = coupons.find(x => x.id === id);
      if(!c) return;

      const next = current === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      const actionTitle = next === 'ACTIVE' ? 'Activate Coupon' : 'Deactivate Coupon';
      const actionVerb = next === 'ACTIVE' ? 'activate' : 'deactivate';
      
      setConfirmConfig({
          isOpen: true,
          title: actionTitle,
          message: `Are you sure you want to ${actionVerb} the coupon "${c.code}"? ${next === 'ACTIVE' ? 'It will become usable by customers immediately.' : 'Customers will no longer be able to use this coupon.'}`,
          type: next === 'ACTIVE' ? 'SUCCESS' : 'WARNING',
          confirmText: next === 'ACTIVE' ? 'Activate Now' : 'Deactivate Now',
          onConfirm: () => {
             setCoupons(prev => prev.map(coupon => coupon.id === id ? { ...coupon, status: next } : coupon));
             addAuditLog(next === 'ACTIVE' ? 'ACTIVATE' : 'DEACTIVATE', c.code, `Status changed to ${next}`);
             setConfirmConfig(p => ({...p, isOpen: false}));
          }
      });
  };

  // Request Handling
  const handleApproveRequest = (req: VendorRequest) => {
      setConfirmConfig({
          isOpen: true,
          title: 'Approve Request & Create Coupon',
          message: `This will open the coupon creator pre-filled with ${req.vendorName}'s request details. You can review before final creation.`,
          type: 'INFO',
          confirmText: 'Proceed to Create',
          onConfirm: () => {
            setConfirmConfig(p => ({...p, isOpen: false}));
            setIsRequestApproval(true);
            setRequestApprovalData({ id: req.id, vendorId: req.vendorId, vendorName: req.vendorName, trekName: req.trekName });
            setEditingCoupon({
                code: req.requestedCode,
                description: req.reason,
                scope: 'PREMIUM',
                mode: req.discountType,
                config: { 
                    discountValue: req.discountValue,
                    requestedByVendorId: req.vendorId,
                    requestedByVendorName: req.vendorName
                },
                validFrom: '',
                validTill: ''
            } as any);
            setIsModalOpen(true);
          }
      });
  };

  const handleRejectRequest = (reqId: string) => {
      const req = requests.find(r => r.id === reqId);
      if (!req) return;
      
      setConfirmConfig({
          isOpen: true,
          title: 'Reject Vendor Request',
          message: `Are you sure you want to reject the request from ${req.vendorName} for code ${req.requestedCode}? This cannot be undone easily.`,
          type: 'DANGER',
          confirmText: 'Confirm Rejection',
          onConfirm: () => {
             // 1. Mark Request Rejected
            setRequests(prev => prev.map(r => r.id === reqId ? { ...r, status: 'REJECTED' } : r));
            // 2. Create Trash Coupon entry (Audit trail)
            const deletedCoupon: Coupon = {
                id: `rej_${reqId}`,
                code: req.requestedCode,
                description: `REJECTED REQUEST: ${req.reason}`,
                scope: 'PREMIUM',
                status: 'DELETED',
                mode: req.discountType,
                validFrom: new Date().toISOString(),
                totalUsageLimit: 0,
                usageCount: 0,
                userLimit: 0,
                config: { discountValue: req.discountValue, requestedByVendorName: req.vendorName },
                createdAt: new Date().toISOString(),
                createdBy: 'System (Reject)'
            };
            setCoupons(prev => [...prev, deletedCoupon]);
            addAuditLog('DELETE', req.requestedCode, `Rejected request from ${req.vendorName}`);
            setConfirmConfig(p => ({...p, isOpen: false}));
          }
      });
  };
  
  const handleCreate = () => {
      setEditingCoupon(undefined);
      setIsModalOpen(true);
      setIsRequestApproval(false);
      setRequestApprovalData(undefined);
  };

  const renderContent = () => {
    if (currentView === 'OVERVIEW') return <Dashboard stats={stats} redemptions={redemptions} trendData={trendData} onViewAllRedemptions={() => setCurrentView('HISTORY')} />;
    if (currentView === 'HISTORY') return <RedemptionHistoryView redemptions={redemptions} onBack={() => setCurrentView('OVERVIEW')} />;
    if (currentView === 'SYSTEM_AUDIT') return <AuditLogs logs={auditLogs} />;
    if (currentView === 'SYSTEM_SETTINGS') return <Settings discountModes={discountModes} onUpdateModes={setDiscountModes} />;
    
    // CHANGED: Use viewingCoupon from derived state (found by ID) to ensure live data
    if (viewingCoupon) return <CouponDetailView coupon={viewingCoupon} allRedemptions={redemptions} onBack={() => setViewingCouponId(null)} />;

    if (currentView === 'MANAGE_PREMIUM') {
        return (
            <div className="flex flex-col h-full space-y-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-gray-900">Premium Management</h2>
                    <div className="flex gap-2 bg-white p-1 rounded-lg shadow-sm border border-gray-100">
                        <button onClick={() => setPremiumTab('COUPONS')} className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${premiumTab === 'COUPONS' ? 'bg-orange-500 text-white shadow-md' : 'text-gray-500 hover:text-gray-700'}`}>Coupons</button>
                        <button onClick={() => setPremiumTab('REQUESTS')} className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${premiumTab === 'REQUESTS' ? 'bg-orange-500 text-white shadow-md' : 'text-gray-500 hover:text-gray-700'}`}>Requests</button>
                    </div>
                </div>
                {premiumTab === 'COUPONS' ? (
                    <CouponList 
                        coupons={coupons} 
                        scope="PREMIUM" 
                        onCreate={handleCreate} 
                        onEdit={(c) => { setEditingCoupon(c); setIsModalOpen(true); }} 
                        // CHANGED: Set ID instead of object
                        onView={(c) => setViewingCouponId(c.id)} 
                        onDelete={handleDelete} 
                        onToggleStatus={handleToggleStatus} 
                    />
                ) : (
                    <VendorRequests requests={requests} onApprove={handleApproveRequest} onReject={handleRejectRequest} />
                )}
            </div>
        );
    }

    if (currentView.startsWith('MANAGE_')) {
        const scope = getCurrentScope();
        return (
            <div className="flex flex-col h-full space-y-4">
                 <h2 className="text-2xl font-bold text-gray-900 capitalize">{scope === 'NORMAL' ? 'Partner' : scope.toLowerCase()} Management</h2>
                 <CouponList 
                    coupons={coupons} 
                    scope={scope} 
                    onCreate={handleCreate} 
                    onEdit={(c) => { setEditingCoupon(c); setIsModalOpen(true); }} 
                    // CHANGED: Set ID instead of object
                    onView={(c) => setViewingCouponId(c.id)} 
                    onDelete={handleDelete} 
                    onToggleStatus={handleToggleStatus} 
                />
            </div>
        );
    }
    return null;
  };

  return (
    <div className="flex h-screen bg-gray-50/50 font-sans">
      <main className="flex-1 p-8 overflow-y-auto h-screen">
        {renderContent()}
      </main>
      
      <CouponModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        scope={getCurrentScope()} 
        couponToEdit={editingCoupon}
        onSave={handleSaveCoupon}
        isFromRequest={isRequestApproval}
        requestDetails={requestApprovalData}
        availableModes={discountModes}
      />

      <ConfirmationModal 
        isOpen={confirmConfig.isOpen} 
        title={confirmConfig.title} 
        message={confirmConfig.message} 
        type={confirmConfig.type}
        confirmText={confirmConfig.confirmText}
        cancelText={confirmConfig.cancelText}
        onConfirm={confirmConfig.onConfirm} 
        onCancel={() => setConfirmConfig({...confirmConfig, isOpen: false})}
      />
    </div>
  );
};

export default AdminCoupons;
