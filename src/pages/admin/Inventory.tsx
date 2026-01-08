import React, { useEffect, useState, useCallback } from 'react';
import { VendorRequest, AuditEntry, Trek, Filters, PaginationState } from '../../Type/inventoryTypes';
import { MOCK_TREKS, MOCK_REQUESTS, MOCK_AUDIT_LOGS } from './Inventory/inventoryData';
import InventoryFeed from './Inventory/InventoryFeed';
import Requests from './Inventory/Requests';
import AuditLog from './Inventory/AuditLog';
import BookingsFinancials from './Inventory/BookingsFinancials';
import TrekDetails from './Inventory/TrekDetails';
import { fetchTrekList } from '../../lib/inventoryService';

type Tab = 'inventory' | 'requests' | 'audit' | 'financials' | 'trek-details';

const AdminInventory = () => {
  const [activeTab, setActiveTab] = useState<Tab>('inventory');
  const [selectedTbrId, setSelectedTbrId] = useState<string | null>(null);
  const [selectedTrek, setSelectedTrek] = useState<any>(null);
  const [pendingRequests, setPendingRequests] = useState<VendorRequest[]>(MOCK_REQUESTS);
  const [decisionHistory, setDecisionHistory] = useState<VendorRequest[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(MOCK_AUDIT_LOGS);
  
  // State for inventory data
  const [treks, setTreks] = useState<Trek[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // State for pagination and filters
  const [pagination, setPagination] = useState<PaginationState>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  
  const [filters, setFilters] = useState<Filters>({
    destination_id: '',
    vendor_name: '',
    status: '',
    date_from: '',
    date_to: '',
    search: '',
  });

  // Load treks with pagination and filters
  const loadTreks = useCallback(async () => {
    if (activeTab !== 'inventory') return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      // Build query params
      const params: Record<string, any> = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      };
      
      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === undefined) {
          delete params[key];
        }
      });
      
      const response = await fetchTrekList(params);    
      // Assuming the API returns data in this format
      setTreks(response.data || response);
      
      // Update pagination from API response if available
      if (response.pagination) {
        setPagination({
          page: response.pagination.page || pagination.page,
          limit: response.pagination.limit || pagination.limit,
          total: response.pagination.total || response.total || 0,
          totalPages: response.pagination.totalPages || 
                     Math.ceil((response.pagination.total || response.total || 0) / pagination.limit),
        });
      }
    } catch (err) {
      console.error('Failed to load treks:', err);
      setError(err instanceof Error ? err.message : 'Failed to load inventory data');
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, pagination.page, pagination.limit, filters]);

  // Load treks when activeTab, pagination, or filters change
  useEffect(() => {
    loadTreks();
  }, [loadTreks]);

  // Handle pagination change
  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  // Handle limit change
  const handleLimitChange = (newLimit: number) => {
    setPagination(prev => ({ 
      ...prev, 
      limit: newLimit, 
      page: 1 // Reset to first page when limit changes
    }));
  };

  // Handle filter change
  const handleFilterChange = (newFilters: Partial<Filters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page when filters change
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      destination_id: '',
      vendor_name: '',
      status: '',
      date_from: '',
      date_to: '',
      search: '',
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleOpenFinancials = (trek: any) => {
    setSelectedTrek(trek);
    setSelectedTbrId(trek);
    setActiveTab('financials');
  };

  const handleOpenTrekDetails = (trek: any) => {
    setSelectedTrek(trek);
    setSelectedTbrId(trek);
    setActiveTab('trek-details');
  };

  const handleApproveRequest = (requestId: string) => {
    const req = pendingRequests.find(r => r.id === requestId);
    if (!req) return;
    
    const decision: VendorRequest = {
      ...req,
      actionStatus: 'Approved',
      performedBy: {
        name: 'Admin User',
        id: 'ADMIN-001',
        at: new Date().toISOString()
      }
    };

    setDecisionHistory(prev => [decision, ...prev]);
    setPendingRequests(prev => prev.filter(r => r.id !== requestId));
    
    // Log to Audit
    const audit: AuditEntry = {
      id: `AUD-${Date.now()}`,
      actionTime: new Date().toISOString(),
      performer: { name: 'Admin User', id: 'ADMIN-001' },
      tbr: { id: req.tbrId, name: req.serviceName },
      action: `Approved Request: ${req.type}`,
      reason: 'Standard approval procedure followed.'
    };
    setAuditLogs(prev => [audit, ...prev]);
  };

  const handleRejectRequest = (requestId: string) => {
    const req = pendingRequests.find(r => r.id === requestId);
    if (!req) return;
    
    const decision: VendorRequest = {
      ...req,
      actionStatus: 'Rejected',
      performedBy: {
        name: 'Admin User',
        id: 'ADMIN-001',
        at: new Date().toISOString()
      }
    };

    setDecisionHistory(prev => [decision, ...prev]);
    setPendingRequests(prev => prev.filter(r => r.id !== requestId));

    // Log to Audit
    const audit: AuditEntry = {
      id: `AUD-${Date.now()}`,
      actionTime: new Date().toISOString(),
      performer: { name: 'Admin User', id: 'ADMIN-001' },
      tbr: { id: req.tbrId, name: req.serviceName },
      action: `Rejected Request: ${req.type}`,
      reason: 'Rejected due to incomplete documentation or timing constraints.'
    };
    setAuditLogs(prev => [audit, ...prev]);
  };

  // Navigation handler
  const handleTabChange = (tab: Tab) => {
    // Clear selected TBR when switching tabs (except for inventory which is default)
    if (tab !== 'financials' && tab !== 'trek-details') {
      setSelectedTbrId(null);
    }
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <h1 className="text-xl font-bold text-indigo-600 flex items-center cursor-pointer" onClick={() => handleTabChange('inventory')}>
                <i className="fas fa-compass mr-2"></i>
                Trek Inventory
              </h1>
              <nav className="flex space-x-4">
                <button
                  onClick={() => handleTabChange('inventory')}
                  className={`px-3 py-2 text-sm font-medium rounded-md transition ${activeTab === 'inventory' || activeTab === 'financials' || activeTab === 'trek-details' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}
                >
                  Inventory Feed
                </button>
                <button
                  onClick={() => handleTabChange('requests')}
                  className={`px-3 py-2 text-sm font-medium rounded-md transition flex items-center ${activeTab === 'requests' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}
                >
                  Requests
                  {pendingRequests.length > 0 && (
                    <span className="ml-2 px-2 py-0.5 text-xs bg-red-500 text-white rounded-full">
                      {pendingRequests.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => handleTabChange('audit')}
                  className={`px-3 py-2 text-sm font-medium rounded-md transition ${activeTab === 'audit' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}
                >
                  Audit Log
                </button>
              </nav>
            </div>
          </div>
        </div>
      </header>

      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            <p className="text-sm">{error}</p>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {isLoading && activeTab === 'inventory' ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : (
          <>
            {activeTab === 'inventory' && (
              <InventoryFeed 
                treks={treks}
                pagination={pagination}
                filters={filters}
                onOpenFinancials={handleOpenFinancials} 
                onOpenDetails={handleOpenTrekDetails}
                onPageChange={handlePageChange}
                onLimitChange={handleLimitChange}
                onFilterChange={handleFilterChange}
                onClearFilters={clearFilters}
                isLoading={isLoading}
              />
            )}
            {activeTab === 'trek-details' && selectedTbrId && (
              <TrekDetails 
                trek={selectedTrek}
                onBack={() => handleTabChange('inventory')} 
                onOpenTrek={handleOpenTrekDetails}
              />
            )}
            {activeTab === 'financials' && selectedTbrId && (
              <BookingsFinancials 
                tbrId={selectedTbrId} 
                onBack={() => handleTabChange('inventory')} 
              />
            )}
            {activeTab === 'requests' && (
              <Requests 
                pendingRequests={pendingRequests}
                decisionHistory={decisionHistory}
                onApprove={handleApproveRequest}
                onReject={handleRejectRequest}
              />
            )}
            {activeTab === 'audit' && (
              <AuditLog logs={auditLogs} />
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default AdminInventory;