
import React, { useState, useMemo } from 'react';
import { Vendor, Coupon, PremiumTier } from  '../../../../Type/vendorManagementTypes';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { EyeIcon } from '../icons';
import { ToastType } from '../ui/Toast';

interface CouponsSectionProps {
    vendor: Vendor;
    onUpdate: (vendor: Vendor) => void;
    showToast: (message: string, type?: ToastType) => void;
}

export const CouponsSection: React.FC<CouponsSectionProps> = ({ vendor, onUpdate, showToast }) => {
    const [activeTab, setActiveTab] = useState<'running' | 'expired'>('running');
    const { coupons } = vendor;

    // Summary Box Calculations
    const totalCoupons = coupons?.length;
    const usersAttracted = coupons?.reduce((sum, c) => sum + c.usersAttracted, 0);
    const availableCount = coupons?.filter(c => c.status === 'Active').length;
    const expiredCount = coupons?.filter(c => c.status === 'Expired').length;

    // Tier based limits
    const getTrekLimit = (tier: PremiumTier) => {
        switch (tier) {
            case PremiumTier.Platinum: return 9;
            case PremiumTier.Gold: return 7;
            default: return 5;
        }
    };
    const trekLimit = getTrekLimit(vendor.premiumTier);

    const filteredCoupons = useMemo(() => {
        if (activeTab === 'running') {
            return coupons?.filter(c => c.status === 'Active');
        } else {
            return coupons?.filter(c => c.status === 'Expired');
        }
    }, [coupons, activeTab]);

    return (
        <div className="space-y-6 pb-12">
            {/* Header Summary Boxes */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-white border-l-4 border-l-indigo-500 shadow-sm">
                    <CardContent className="p-4">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Coupons</p>
                        <p className="text-2xl font-black text-slate-800">{totalCoupons}</p>
                    </CardContent>
                </Card>
                <Card className="bg-white border-l-4 border-l-teal-500 shadow-sm">
                    <CardContent className="p-4">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Users Attracted</p>
                        <p className="text-2xl font-black text-slate-800">{usersAttracted?.toLocaleString()}</p>
                    </CardContent>
                </Card>
                <Card className="bg-white border-l-4 border-l-emerald-500 shadow-sm">
                    <CardContent className="p-4">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Available</p>
                        <p className="text-2xl font-black text-emerald-600">{availableCount}</p>
                    </CardContent>
                </Card>
                <Card className="bg-white border-l-4 border-l-rose-500 shadow-sm">
                    <CardContent className="p-4">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Expired</p>
                        <p className="text-2xl font-black text-rose-600">{expiredCount}</p>
                    </CardContent>
                </Card>
            </div>

            {/* Coupons Navigation */}
            <div className="space-y-4">
                <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl w-fit">
                    <button 
                        onClick={() => setActiveTab('running')} 
                        className={`px-6 py-2.5 font-bold text-xs rounded-lg transition-all ${activeTab === 'running' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                        ACTIVE / RUNNING
                    </button>
                    <button 
                        onClick={() => setActiveTab('expired')} 
                        className={`px-6 py-2.5 font-bold text-xs rounded-lg transition-all ${activeTab === 'expired' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                        EXPIRED
                    </button>
                </div>

                <Card>
                    <CardHeader className="flex justify-between items-center">
                        <CardTitle className="text-sm font-black uppercase tracking-wider text-slate-800">
                            Coupons Performance Log
                        </CardTitle>
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            {vendor.premiumTier} Tier Limit: {trekLimit} Treks per Coupon
                        </div>
                    </CardHeader>
                    <CardContent className="px-0 pt-0">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-50/50">
                                    <tr>
                                        {['Coupon Details', 'Description', 'Type', 'Start Date & Time', 'Expiry Date & Time', 'Users Attracted', 'Assigned Treks', 'Action'].map(h => (
                                            <th key={h} className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-100">
                                    {filteredCoupons?.map((coupon) => (
                                        <tr key={coupon.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="text-xs font-black text-indigo-600 font-mono">{coupon.code}</div>
                                                <div className="text-[10px] text-slate-400 mt-0.5">Created: {coupon.creationDate}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-[11px] text-slate-500 italic max-w-xs leading-relaxed">{coupon.description}</p>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <Badge className="bg-slate-100 text-slate-700 text-[9px] uppercase font-black">
                                                    {coupon.type} ({coupon.type === 'Percentage' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`})
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600 font-medium">
                                                {coupon.startDate}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600 font-medium">
                                                {coupon.expiryDate}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-slate-800">
                                                {coupon.usersAttracted.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-wrap gap-1 max-w-[200px]">
                                                    {coupon.assignedTbrIds.length > 0 ? coupon.assignedTbrIds.map(tbr => (
                                                        <span key={tbr} className="px-1.5 py-0.5 bg-indigo-50 text-indigo-600 font-mono text-[9px] font-bold rounded border border-indigo-100">{tbr}</span>
                                                    )) : <span className="text-[9px] text-slate-300 italic font-bold">Unassigned</span>}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                {(activeTab === 'running' || (activeTab === 'expired' && coupon.assignedTbrIds.length > 0)) && (
                                                    <button 
                                                        onClick={() => console.log('Ideal behavior: Navigating to Coupon Management for code', coupon.code)}
                                                        className="p-2 text-slate-300 hover:text-indigo-600 transition-colors"
                                                        title="Manage Coupon"
                                                    >
                                                        <EyeIcon className="h-5 w-5" />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {filteredCoupons?.length === 0 && (
                                <div className="py-20 text-center text-slate-300 font-black uppercase tracking-widest text-xs">
                                    No coupons found in this category
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};
