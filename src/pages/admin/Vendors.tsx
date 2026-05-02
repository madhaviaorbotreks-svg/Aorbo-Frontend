import React, { useState } from 'react';
import { Operator, ActionType, ApplicationStatus } from '../../../types';
import OperatorDetailModal from './components/OperatorDetailModal';
import ActionModal from './components/ActionModal';
import Avatar from './components/Avatar';
import SkeletonLoader from './components/SkeletonLoader';
import AuditLogsTab from './components/AuditLogsTab';
import { useDashboardLogic, Tab } from './hooks/useDashboardLogic';
import { Users, Eye, Search, RefreshCw, XCircle, UserCheck, ClipboardList, Verified } from 'lucide-react';

const AdminVendors = () => {
  // Use Custom Hook for all Logic
  const {
    activeTab, setActiveTab,
    loading,
    filteredOperators,
    groupedLogs, stats, uniqueAdmins, logFilters, setLogFilters,
    handleAction, refetch,
    // BUG FIX #7: Destructure pagination state and controls
    currentPage, setCurrentPage, itemsPerPage, setItemsPerPage, pagination,
    // BUG FIX #8.3: Destructure tab counts
    tabCounts, fetchAllTabCounts
  } = useDashboardLogic();

  // Local Modal State
  const [localSearch, setLocalSearch] = useState('');
  const [selectedOperator, setSelectedOperator] = useState<Operator | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [actionModal, setActionModal] = useState<{
    isOpen: boolean;
    type: ActionType | null;
    operator: Operator | null;
  }>({ isOpen: false, type: null, operator: null });

  // Handlers
  const handleOpenDetail = (operator: Operator): void => {
    setSelectedOperator(operator);
    setIsDetailModalOpen(true);
  };

  const handleOpenAction = (type: ActionType, operator: Operator): void => {
    setIsDetailModalOpen(false);
    setActionModal({ isOpen: true, type, operator });
  };

  const onConfirmAction = async (payload: any): Promise<void> => {
    if (!actionModal.operator || !actionModal.type) return;
    const success = await handleAction(actionModal.operator.userId, actionModal.type, payload);
    setActionModal({ isOpen: false, type: null, operator: null });
    if (success) { 
      await refetch();
      // BUG FIX #8.3: Refresh tab counts after action
      await fetchAllTabCounts();
    }
  };

  const closeActionModal = async () => {
    setActionModal({ isOpen: false, type: null, operator: null });
    await refetch();
  };
  // UI Components helpers
  const renderContactInfo = (op: Operator) => (
    <div className="max-w-[180px]">
      <div className="text-sm font-bold text-gray-800">{op.phone}</div>
      <div className="text-xs text-gray-500 font-medium truncate" title={op.email}>{op.email}</div>
    </div>
  );

  const ActionButton = ({ onClick }: { onClick: () => void }) => (
    <button 
      onClick={onClick}
      className="inline-flex items-center justify-center px-4 py-1.5 bg-white border border-gray-300 text-gray-700 text-xs font-bold uppercase tracking-wider rounded-md hover:bg-gray-50 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm"
    >
      <Eye className="w-3.5 h-3.5 mr-3" /> Open
    </button>
  );

  const TabButton = ({ id, label, icon: Icon, activeColorClass, count }: {
    id: string;
    label: string;
    icon: React.ComponentType<any>;
    activeColorClass: string;
    count: number;
  }) => {
    const isActive = activeTab === id;
    return (
      <button
        onClick={() => setActiveTab(id as Tab)}
        className={`relative flex items-center px-6 py-4 text-sm font-bold transition-all duration-200 border-b-2 whitespace-nowrap
          ${isActive ? `${activeColorClass} bg-gray-50` : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
      >
        <Icon className={`w-4 h-4 mr-2.5 ${isActive ? '' : 'text-gray-400'}`} />
        <span>{label}</span>
        {count > 0 && (
          <span className={`ml-2.5 text-[10px] px-2 py-0.5 rounded-full ${isActive ? 'bg-white shadow-sm border border-gray-100' : 'bg-gray-200 text-gray-600'}`}>
            {count}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-100 font-sans text-gray-900">
      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative bg-gray-100">       
        {/* Header & Tabs */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
           <div className="px-4 md:px-8 pt-5 pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-gray-900">Operator Applications</h1>
                <p className="text-sm text-gray-500 mt-1 mb-4">Manage onboarding, verifications, and profile updates.</p>
              </div>

               <div className="relative group w-full md:w-auto mb-4 md:mb-0">
                 <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                   <Search className="h-4 w-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                 </div>
                 <input
                   type="text"
                   placeholder={activeTab === 'AUDIT_LOGS' ? "Search activity..." : "Search operators..."}
                   className="block w-full md:w-64 pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                   value={localSearch}
                   onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLocalSearch(e.target.value)}
                 />
               </div>
           </div>

           <div className="flex px-4 border-t border-gray-100 overflow-x-auto scrollbar-hide">
             {/* BUG FIX #8.3: Use pre-calculated tabCounts instead of filteredOperators.length */}
             <TabButton id="NEW" label="New Applications" icon={Users} activeColorClass="text-blue-600 border-blue-600" count={tabCounts.NEW} />
             <TabButton id="REVERIFICATION" label="Re-verification" icon={RefreshCw} activeColorClass="text-amber-600 border-amber-600" count={tabCounts.REVERIFICATION} />
             <TabButton id="KYC_UPDATES" label="KYC Updates" icon={UserCheck} activeColorClass="text-teal-600 border-teal-600" count={tabCounts.KYC_UPDATES} />
             <TabButton id="REJECTIONS" label="Rejections" icon={XCircle} activeColorClass="text-red-600 border-red-600" count={tabCounts.REJECTIONS} />
             <TabButton id="AUDIT_LOGS" label="Audit Logs" icon={ClipboardList} activeColorClass="text-indigo-600 border-indigo-600" count={tabCounts.AUDIT_LOGS} />
             <TabButton id="VERIFICATION" label="Verification" icon={Verified} activeColorClass="text-amber-600 border-amber-600" count={tabCounts.VERIFICATION} />
           </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-100">
          <div className="max-w-[1600px] mx-auto animate-in fade-in duration-300">
            {loading ? (
                activeTab === 'AUDIT_LOGS' 
                  ? <div className="space-y-6"><SkeletonLoader type="summary" /><SkeletonLoader type="table" count={8} /></div> 
                  : <SkeletonLoader type="table" count={8} />
            ) : (
                <>
                {activeTab === 'AUDIT_LOGS' && (
                  <AuditLogsTab 
                    stats={stats} 
                    groupedLogs={groupedLogs} 
                    logFilters={logFilters} 
                    setLogFilters={setLogFilters} 
                    uniqueAdmins={uniqueAdmins} 
                    searchTerm={localSearch}
                  />
                )}
                
                {/* Tables for Operators */}
                {activeTab !== 'AUDIT_LOGS' && (
                   <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                      {/* RENDER LOGIC MOVED HERE, BUT IDEALLY SHOULD BE IN OperatorListTab.tsx */}
                      {/* Keeping table markup here to avoid creating 5 more files in this specific turn, but clean enough due to data abstraction */}
                      <table className="w-full divide-y divide-gray-200">
                        <thead className={`
                          ${activeTab === 'NEW' ? 'bg-gray-50' : 
                            activeTab === 'REVERIFICATION' ? 'bg-amber-50' :
                            activeTab === 'KYC_UPDATES' ? 'bg-teal-50' : 'bg-red-50'}
                        `}>
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Operator</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider hidden md:table-cell">Business</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider hidden md:table-cell">Details</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider hidden md:table-cell">Status Info</th>
                            {/* {activeTab == 'REVERIFICATION' &&
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider hidden md:table-cell">Reason</th>} */}
                            {activeTab != 'VERIFICATION' && 
                            <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Action</th>
                            }
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                          {filteredOperators
                            .filter((op) => {
                              if (!localSearch.trim()) return true;
                              const term = localSearch.toLowerCase();
                              return (
                                op.operatorName?.toLowerCase().includes(term) ||
                                op.businessName?.toLowerCase().includes(term) ||
                                op.email?.toLowerCase().includes(term) ||
                                op.phone?.toLowerCase().includes(term) ||
                                op.businessType?.toLowerCase().includes(term)
                              );
                            })
                            .map((op) => (
                            <tr key={op.id} className="hover:bg-gray-50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                    <Avatar name={op.operatorName} src={op.businessLogo} size="md" className="mr-3 flex-shrink-0" />
                                    <div>
                                        <div className="text-sm font-bold text-gray-900">{op.operatorName}</div>
                                        <div className="text-xs text-gray-500">{op.businessType}</div>
                                        <div className="md:hidden text-xs text-gray-400 mt-1 truncate max-w-[120px]" title={op.businessName}>{op.businessName}</div>
                                    </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-700 font-medium hidden md:table-cell whitespace-normal break-words max-w-[200px]">{op.businessName}</td>
                              <td className="px-6 py-4 whitespace-nowrap hidden md:table-cell">
                                {activeTab === 'KYC_UPDATES' ? `Req: ${new Date(op.submissionDate).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}` : renderContactInfo(op)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell">
                                 {activeTab === 'REVERIFICATION' && op.status === ApplicationStatus.REVERIFICATION_PENDING && (
                                    <span className="text-gray-400 italic">Pending User Action</span>
                                 )}
                                 {activeTab === 'REVERIFICATION' && op.status === ApplicationStatus.REVERIFICATION_UPDATED && (
                                    <span className="text-amber-600 font-bold">Updated:{new Date(op.submissionDate).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}</span>
                                 )}
                                 {activeTab === 'REVERIFICATION' && op.status === ApplicationStatus.REVERIFICATION && (
                                    <span className="text-amber-600 font-bold">Updated:{new Date(op.submissionDate).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}</span>
                                 )}
                                 {activeTab === 'NEW' && new Date(op.submissionDate).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}
                                 {activeTab === 'REJECTIONS' && <span className="text-red-600 font-medium">{new Date(op.submissionDate).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}</span>}
                                 {activeTab === 'KYC_UPDATES' && (
                                    <span className="text-amber-600 font-bold">Updated:{new Date(op.submissionDate).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}</span>
                                 )}
                                {activeTab === 'VERIFICATION' && (
                                  <span className="text-amber-600 font-bold">
                                    Updated: {new Date(op.updatedAt).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}
                                  </span>
                                 )}
                              </td>
                              {/* {activeTab === 'REVERIFICATION' && <td><span className="text-gray-400 italic">{op?.status_reason || "NA"}</span></td>} */}
                              {activeTab != 'VERIFICATION' &&
                              <td className="px-6 py-4 whitespace-nowrap text-right">
                                {/* BUGFIX [AV-21]: Removed [Simulate Update] debug button. */}
                                {activeTab === 'REVERIFICATION' && op.status === ApplicationStatus.REVERIFICATION_PENDING ? (
                                   <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">Awaiting Vendor Update</span>
                                ) : (
                                   <ActionButton onClick={() => handleOpenDetail(op)} />
                                )}
                              </td>}
                            </tr>
                          ))}
                          {filteredOperators.length === 0 && (
                            <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400">No records found.</td></tr>
                          )}
                        </tbody>
                      </table>
                      
                      {/* BUG FIX #7: Pagination Controls */}
                      {pagination.total_pages > 1 && (
                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <span>Showing</span>
                            <select
                              value={itemsPerPage}
                              onChange={(e) => setItemsPerPage(Number(e.target.value))}
                              className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                              <option value={10}>10</option>
                              <option value={25}>25</option>
                              <option value={50}>50</option>
                              <option value={100}>100</option>
                            </select>
                            <span>of {pagination.total_count} results</span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setCurrentPage(1)}
                              disabled={!pagination.has_prev}
                              className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              First
                            </button>
                            <button
                              onClick={() => setCurrentPage(currentPage - 1)}
                              disabled={!pagination.has_prev}
                              className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Previous
                            </button>
                            
                            <span className="px-3 py-1 text-sm text-gray-700">
                              Page {pagination.current_page} of {pagination.total_pages}
                            </span>
                            
                            <button
                              onClick={() => setCurrentPage(currentPage + 1)}
                              disabled={!pagination.has_next}
                              className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Next
                            </button>
                            <button
                              onClick={() => setCurrentPage(pagination.total_pages)}
                              disabled={!pagination.has_next}
                              className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Last
                            </button>
                          </div>
                        </div>
                      )}
                   </div>
                )}
                </>
            )}
          </div>
        </div>
      </main>

      <OperatorDetailModal 
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        operator={selectedOperator}
        onAction={handleOpenAction}
      />

      <ActionModal
        isOpen={actionModal.isOpen}
        onClose={closeActionModal}
        actionType={actionModal.type}
        operator={actionModal.operator}
        onConfirm={onConfirmAction}
      />
    </div>
  );
};

export default AdminVendors;
