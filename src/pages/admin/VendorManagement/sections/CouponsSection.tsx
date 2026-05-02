/*
 * [KIRO FIX SUMMARY]
 * File: frontend/src/pages/admin/VendorManagement/sections/CouponsSection.tsx
 * Issue: On mount, fetchCouponsList was called with status='inactive' but the default
 *        active tab is 'active', so the active tab always rendered empty. Tab buttons
 *        also only updated UI state without re-fetching data for the new tab.
 * Fix: Changed initial fetch to use 'active' status to match the default tab.
 *      Tab click handlers now call fetchCouponsList with the correct status.
 * Changed lines: useEffect initial fetch, three tab onClick handlers
 */

import React, { useState, useMemo, useEffect } from 'react';
import { Vendor, Coupon, PremiumTier, VendorInfo } from  '../../../../Type/vendorManagementTypes';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { EyeIcon } from '../icons';
import { ToastType } from '../ui/Toast';
import { apiVendorManagement } from '../../../../lib/vendorManaService';

interface CouponsSectionProps {
    userId:any;
    vendor: Vendor;
    onUpdate: (vendor: Vendor) => void;
    showToast: (message: string, type?: ToastType) => void;
}

export const CouponsSection: React.FC<CouponsSectionProps> = ({ userId, vendor, onUpdate, showToast }) => {
    const [coupons, setCoupons] = useState<any[]>([]);
    const [vendorInfo, setVendorInfo] = useState<VendorInfo>({  vendor_id: "", total_coupons: 0, active_coupons: 0,
      inactive_coupons: 0, expired_coupons: 0, pending_coupons: 0, approved_coupons: 0, rejected_coupons: 0,});
// vendor_info
     useEffect(() => {
        if (userId) {
            // [KIRO FIX] Was fetching 'inactive' status on mount but the default tab is 'active',
            // causing the active tab to always show empty. Now fetches 'active' to match the default tab.
            fetchCouponsList(userId, 'active');
        }
    }, [userId]);


    const fetchCouponsList= async(vendorId:string, status:string)=>{
            const queryParams = { vendorId,status };
            const response = await apiVendorManagement.couponList(queryParams);
            if(response?.success){
                setVendorInfo(response?.vendor_info);
                setCoupons(response?.data|| []);
            };
    };

    const [activeTab, setActiveTab] = useState<'inactive' |'active' | 'expired'>('active');

    // Tier based limits
    const getTrekLimit = (tier: PremiumTier) => {
        switch (tier) {
            case PremiumTier.Platinum: return 9;
            case PremiumTier.Gold: return 7;
            default: return 5;
        }
    };
    const trekLimit = getTrekLimit(vendor.premiumTier);

    return (
        <div className="space-y-6 pb-12">
            {/* Header Summary Boxes */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-white border-l-4 border-l-indigo-500 shadow-sm">
                    <CardContent className="p-4">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Coupons</p>
                        <p className="text-2xl font-black text-slate-800">{vendorInfo?.total_coupons}</p>
                    </CardContent>
                </Card>
                <Card className="bg-white border-l-4 border-l-teal-500 shadow-sm">
                    <CardContent className="p-4">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Approved Coupons</p>
                        <p className="text-2xl font-black text-slate-800">{vendorInfo?.approved_coupons}</p>
                    </CardContent>
                </Card>
                <Card className="bg-white border-l-4 border-l-emerald-500 shadow-sm">
                    <CardContent className="p-4">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Available</p>
                        <p className="text-2xl font-black text-emerald-600">{vendorInfo?.active_coupons}</p>
                    </CardContent>
                </Card>
                <Card className="bg-white border-l-4 border-l-rose-500 shadow-sm">
                    <CardContent className="p-4">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Expired</p>
                        <p className="text-2xl font-black text-rose-600">{vendorInfo?.expired_coupons}</p>
                    </CardContent>
                </Card>
            </div>

            {/* Coupons Navigation */}
            <div className="space-y-4">
                <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl w-fit">
                    <button 
                        // [KIRO FIX] Tab clicks now re-fetch with the correct status so switching tabs loads the right data
                        onClick={() => { setActiveTab('active'); fetchCouponsList(userId, 'active'); }} 
                        className={`px-6 py-2.5 font-bold text-xs rounded-lg transition-all ${activeTab === 'active' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                        ACTIVE / RUNNING
                    </button>
                    <button 
                        onClick={() => { setActiveTab('inactive'); fetchCouponsList(userId, 'inactive'); }} 
                        className={`px-6 py-2.5 font-bold text-xs rounded-lg transition-all ${activeTab === 'inactive' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                       INACTIVE
                    </button>
                    <button 
                        onClick={() => { setActiveTab('expired'); fetchCouponsList(userId, 'expired'); }} 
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
                                        {['Coupon Details', 'Description', 'Type', 'Start Date & Time', 'Expiry Date & Time', 'Users Attracted', 'Assigned Treks'].map(h => (
                                            <th key={h} className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-100">
                                    {coupons?.map((coupon) => (
                                        <tr key={coupon.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="text-xs font-black text-indigo-600 font-mono">{coupon.title}</div>
                                                {/* <div className="text-[10px] text-slate-400 mt-0.5">Created: {coupon.creationDate}</div> */}
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-[11px] text-slate-500 italic max-w-xs leading-relaxed">{coupon.description}</p>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <Badge className="bg-slate-100 text-slate-700 text-[9px] uppercase font-black">
                                                    {coupon.discount_type === 'percentage' ? `Percent ` : `Fixed `}
                                                    ({coupon.discount_type === 'percentage' ? `${coupon.discount_value}%` : `₹${coupon.discount_value}`})
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600 font-medium">
                                                {coupon.valid_from}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600 font-medium">
                                                {coupon.valid_until}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-slate-800">
                                                {coupon?.current_uses}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-wrap gap-1 max-w-[200px]">
                                                    { coupon?.assigned_trek_name}
                                                </div>
                                            </td>
                                            {/* <td className="px-6 py-4 text-right">
                                                {(activeTab === 'active' || (activeTab === 'expired' && coupon.assignedTbrIds.length > 0)) && (
                                                    <button 
                                                        onClick={() => console.log('Ideal behavior: Navigating to Coupon Management for code', coupon.code)}
                                                        className="p-2 text-slate-300 hover:text-indigo-600 transition-colors"
                                                        title="Manage Coupon"
                                                    >
                                                        <EyeIcon className="h-5 w-5" />
                                                    </button>
                                                )}
                                            </td> */}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {coupons?.length === 0 && (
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
