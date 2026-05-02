import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle, Eye, Calendar, MapPin, User, Tag, AlertCircle } from 'lucide-react';
import { couponApi } from '../../../lib/inventaryServices/apiIndex';

interface PremiumRequest {
  id: number;
  coupon_id: number;
  coupon_code: string;
  coupon_title: string;
  vendor_id: number;
  vendor_name: string;
  requested_changes: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  admin_notes?: string;
  trek_name?: string;
  trek_id?: number;
}

interface PremiumRequestsProps {
  onApprove: (request: PremiumRequest) => void;
  onReject: (request: PremiumRequest) => void;
}

const PremiumRequests: React.FC<PremiumRequestsProps> = ({ onApprove, onReject }) => {
  const [requests, setRequests] = useState<PremiumRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [selectedRequest, setSelectedRequest] = useState<PremiumRequest | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      // Fetch audit logs filtered for premium coupon change requests
      const response = await couponApi.getAll(); // This should be replaced with actual audit log API
      // For now, mock data structure
      const mockRequests: PremiumRequest[] = [];
      setRequests(mockRequests);
    } catch (error) {
      console.error('Error fetching premium requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = (request: PremiumRequest) => {
    setSelectedRequest(request);
    setAdminNotes(request.admin_notes || '');
    setShowReviewModal(true);
  };

  const handleApproveClick = () => {
    if (selectedRequest) {
      onApprove(selectedRequest);
      setShowReviewModal(false);
      fetchRequests();
    }
  };

  const handleRejectClick = () => {
    if (selectedRequest) {
      onReject(selectedRequest);
      setShowReviewModal(false);
      fetchRequests();
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800">
            <Clock size={12} />
            Pending
          </span>
        );
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800">
            <CheckCircle size={12} />
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800">
            <XCircle size={12} />
            Rejected
          </span>
        );
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-800">{status}</span>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredRequests = requests.filter(r => r.status === activeTab);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Premium Coupon Requests</h2>
            <p className="text-sm text-gray-500 mt-1">Review and approve premium vendor coupon change requests</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-500"></span>
            </span>
            {filteredRequests.filter(r => r.status === 'pending').length} Pending
          </div>
        </div>

        {/* Tabs */}
        <div className="flex p-1 bg-gray-100/80 rounded-xl">
          {(['pending', 'approved', 'rejected'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === tab
                  ? 'bg-white text-gray-900 shadow-sm ring-1 ring-black/5'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)} ({requests.filter(r => r.status === tab).length})
            </button>
          ))}
        </div>
      </div>

      {/* Requests List */}
      <div className="flex-1 overflow-auto">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
          </div>
        ) : filteredRequests.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {filteredRequests.map((request) => (
              <div key={request.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-sm">
                        {request.vendor_name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{request.vendor_name}</h3>
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          <Calendar size={12} />
                          {formatDate(request.created_at)}
                        </p>
                      </div>
                    </div>
                  </div>
                  {getStatusBadge(request.status)}
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Coupon Code</p>
                      <p className="font-mono font-bold text-sm text-gray-900">{request.coupon_code}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Coupon Title</p>
                      <p className="font-medium text-sm text-gray-900">{request.coupon_title}</p>
                    </div>
                  </div>
                  {request.trek_name && (
                    <div className="flex items-center gap-2 text-sm text-blue-600 mb-3">
                      <MapPin size={14} />
                      <span className="font-medium">{request.trek_name}</span>
                    </div>
                  )}
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Requested Changes</p>
                    <p className="text-sm text-gray-700">{request.requested_changes}</p>
                  </div>
                  {request.reason && (
                    <div className="mt-3">
                      <p className="text-xs text-gray-500 mb-1">Reason</p>
                      <p className="text-sm text-gray-700">{request.reason}</p>
                    </div>
                  )}
                </div>

                {request.admin_notes && (
                  <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-4">
                    <p className="text-xs font-bold text-blue-900 mb-1">Admin Notes</p>
                    <p className="text-sm text-blue-700">{request.admin_notes}</p>
                  </div>
                )}

                {request.status === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReview(request)}
                      className="flex-1 flex items-center justify-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-black transition-colors"
                    >
                      <CheckCircle size={16} />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReview(request)}
                      className="flex-1 flex items-center justify-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-600 transition-colors"
                    >
                      <XCircle size={16} />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <AlertCircle size={32} className="text-gray-300" />
            </div>
            <p className="text-sm font-bold text-gray-900">No {activeTab} requests</p>
            <p className="text-xs mt-1 text-gray-500">There are no {activeTab} premium coupon requests at this time.</p>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {showReviewModal && selectedRequest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">Review Request</h3>
              <p className="text-sm text-gray-500 mt-1">Review and respond to this premium coupon change request</p>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Vendor</p>
                    <p className="font-medium text-sm">{selectedRequest.vendor_name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Coupon Code</p>
                    <p className="font-mono font-bold text-sm">{selectedRequest.coupon_code}</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Admin Notes</label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={4}
                  placeholder="Add notes about your decision..."
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 flex gap-3">
              <button
                onClick={() => setShowReviewModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectClick}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-semibold hover:bg-red-600 transition-colors"
              >
                Reject
              </button>
              <button
                onClick={handleApproveClick}
                className="flex-1 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-black transition-colors"
              >
                Approve
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PremiumRequests;
