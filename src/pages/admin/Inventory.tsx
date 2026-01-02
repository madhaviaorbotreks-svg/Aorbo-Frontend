import React, { useState } from 'react';
import { VendorRequest, AuditEntry, Trek } from '../../Type/inventoryTypes';
import { MOCK_TREKS, MOCK_REQUESTS, MOCK_AUDIT_LOGS } from './Inventory/inventoryData';
import InventoryFeed from './Inventory/InventoryFeed';
import Requests from './Inventory/Requests';
import AuditLog from './Inventory/AuditLog';
import BookingsFinancials from './Inventory/BookingsFinancials';
import TrekDetails from './Inventory/TrekDetails';

type Tab = 'inventory' | 'requests' | 'audit' | 'financials' | 'trek-details';

const AdminInventory = () => {
  const [activeTab, setActiveTab] = useState<Tab>('inventory');
  const [selectedTbrId, setSelectedTbrId] = useState<string | null>(null);
  const [pendingRequests, setPendingRequests] = useState<VendorRequest[]>(MOCK_REQUESTS);
  const [decisionHistory, setDecisionHistory] = useState<VendorRequest[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(MOCK_AUDIT_LOGS);

  const handleOpenFinancials = (tbrId: string) => {
    setSelectedTbrId(tbrId);
    setActiveTab('financials');
  };

  const handleOpenTrekDetails = (tbrId: string) => {
    setSelectedTbrId(tbrId);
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
        at: new Date().toLocaleString()
      }
    };

    setDecisionHistory([decision, ...decisionHistory]);
    setPendingRequests(pendingRequests.filter(r => r.id !== requestId));
    
    // Log to Audit
    const audit: AuditEntry = {
      id: `AUD-${Date.now()}`,
      actionTime: new Date().toLocaleString(),
      performer: { name: 'Admin User', id: 'ADMIN-001' },
      tbr: { id: req.tbrId, name: req.serviceName },
      action: `Approved Request: ${req.type}`,
      reason: 'Standard approval procedure followed.'
    };
    setAuditLogs([audit, ...auditLogs]);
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
        at: new Date().toLocaleString()
      }
    };

    setDecisionHistory([decision, ...decisionHistory]);
    setPendingRequests(pendingRequests.filter(r => r.id !== requestId));

    // Log to Audit
    const audit: AuditEntry = {
      id: `AUD-${Date.now()}`,
      actionTime: new Date().toLocaleString(),
      performer: { name: 'Admin User', id: 'ADMIN-001' },
      tbr: { id: req.tbrId, name: req.serviceName },
      action: `Rejected Request: ${req.type}`,
      reason: 'Rejected due to incomplete documentation or timing constraints.'
    };
    setAuditLogs([audit, ...auditLogs]);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <h1 className="text-xl font-bold text-indigo-600 flex items-center cursor-pointer" onClick={() => setActiveTab('inventory')}>
                <i className="fas fa-compass mr-2"></i>
                Trek Inventory
              </h1>
              <nav className="flex space-x-4">
                <button
                  onClick={() => setActiveTab('inventory')}
                  className={`px-3 py-2 text-sm font-medium rounded-md transition ${activeTab === 'inventory' || activeTab === 'financials' || activeTab === 'trek-details' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}
                >
                  Inventory Feed
                </button>
                <button
                  onClick={() => setActiveTab('requests')}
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
                  onClick={() => setActiveTab('audit')}
                  className={`px-3 py-2 text-sm font-medium rounded-md transition ${activeTab === 'audit' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}
                >
                  Audit Log
                </button>
              </nav>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {activeTab === 'inventory' && (
          <InventoryFeed onOpenFinancials={handleOpenFinancials} onOpenDetails={handleOpenTrekDetails} />
        )}
        {activeTab === 'trek-details' && selectedTbrId && (
          <TrekDetails 
            tbrId={selectedTbrId} 
            onBack={() => setActiveTab('inventory')} 
            onOpenTrek={handleOpenTrekDetails}
          />
        )}
        {activeTab === 'financials' && selectedTbrId && (
          <BookingsFinancials 
            tbrId={selectedTbrId} 
            onBack={() => setActiveTab('inventory')} 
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
      </main>
    </div>
  );
};

export default AdminInventory;
