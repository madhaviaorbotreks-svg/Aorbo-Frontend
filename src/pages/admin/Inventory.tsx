import React, { useState, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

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
  const location = useLocation();
  const [view, setView] = useState<AppView>('inventory');
  const [selectedTbrId, setSelectedTbrId] = useState<string | null>(null);
  const [detailTbrId, setDetailTbrId] = useState<string | null>(null);

  // Initialize filters with current week by default
  const getDefaultDateRange = () => {
    const now = new Date();
    // Monday as start of week (1)
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const startOfWeek = new Date(now.setDate(diff));
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    return {
      startDate: startOfWeek.toISOString().split('T')[0],
      endDate: endOfWeek.toISOString().split('T')[0]
    };
  };

  const [filters, setFilters] = useState<InventoryFilters>(getDefaultDateRange());
  const [isDefaultDateFilter, setIsDefaultDateFilter] = useState(true);

  const [tbrs, setTbrs] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [pendingRequests, setPendingRequests] = useState<VendorRequest[]>([]);
  const [decisionHistory, setDecisionHistory] = useState<any[]>([]);
  const [operators, setOperators] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);

  // Helper to derive status (duplicated from TBRCard for filtering)
  // BUG 23 & 26 FIX: Apply dynamic status calculation with approval status check
  const deriveStatus = (tbr: any) => {
    // Check approval status first (Bug 26)
    if (tbr.approval_status === 'pending') return 'PENDING';
    if (tbr.approval_status === 'rejected') return 'REJECTED';
    
    // For approved treks, use dynamic status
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
   * FETCH DATA WITH FILTERS
   * -------------------------------------------------- */
  const fetchDataWithFilters = async (currentFilters?: InventoryFilters) => {
    try {
      setLoading(true);

      // Use current filters if not provided
      const filtersToUse = currentFilters || filters;

      // Prepare filter parameters for backend
      const tbrFilters = {
        date_from: filtersToUse.startDate,
        date_to: filtersToUse.endDate,
        search: filtersToUse.tbrIdSearch,
        vendor_id: filtersToUse.operatorId,
        limit: 1000
      };

      console.log('🔍 Sending filters to backend:', tbrFilters);

      const results = await Promise.allSettled([
        tbrService.getTbrs(tbrFilters), // Pass filters to backend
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
      
      console.log('📊 Inventory.tsx - fetchedOperators:', fetchedOperators);
      console.log('📊 Inventory.tsx - fetchedOperators type:', typeof fetchedOperators);
      console.log('📊 Inventory.tsx - fetchedOperators is array:', Array.isArray(fetchedOperators));
      if (Array.isArray(fetchedOperators) && fetchedOperators.length > 0) {
        console.log('📊 Inventory.tsx - First operator:', fetchedOperators[0]);
      }
      
      setOperators(fetchedOperators || []);
    } catch (err) {
      console.error('Failed to fetch data with filters:', err);
    } finally {
      setLoading(false);
    }
  };

  /* --------------------------------------------------
   * INITIAL DATA LOAD
   * -------------------------------------------------- */
  const fetchData = async () => {
    await fetchDataWithFilters();
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Refetch data when filters change
  useEffect(() => {
    console.log('🔍 Filters changed, refetching data...', filters);
    fetchDataWithFilters(filters);
  }, [filters.startDate, filters.endDate, filters.tbrIdSearch, filters.operatorId]);

  // Debug log for filter changes
  useEffect(() => {
    console.log('🔍 Current filters state:', filters);
  }, [filters]);

  // Refresh data when navigating to inventory (e.g., after redirect from approval)
  useEffect(() => {
    if (location.pathname === '/admin/inventory') {
      console.log('Navigated to inventory, refreshing data...');
      fetchData();
      // Don't reset filters - keep user's current selection
      // setFilters(getDefaultDateRange()); // REMOVED - don't reset filters
      // setTimelineAnchor(new Date()); // REMOVED - keep current timeline
    }
  }, [location.pathname]);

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
          tbrService.getTbrById(foundTbr.tbrId).then((detailedTbr: any) => {
            if (detailedTbr) {
              console.log('App.tsx: Details Fetched. Updating State.');
              setTbrs(prev => prev.map(t => t.tbrId === detailedTbr.tbrId ? detailedTbr : t));
              setSelectedTbrId(detailedTbr.tbrId);
            } else {
              console.error('App.tsx: Failed to fetch details for deep link.');
            }
          }).catch((err: any) => console.error('App.tsx: Error fetching deep link details:', err));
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
    try {
      const req = pendingRequests.find(r => r.id == requestId);

      if (!req) {
        console.error('❌ Request not found with ID:', requestId);
        return;
      }

      // Call API first
      await vendorRequestService.approveRequest(requestId);

      // Only update UI state if API call succeeds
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
          type: 'Batch Cancellation', // Add explicit type
          actionStatus: 'Approved',
          performedBy: {
            id: 'ADM-0012',
            name: 'Admin User',
            at: new Date().toLocaleString()
          }
        },
        ...prev
      ]);

      setPendingRequests(prev => prev.filter(r => r.id != requestId));

    } catch (error) {
      console.error('❌ Failed to approve request:', error);
      alert('Failed to approve request. Please try again.');
    }
  };

  /* --------------------------------------------------
   * REJECT REQUEST
   * -------------------------------------------------- */
  const handleRejectRequest = async (requestId: string, reason: string) => {
    try {
      const req = pendingRequests.find(r => r.id == requestId);
      if (!req) return;

      // Call API first
      await vendorRequestService.rejectRequest(requestId, reason);

      // Only update UI state if API call succeeds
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
          type: 'Batch Cancellation', // Add explicit type
          actionStatus: 'Rejected',
          performedBy: {
            id: 'ADM-0012',
            name: 'Admin User',
            at: new Date().toLocaleString()
          }
        },
        ...prev
      ]);

      setPendingRequests(prev => prev.filter(r => r.id != requestId));

      console.log('✅ Request rejected successfully');
    } catch (error) {
      console.error('❌ Failed to reject request:', error);
      alert('Failed to reject request. Please try again.');
    }
  };

  /* --------------------------------------------------
   * TIMELINE STATE
   * -------------------------------------------------- */
  const [timelineAnchor, setTimelineAnchor] = useState<Date>(new Date());

  const handleTimelineNavigate = (direction: 'prev' | 'next') => {
    const newDate = new Date(timelineAnchor);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    setTimelineAnchor(newDate);

    // Update filters to match the new week
    const startOfWeek = new Date(newDate);
    startOfWeek.setDate(newDate.getDate() - newDate.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    setFilters(prev => ({
      ...prev,
      startDate: startOfWeek.toISOString().split('T')[0],
      endDate: endOfWeek.toISOString().split('T')[0]
    }));
  };


  /* --------------------------------------------------
   * FILTERED TBRs - IMPROVED DATE FILTERING
   * -------------------------------------------------- */
  const filteredTbrs = useMemo(() => {
    console.log('🔍 Filtering TBRs. Total TBRs:', tbrs.length);
    // EMERGENCY DEBUG: Bypass all filtering temporarily
    if (window.location.search.includes('debug=nofilter')) {
      console.log('🚨 DEBUG MODE: All filters bypassed');
      return tbrs; // Return all TBRs without filtering
    }

    console.log('🔍 Active Filters:', {
      search: filters.tbrIdSearch,
      operator: filters.operatorId,
      status: statusFilter,
      dateRange: filters.startDate || filters.endDate ? `${filters.startDate || 'any'} to ${filters.endDate || 'any'}` : 'none'
    });
    // DEBUG: Check for March TBRs specifically
    const marchTbrs = tbrs.filter(t => {
      const date = t.departureTime || t.start_date;
      return date && (date.includes('2026-03') || date.startsWith('2026-03'));
    });
    console.log('🔍 March 2026 TBRs in data:', marchTbrs.length);
    if (marchTbrs.length > 0) {
      console.log('📋 March TBRs sample:', marchTbrs.slice(0, 3).map(t => ({
        tbrId: t.tbrId,
        trek: t.trekName || t.trek?.title,
        date: t.departureTime || t.start_date
      })));
    }



    // DETAILED FILTER LOGGING
    let passedFilters = 0;
    let blockedBySearch = 0;
    let blockedByOperator = 0;
    let blockedByStatus = 0;

    const filtered = tbrs.filter(t => {
      // Note: TBR ID / Trek Name search is now handled by backend via 'search' parameter
      // Client-side filtering removed to avoid double-filtering issues
      // Backend returns pre-filtered results based on search term

      // 1. Operator Filter (handled by backend, but keep for consistency)
      if (filters.operatorId) {
        const operatorId = String(filters.operatorId);
        // Based on debug output, TBRs have trek.vendor_id
        // Check the correct path: t.trek?.vendor_id
        const trekOperatorId = String(t.trek?.vendor_id || '');
        
        console.log('🔍 Operator filter check:', {
          filterOperatorId: operatorId,
          trekOperatorId: trekOperatorId,
          tbrId: t.tbrId,
          trekTitle: t.trek?.title || 'N/A',
          operatorName: t.trek?.vendor?.business_name || 'N/A'
        });
        
        if (trekOperatorId !== operatorId) {
          blockedByOperator++;
          return false;
        }
      }

      // 2. Status Filter (client-side only)
      if (statusFilter !== 'ALL') {
        const status = deriveStatus(t);
        if (status !== statusFilter) {
          blockedByStatus++;
          return false;
        }
      }

      // Note: Date filtering is handled by backend, removed from client-side
      // Note: Search filtering is handled by backend, removed from client-side

      passedFilters++;
      return true;
    });


    // FILTER SUMMARY LOGGING
    console.log('📊 Filter Summary:');
    console.log('  Total TBRs processed:', tbrs.length);
    console.log('  Passed all filters:', passedFilters);
    console.log('  Blocked by operator:', blockedByOperator);
    console.log('  Blocked by status:', blockedByStatus);
    console.log('  Final filtered count:', filtered.length);
    console.log('  Note: Search and date filtering handled by backend');
    console.log('  Search term sent to backend:', filters.tbrIdSearch || 'none');

    console.log('✅ Filtered TBRs count:', filtered.length);
    if (filtered.length > 0) {
      console.log('📋 Sample filtered TBRs:', filtered.slice(0, 3).map(t => ({
        tbrId: t.tbrId,
        trek: t.trekName || t.trek?.title,
        departure: t.departureTime || t.start_date,
        departureFormatted: (() => {
          const date = t.departureTime || t.start_date;
          return date ? new Date(date).toISOString().split('T')[0] : 'No date';
        })()
      })));
    } else {
      console.log('❌ No TBRs match current filters. Sample TBR dates:', tbrs.slice(0, 3).map(t => ({
        tbrId: t.tbrId,
        departure: t.departureTime || t.start_date,
        filterStart: filters.startDate,
        filterEnd: filters.endDate
      })));
    }
    return filtered;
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
                      console.log('🔍 BOOKINGS: Button clicked for TBR:', tbr.tbrId);
                      try {
                        // Fetch detailed TBR with bookings
                        const res = await tbrService.getTbrById(tbr.tbrId);
                        console.log('📋 BOOKINGS: Fetched Detailed TBR:', res);
                        console.log('📋 BOOKINGS: Bookings in response:', res?.bookings);
                        console.log('📋 BOOKINGS: Bookings length:', res?.bookings?.length);
                        if (res) {
                          setTbrs(prev => prev.map(t => t.tbrId === tbr.tbrId ? res : t));
                          // Only set selected ID after data is updated
                          console.log('📋 BOOKINGS: Setting selectedTbrId to:', tbr.tbrId);
                          setSelectedTbrId(tbr.tbrId);
                          console.log('📋 BOOKINGS: selectedTbrId set successfully');
                        }
                      } catch (err) {
                        console.error("❌ BOOKINGS: Failed to fetch detailed TBR:", err);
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
          <>
            {console.log('📋 BOOKINGS: Rendering BookingsPage for selectedTbrId:', selectedTbrId)}
            {console.log('📋 BOOKINGS: Found TBR:', tbrs.find(t => t.tbrId === selectedTbrId))}
            <BookingsPage
              tbr={tbrs.find(t => t.tbrId === selectedTbrId) || null}
              onBack={() => {
                console.log('📋 BOOKINGS: Back button clicked, clearing selectedTbrId');
                setSelectedTbrId(null);
              }}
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
          </>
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