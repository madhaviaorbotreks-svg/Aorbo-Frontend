import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { FiArrowLeft, FiTag, FiPercent, FiDollarSign, FiCalendar, FiCheck, FiX } from 'react-icons/fi';

const CouponAssignments = () => {
    const { trekId } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [trek, setTrek] = useState(null);
    const [assignedCoupons, setAssignedCoupons] = useState([]);
    const [availableCoupons, setAvailableCoupons] = useState([]);
    const [actionLoading, setActionLoading] = useState(null);

    useEffect(() => {
        fetchCoupons();
    }, [trekId]);

    const fetchCoupons = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/vendor/coupons/trek/${trekId}/assigned`);
            setTrek(response.data.data.trek);
            setAssignedCoupons(response.data.data.assigned_coupons);
            setAvailableCoupons(response.data.data.available_coupons);
        } catch (error) {
            console.error('Error fetching coupons:', error);
            alert('Failed to load coupons. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async (couponId) => {
        try {
            setActionLoading(couponId);
            await api.post(`/vendor/coupons/${couponId}/assign`, {
                trek_id: trekId
            });
            await fetchCoupons(); // Refresh
            alert('Coupon assigned successfully!');
        } catch (error) {
            console.error('Error assigning coupon:', error);
            const errorMsg = error.response?.data?.error || 'Failed to assign coupon';
            alert(errorMsg);
        } finally {
            setActionLoading(null);
        }
    };

    const handleUnassign = async (couponId) => {
        if (!confirm('Are you sure you want to unassign this coupon from this trek?')) {
            return;
        }
        
        try {
            setActionLoading(couponId);
            await api.post(`/vendor/coupons/${couponId}/unassign`);
            await fetchCoupons(); // Refresh
            alert('Coupon unassigned successfully!');
        } catch (error) {
            console.error('Error unassigning coupon:', error);
            alert('Failed to unassign coupon');
        } finally {
            setActionLoading(null);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const CouponCard = ({ coupon, isAssigned }) => {
        const isLoading = actionLoading === coupon.id;
        
        return (
            <div className={`border rounded-lg p-4 ${isAssigned ? 'bg-white border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <FiTag className="text-blue-600" />
                            <h3 className="font-bold text-lg">{coupon.code}</h3>
                            {isAssigned && (
                                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                                    Assigned
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{coupon.title}</p>
                        <p className="text-xs text-gray-500">{coupon.description}</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3 text-sm">
                    <div className="flex items-center gap-2">
                        {coupon.discount_type === 'percentage' ? (
                            <FiPercent className="text-purple-600" />
                        ) : (
                            <FiDollarSign className="text-green-600" />
                        )}
                        <span className="font-semibold">
                            {coupon.discount_type === 'percentage' 
                                ? `${coupon.discount_value}% OFF` 
                                : `₹${coupon.discount_value} OFF`}
                        </span>
                    </div>
                    
                    {coupon.min_amount > 0 && (
                        <div className="text-xs text-gray-600">
                            Min: ₹{coupon.min_amount}
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                    <FiCalendar />
                    <span>Valid: {formatDate(coupon.valid_from)} - {formatDate(coupon.valid_until)}</span>
                </div>

                {coupon.max_uses && (
                    <div className="text-xs text-gray-600 mb-3">
                        Usage: {coupon.current_uses} / {coupon.max_uses} ({coupon.usage_percentage?.toFixed(0)}%)
                    </div>
                )}

                <div className="flex gap-2">
                    {isAssigned ? (
                        <button
                            onClick={() => handleUnassign(coupon.id)}
                            disabled={isLoading}
                            className="flex-1 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            <FiX />
                            {isLoading ? 'Unassigning...' : 'Unassign from Trek'}
                        </button>
                    ) : (
                        <button
                            onClick={() => handleAssign(coupon.id)}
                            disabled={isLoading}
                            className="flex-1 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            <FiCheck />
                            {isLoading ? 'Assigning...' : 'Assign to Trek'}
                        </button>
                    )}
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading coupons...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <button
                    onClick={() => navigate('/vendor/treks')}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-4"
                >
                    <FiArrowLeft />
                    Back to Trek Management
                </button>
                
                <h1 className="text-3xl font-bold mb-2">
                    Coupon Management
                </h1>
                {trek && (
                    <div className="text-gray-600">
                        <p className="font-semibold text-lg">{trek.title}</p>
                        {trek.mtr_id && (
                            <p className="text-sm">Trek ID: {trek.mtr_id}</p>
                        )}
                    </div>
                )}
            </div>

            {/* Info Banner */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-blue-900 mb-2">How Coupon Assignment Works:</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                    <li>• <strong>Assigned Coupons:</strong> Only visible to customers booking this specific trek</li>
                    <li>• <strong>Unassigned Coupons:</strong> Available for all your treks (can be assigned to any trek)</li>
                    <li>• <strong>Partner Coupons:</strong> Admin-created coupons distributed to all vendors</li>
                </ul>
            </div>

            {/* Assigned Coupons Section */}
            <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-semibold">
                        Assigned Coupons ({assignedCoupons.length})
                    </h2>
                </div>
                
                {assignedCoupons.length === 0 ? (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
                        <FiTag className="mx-auto text-gray-400 text-4xl mb-3" />
                        <p className="text-gray-600 mb-2">No coupons assigned to this trek yet</p>
                        <p className="text-sm text-gray-500">
                            Assign coupons from the "Available Coupons" section below
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {assignedCoupons.map(coupon => (
                            <CouponCard key={coupon.id} coupon={coupon} isAssigned={true} />
                        ))}
                    </div>
                )}
            </div>

            {/* Available Coupons Section */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-semibold">
                        Available Coupons ({availableCoupons.length})
                    </h2>
                </div>
                
                {availableCoupons.length === 0 ? (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
                        <FiTag className="mx-auto text-gray-400 text-4xl mb-3" />
                        <p className="text-gray-600 mb-2">No coupons available to assign</p>
                        <p className="text-sm text-gray-500">
                            Create new coupons or wait for admin to distribute partner coupons
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {availableCoupons.map(coupon => (
                            <CouponCard key={coupon.id} coupon={coupon} isAssigned={false} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CouponAssignments;
