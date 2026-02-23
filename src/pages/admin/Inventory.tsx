import React, { useState, useMemo, useEffect } from 'react';

import AuditLog from './Inventory/AuditLog';
import Requests from './Inventory/Requests';
import FilterBar from './Inventory/FilterBar';
import TBRCard from './Inventory/TBRCard';
import BookingsPage from './Inventory/BookingsPage';
import TrekDetailWindow from './Inventory/TrekDetailsPage';
import TimelineNav from './Inventory/TimelineNav';

import { tbrService } from '../../lib/inventaryServices/tbrService';
import { vendorRequestService } from '../../lib/inventaryServices/vendorRequestService';
import { auditService } from '../../lib/inventaryServices/auditService';
import { operatorService } from '../../lib/inventaryServices/operatorService';
import { bookingService } from '../../lib/inventaryServices/bookingService';

import {
  VendorRequest,
  AuditEntry,
  RequestType,
  AppView,
  InventoryFilters,
  CancellationRequestStatus
} from '../../Type/inventoryTypes';

const AdminInventory = () => {
  const [view, setView] = useState<AppView>('inventory');
  const [selectedTbrId, setSelectedTbrId] = useState<string | null>(null);
  const [detailTbrId, setDetailTbrId] = useState<string | null>(null);
  const [filters, setFilters] = useState<InventoryFilters>({});

  const [tbrs, setTbrs] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [pendingRequests, setPendingRequests] = useState<VendorRequest[]>([]);
  const [decisionHistory, setDecisionHistory] = useState<VendorRequest[]>([]);
  const [operators, setOperators] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);

  // Helper to derive status (duplicated from TBRCard for filtering)
  const deriveStatus = (tbr: any) => {
    if (tbr.isCancelled) return 'CANCELLED';
    if (!tbr.departureTime || !tbr.arrivalTime) return 'UPCOMING';
    const now = new Date();
    const start = new Date(tbr.departureTime);
    const end = new Date(tbr.arrivalTime);
    if (now < start) return 'UPCOMING';
    if (now >= start && now <= end) return 'ONGOING';
    return 'COMPLETED';
  };

  /* --------------------------------------------------
   * INITIAL DATA LOAD
   * -------------------------------------------------- */
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const results = await Promise.allSettled([
          tbrService.getTbrs(),
          vendorRequestService.getVendorRequests(),
          auditService.getAuditLogs(),
          operatorService.getOperators()
        ]);
        const [
          fetchedTbrs,
          fetchedRequests,
          fetchedLogs,
          fetchedOperators
        ] = results.map(r => r.status === "fulfilled" ? r.value : null);

        setTbrs(Array.isArray(fetchedTbrs) ? fetchedTbrs : []);
        setPendingRequests(fetchedRequests || []);
        setAuditLogs(fetchedLogs || []);
        setOperators(fetchedOperators || []);
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Deep Linking: Check URL for tbrId
  useEffect(() => {
    console.log('App.tsx: Deep Link Effect Triggered. TBRs count:', tbrs.length);
    if (tbrs.length > 0) {
      const params = new URLSearchParams(window.location.search);
      const urlId = params.get('tbrId');
      console.log('App.tsx: URL Parameter tbrId:', urlId);

      if (urlId) {
        // Find the valid TBR object from our list
        // Match against tbrId or internal id, or check if tbrId contains the urlParam (e.g. url=18, tbr=TBR-18)
        const foundTbr = tbrs.find(t => {
          const match = t.tbrId === urlId ||
            String(t.id) === String(urlId) ||
            t.tbrId.endsWith(`-${urlId}`);
          if (match) console.log('App.tsx: Match Found!', t.tbrId);
          return match;
        });

        console.log('App.tsx: Found TBR Object:', foundTbr);

        if (foundTbr) {
          console.log('App.tsx: Found Summary, Fetching Details for:', foundTbr.tbrId);
          // Fetch full details (bookings) before opening to ensure page isn't empty
          tbrService.getTbrById(foundTbr.tbrId).then((detailedTbr:any) => {
            if (detailedTbr) {
              console.log('App.tsx: Details Fetched. Updating State.');
              setTbrs(prev => prev.map(t => t.tbrId === detailedTbr.tbrId ? detailedTbr : t));
              setSelectedTbrId(detailedTbr.tbrId);
            } else {
              console.error('App.tsx: Failed to fetch details for deep link.');
            }
          }).catch((err:any) => console.error('App.tsx: Error fetching deep link details:', err));
        } else {
          console.warn('App.tsx: No matching TBR found for ID:', urlId);
        }

        // Clean URL
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }, [tbrs]);

  /* --------------------------------------------------
   * APPROVE REQUEST
   * -------------------------------------------------- */
  const handleApproveRequest = async (requestId: string) => {
    const req = pendingRequests.find(r => r.id === requestId);
    if (!req) return;

    setTbrs(prev =>
      prev.map(t =>
        t.tbrId === req.tbrId
          ? {
            ...t,
            isCancelled: req.type === RequestType.BATCH_CANCELLATION,
            cancellationRequestStatus: CancellationRequestStatus.APPROVED,
            vendorRequestBadge: null
          }
          : t
      )
    );

    const newAudit = await auditService.createAuditEntry({
      tbr: { id: req.tbrId, name: req.serviceName },
      action:
        req.type === RequestType.BATCH_CANCELLATION
          ? 'BATCH CANCELLATION APPROVED'
          : 'EDIT REQUEST APPROVED',
      reason: 'Approved by administrator',
      performer: { id: 'ADM-0012', name: 'Admin User' }
    });

    setAuditLogs(prev => [newAudit, ...prev]);
    setDecisionHistory(prev => [
      {
        ...req,
        actionStatus: 'Approved',
        performedBy: {
          id: 'ADM-0012',
          name: 'Admin User',
          at: new Date().toLocaleString()
        }
      },
      ...prev
    ]);

    setPendingRequests(prev => prev.filter(r => r.id !== requestId));
    await vendorRequestService.approveRequest(requestId);
  };

  /* --------------------------------------------------
   * REJECT REQUEST
   * -------------------------------------------------- */
  const handleRejectRequest = async (requestId: string, reason: string) => {
    const req = pendingRequests.find(r => r.id === requestId);
    if (!req) return;

    setTbrs(prev =>
      prev.map(t =>
        t.tbrId === req.tbrId
          ? {
            ...t,
            vendorRequestBadge: null,
            cancellationRequestStatus:
              req.type === RequestType.BATCH_CANCELLATION
                ? CancellationRequestStatus.REJECTED
                : t.cancellationRequestStatus
          }
          : t
      )
    );

    const newAudit = await auditService.createAuditEntry({
      tbr: { id: req.tbrId, name: req.serviceName },
      action:
        req.type === RequestType.BATCH_CANCELLATION
          ? 'BATCH CANCELLATION REJECTED'
          : 'EDIT REQUEST REJECTED',
      reason,
      performer: { id: 'ADM-0012', name: 'Admin User' }
    });

    setAuditLogs(prev => [newAudit, ...prev]);
    setDecisionHistory(prev => [
      {
        ...req,
        actionStatus: 'Rejected',
        performedBy: {
          id: 'ADM-0012',
          name: 'Admin User',
          at: new Date().toLocaleString()
        }
      },
      ...prev
    ]);

    setPendingRequests(prev => prev.filter(r => r.id !== requestId));
    await vendorRequestService.rejectRequest(requestId, reason);
  };

  /* --------------------------------------------------
   * TIMELINE STATE
   * -------------------------------------------------- */
  const [timelineAnchor, setTimelineAnchor] = useState<Date>(new Date());

  const handleTimelineNavigate = (direction: 'prev' | 'next') => {
    const newDate = new Date(timelineAnchor);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    setTimelineAnchor(newDate);
  };

  /* --------------------------------------------------
   * FILTERED TBRs
   * -------------------------------------------------- */
  const filteredTbrs = useMemo(() => {
    return tbrs.filter(t => {
      // // 1️⃣ SEARCH FILTER - TBR ID or Trek Name
      // if (filters.tbrIdSearch) {
      //   const searchTerm = filters.tbrIdSearch.toLowerCase();
      //   const matchesId = t.tbrId?.toLowerCase().includes(searchTerm);
      //   const matchesName = t.trekName?.toLowerCase().includes(searchTerm);
      //   if (!matchesId && !matchesName) {
      //     return false;
      //   }
      // }

      // // 2️⃣ OPERATOR FILTER
      // if (filters.operatorId) {
      //   if (t.operator?.id !== filters.operatorId && t.vendor_id !== filters.operatorId) {
      //     return false;
      //   }
      // }

      // // 3️⃣ STATUS FILTER
      // if (statusFilter !== 'ALL') {
      //   const status = deriveStatus(t);
      //   if (status !== statusFilter) {
      //     return false;
      //   }
      // }

      // // 4️⃣ DATE RANGE FILTER
      // if (filters.startDate || filters.endDate) {
      //   const departureDate = new Date(t.departureTime);
      //   const departureTime = departureDate.getTime();

      //   const startDate = filters.startDate ? new Date(filters.startDate).getTime() : 0;
      //   const endDate = filters.endDate ? new Date(filters.endDate).getTime() : Infinity;

      //   if (departureTime < startDate || departureTime > endDate) {
      //     return false;
      //   }
      // }

      // 0. Timeline Filter (Week Cycle: Arrival Time within [Anchor, Anchor + 7 days))
      if (t.arrivalTime) {
        const arrival = new Date(t.arrivalTime).getTime();
        const start = timelineAnchor.getTime();
        const end = start + 7 * 24 * 60 * 60 * 1000;
        if (arrival < start || arrival >= end) {
          return false;
        }
      } else {
        // If no arrival time, maybe exclude? Or include? 
        // Best to exclude if we are in a weekly view.
        return false;
      }

      // 1. Status Filter
      if (statusFilter !== 'ALL') {
        const status = deriveStatus(t);
        if (status !== statusFilter) return false;
      }

      // Existing Filters (keep minimally if needed, but user said 'remove previous one', assuming strictly bar removal, keeping logic if other parts invoke it, but here we prioritize status)
      // We will keep ID search as it's useful.
      if (
        filters.tbrIdSearch &&
        !t.tbrId?.toLowerCase().includes(filters.tbrIdSearch.toLowerCase()) &&
        !t.trekName?.toLowerCase().includes(filters.tbrIdSearch.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [tbrs, filters, statusFilter, timelineAnchor]);

  /* --------------------------------------------------
   * RENDER
   * -------------------------------------------------- */
  return (
    <div className="min-h-screen pb-20">
      {!selectedTbrId && (
        <FilterBar
          filters={filters}
          onFilterChange={setFilters}
          activeView={view}
          onViewChange={setView}
          requestCount={pendingRequests.length}
          operators={operators}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
        />
      )}

      <main className="max-w-[98%] mx-auto px-4 md:px-6">
        {loading && (
          <div className="text-center text-slate-500 font-bold">
            Loading inventory…
          </div>
        )}

        {!loading && view === 'inventory' && !selectedTbrId && (
          <>
            <h1 className="text-3xl font-black text-slate-800 mb-4">
              Inventory Feed
            </h1>

            {filteredTbrs.length === 0 && (
              <div className="text-slate-500 font-semibold">
                No TBRs found for this week
              </div>
            )}

            {filteredTbrs.map((tbr, index) => {
              console.log('App Rendering TBRCard for:', tbr.tbrId);
              return (
                <div key={tbr.tbrId} className="animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-backwards" style={{ animationDelay: `${index * 50}ms` }}>
                  <TBRCard
                    tbr={tbr}
                    onViewBookings={async () => {
                      try {
                        // Fetch detailed TBR with bookings
                        const res = await tbrService.getTbrById(tbr.tbrId);
                        console.log('Fetched Detailed TBR:', res);
                        console.log('Bookings in response:', res?.bookings);
                        console.log('Bookings length:', res?.bookings?.length);
                        if (res) {
                          setTbrs(prev => prev.map(t => t.tbrId === tbr.tbrId ? res : t));
                          // Only set selected ID after data is updated
                          setSelectedTbrId(tbr.tbrId);
                        }
                      } catch (err) {
                        console.error("Failed to fetch detailed TBR:", err);
                      }
                    }}
                    onViewDetails={async () => {
                      try {
                        console.log('🔍 Fetching TBR details for:', tbr.tbrId);
                        const res = await tbrService.getTbrById(tbr.tbrId);
                        console.log('✅ Received TBR response:', res);
                        console.log('📋 Bookings in response:', res?.bookings);
                        console.log('📋 Bookings length:', res?.bookings?.length);
                        console.log('📋 Bookings type:', typeof res?.bookings, Array.isArray(res?.bookings));
                        
                        if (res) {
                          setTbrs(prev => {
                            const updated = prev.map(t => {
                              if (t.tbrId === tbr.tbrId) {
                                console.log('🔄 Updating TBR in state with bookings:', res.bookings?.length);
                                return res;
                              }
                              return t;
                            });
                            return updated;
                          });
                          setDetailTbrId(tbr.tbrId);
                        }
                      } catch (err) {
                        console.error("❌ Failed to fetch detailed TBR:", err);
                        // Fallback to existing data if fetch fails
                        setDetailTbrId(tbr.tbrId);
                      }
                    }}
                    onApproveCancellation={() => {
                      const req = pendingRequests.find(
                        r => r.tbrId === tbr.tbrId
                      );
                      if (req) handleApproveRequest(req.id);
                    }}
                    onRejectCancellation={(reason) => {
                      const req = pendingRequests.find(
                        r => r.tbrId === tbr.tbrId
                      );
                      if (req) handleRejectRequest(req.id, reason);
                    }}
                    onViewRequest={() => setView('requests')}
                    onCancelBatch={async (reason) => {
                      console.log('Executing Batch Cancellation for:', tbr.tbrId);
                      await tbrService.cancelBatch(tbr.tbrId, reason);
                      // Refresh data
                      const updated = await tbrService.getTbrById(tbr.tbrId);
                      setTbrs(prev => prev.map(t => t.tbrId === tbr.tbrId ? updated : t));
                    }}
                  />
                </div>
              );
            })}

            <TimelineNav
              currentAnchor={timelineAnchor.toISOString()}
              onNavigate={handleTimelineNavigate}
            />
          </>
        )}

        {selectedTbrId && (
          <BookingsPage
            tbr={tbrs.find(t => t.tbrId === selectedTbrId)}
            onBack={() => setSelectedTbrId(null)}
            onCancelBooking={async (tbrId, payload) => {
              await bookingService.cancelBooking(tbrId, payload.bookingId, {
                refundAmount: payload.refundAmount,
                deductionAmount: payload.deductionAmount,
                vendorShare: payload.vendorShare,
                reason: payload.reason,
                mode: payload.mode,
                performerId: 'ADM-0012',
                performerName: 'Admin User'
              });

              const updated = await tbrService.getTbrById(tbrId);
              setTbrs(prev =>
                prev.map(t => (t.tbrId === tbrId ? updated : t))
              );
            }}
            onCancelBatch={async (tbrId, reason) => {
              await tbrService.cancelBatch(tbrId, reason);
              // Refresh full data to show cancelled status everywhere
              const updated = await tbrService.getTbrById(tbrId);
              setTbrs(prev =>
                prev.map(t => (t.tbrId === tbrId ? updated : t))
              );
              // Optionally add audit log? cancelBatch backend already creates audit entries for each booking
            }}
          />
        )}

        {view === 'requests' && (
          <Requests
            pendingRequests={pendingRequests}
            decisionHistory={decisionHistory}
            onApprove={handleApproveRequest}
            onReject={handleRejectRequest}
          />
        )}

        {view === 'audit' && <AuditLog logs={auditLogs} />}
      </main>

      {detailTbrId && (
        <TrekDetailWindow
          tbr={tbrs.find(t => t.tbrId === detailTbrId)}
          onClose={() => setDetailTbrId(null)}
          onApprove={() => { }}
          onReject={() => { }}
          onEdit={() => { }}
        />
      )}
    </div>
  );
};

export default AdminInventory;