import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { LayoutDashboard, Users, Eye, Search, RefreshCw, XCircle, UserCheck, WifiOff, Wifi, ClipboardList } from 'lucide-react';
import { TBR, InventoryFilters, TimelineDirection, CancellationRequestStatus, AppView, Booking } from '../../Type/inventoryTypes';
import { fetchInventory, updateTBR, getGlobalPendingAlertCount, getTBRStore } from '../../lib/inventoryService';
import { CAPTAINS } from './Inventory/inventoryData';
import FilterBar from './Inventory/FilterBar';
import TBRCard from './Inventory/TBRCard';
import TimelineNav from './Inventory/TimelineNav';
import PendingRequestsPage from './Inventory/PendingRequestsPage';
import CancellationHistoryPage from './Inventory/CancellationHistoryPage';
import TrekDetailsPage from './Inventory/TrekDetailsPage';
import BookingsPage from './Inventory/BookingsPage';

const AdminInventory = () => {

  const [activeView, setActiveView] = useState<AppView>('inventory');
  const [selectedTbrId, setSelectedTbrId] = useState<string | null>(null);
  const [filters, setFilters] = useState<InventoryFilters>({});
  const [timelineAnchor, setTimelineAnchor] = useState<string>(new Date().toISOString());
  const [version, setVersion] = useState(0);

  const visibleTbrs = useMemo(() => {
    return fetchInventory(filters, timelineAnchor);
  }, [filters, timelineAnchor, version]);

  const alertCount = useMemo(() => {
    return getGlobalPendingAlertCount();
  }, [version]);

  const selectedTbr = useMemo(() => {
    if (!selectedTbrId) return null;
    return getTBRStore().find(t => t.id === selectedTbrId) || null;
  }, [selectedTbrId, version]);

  const pendingRequests = useMemo(() => {
    return getTBRStore().filter(t => t.cancellationRequestStatus === CancellationRequestStatus.REQUESTED);
  }, [version]);

  const decisionHistory = useMemo(() => {
    return getTBRStore()
      .filter(t => t.cancellationRequestStatus === CancellationRequestStatus.APPROVED || t.cancellationRequestStatus === CancellationRequestStatus.REJECTED)
      .sort((a, b) => new Date(b.cancellationDecision?.at || 0).getTime() - new Date(a.cancellationDecision?.at || 0).getTime());
  }, [version]);

  const triggerUpdate = (id: string, updates: Partial<TBR>) => {
    updateTBR(id, updates);
    setVersion(v => v + 1);
  };

  const handleUpdateBookings = (id: string, updatedBookings: Booking[]) => {
    triggerUpdate(id, { bookings: updatedBookings });
  };

  const handleCancelTBR = (id: string) => {
    if (window.confirm(`Immediate Action: Mark TBR ${id} as Cancelled?`)) {
      triggerUpdate(id, {
        isCancelled: true,
        cancellationRequestStatus: CancellationRequestStatus.APPROVED,
        cancellationDecision: {
          by: 'Admin Alex (Manual)',
          at: new Date().toISOString(),
          notes: 'High-priority manual cancellation from feed.'
        }
      });
    }
  };

  const handleApproveCancellation = (id: string) => {
    if (window.confirm(`Approve operator's request for ${id}?`)) {
      triggerUpdate(id, {
        isCancelled: true,
        cancellationRequestStatus: CancellationRequestStatus.APPROVED,
        cancellationDecision: {
          by: 'Admin Alex',
          at: new Date().toISOString(),
          notes: 'Standard approval based on operator request.'
        }
      });
    }
  };

  const handleRejectCancellation = (id: string, reason: string) => {
    triggerUpdate(id, {
      cancellationRequestStatus: CancellationRequestStatus.REJECTED,
      cancellationDecision: {
        by: 'Admin Alex',
        at: new Date().toISOString(),
        notes: reason
      }
    });
  };

  const handleAssignCaptain = (id: string) => {
    const options = CAPTAINS.map((c, i) => `${i + 1}. ${c.name} (${c.id})`).join('\n');
    const choice = window.prompt(`Select a Trek Captain to assign to ${id}:\n\n${options}\n\nEnter number (1-${CAPTAINS.length}) or leave empty to unassign:`);
    
    if (choice === "") {
       triggerUpdate(id, {
         captainId: undefined,
         captainName: undefined,
         captainContact: undefined,
         captainAssignedBy: undefined,
         captainAssignedAt: undefined
       });
       return;
    }

    const index = parseInt(choice || "0") - 1;
    if (CAPTAINS[index]) {
      const captain = CAPTAINS[index];
      triggerUpdate(id, {
        captainId: captain.id,
        captainName: captain.name,
        captainContact: captain.contact,
        captainAssignedBy: 'Admin Alex (Agent)',
        captainAssignedAt: new Date().toISOString()
      });
      alert(`Successfully assigned ${captain.name} to ${id}`);
    } else if (choice !== null) {
      alert('Invalid selection.');
    }
  };

  const handleNavigate = (direction: TimelineDirection) => {
    const newAnchor = new Date(timelineAnchor);
    newAnchor.setDate(newAnchor.getDate() + (direction === 'prev' ? -7 : 7));
    setTimelineAnchor(newAnchor.toISOString());
  };

  const handleViewDetails = (id: string) => {
    setSelectedTbrId(id);
    setActiveView('details');
  };
  
  const handleViewBookings = (id: string) => {
    setSelectedTbrId(id);
    setActiveView('bookings');
  };

  const handleBackToFeed = () => {
    setActiveView('inventory');
    setSelectedTbrId(null);
  };

  const renderContent = () => {
    switch (activeView) {
      case 'details':
        return selectedTbr ? (
          <TrekDetailsPage 
            tbr={selectedTbr} 
            onBack={handleBackToFeed}
            onUpdateCaptain={triggerUpdate}
          />
        ) : null;
      case 'bookings':
        return selectedTbr ? (
          <BookingsPage 
            tbr={selectedTbr} 
            onBack={handleBackToFeed}
            onUpdateBookings={handleUpdateBookings}
          />
        ) : null;
      case 'pending':
        return (
          <PendingRequestsPage 
            requests={pendingRequests} 
            onApprove={handleApproveCancellation} 
            onReject={handleRejectCancellation}
            onViewTBR={handleViewDetails}
          />
        );
      case 'history':
        return <CancellationHistoryPage history={decisionHistory} />;
      default:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Inventory Feed</h2>
                <p className="text-sm text-slate-500">Timeline view based on Arrival Date & Time.</p>
              </div>
              <div className="bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Showing</span>
                <span className="text-lg font-black text-indigo-600">{visibleTbrs.length} Records</span>
              </div>
            </div>

            <div className="space-y-4">
              {visibleTbrs.map(tbr => (
                <TBRCard 
                  key={tbr.id} 
                  tbr={tbr} 
                  onCancel={handleCancelTBR} 
                  onApproveCancellation={handleApproveCancellation}
                  onRejectCancellation={handleRejectCancellation}
                  onAssignCaptain={handleAssignCaptain}
                  onViewDetails={handleViewDetails}
                  onViewBookings={handleViewBookings}
                />
              ))}
              
              {visibleTbrs.length === 0 && (
                <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl py-24 text-center">
                  <i className="fa-solid fa-calendar-xmark text-slate-300 text-5xl mb-4"></i>
                  <h3 className="text-xl font-bold text-slate-800">No Records in Current Window</h3>
                  <p className="text-slate-400 max-w-xs mx-auto mt-2">Try clearing filters or navigating the timeline.</p>
                </div>
              )}

              {!filters.tbrIdSearch && !filters.startDate && !filters.endDate && (
                <TimelineNav currentAnchor={timelineAnchor} onNavigate={handleNavigate} />
              )}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {activeView !== 'details' && activeView !== 'bookings' && (
        <FilterBar 
          filters={filters} 
          onFilterChange={setFilters} 
          pendingCount={alertCount}
          activeView={activeView}
          onViewChange={setActiveView}
        />
      )}

      <main className="flex-1 p-6 lg:p-10 max-w-7xl mx-auto w-full custom-scrollbar overflow-auto">
        {renderContent()}
      </main>

      <footer className="bg-white border-t border-slate-200 p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest flex justify-between px-10">
        <span>© 2024 TrekFlow Platform Architecture</span>
        <span>v3.0.0-LedgerSync</span>
      </footer>
    </div>
  );
};

export default AdminInventory;
