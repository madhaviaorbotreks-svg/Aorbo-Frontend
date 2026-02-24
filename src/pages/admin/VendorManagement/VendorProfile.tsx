import React, { useState } from 'react';

import type { Vendor } from '../../../Type/vendorManagementTypes';

import { ProfileSection } from './sections/ProfileSection';
import { TrekRoutesSection } from './sections/TrekRoutesSection';
import { TrekManagementSection } from './sections/TrekManagementSection';
import { CancellationsSection } from './sections/CancellationsSection';
import { SupportAndDisputesSection } from './sections/SupportAndDisputesSection';
import { WalletSection } from './sections/WalletSection';
import { CouponsSection } from './sections/CouponsSection';
import { ReviewsSection } from './sections/ReviewsSection';
import { NotificationSection } from './sections/NotificationSection';
import { AuditTrailSection } from './sections/AuditTrailSection';

import { HomeIcon, ChevronRightIcon } from './icons';
import { ToastType } from './ui/Toast';
import { useAuth } from '../../../contexts/AuthContext';


interface VendorProfileProps {
  vendor: Vendor;
  onBack: () => void;
  onSuspend: (vendorIds: string[], reason: string, days: number) => void;
  onBan: (vendorIds: string[]) => void;
  onActivate: (vendorIds: string[]) => void;
  onUpdate: (vendor: Vendor) => void;
  showToast: (message: string, type?: ToastType) => void;
}

export const VendorProfile: React.FC<VendorProfileProps> = ({ vendor, onBack, onSuspend, onBan, onActivate, onUpdate, showToast }) => {
  const auth: any = useAuth();
  const { user } = auth;
  const SECTIONS = [
    'Vendor Profile', 'Trek Routes', 'Trek Management', 'Cancellations', 'Support & Disputes', ...(user?.role === "admin" ? ['Wallet', 'Coupons'] : []),
    'Reviews & Feedback', 'Notification', 'Audit Trial'
  ];
  
  const [activeSection, setActiveSection] = useState(SECTIONS[0]);
  const handleNavigateToTrek = (tbrId: string) => {
    setActiveSection('Trek Management');
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'Vendor Profile': return <ProfileSection vendor={vendor} onSuspend={onSuspend} onBan={onBan} onActivate={onActivate} onBack={onBack} onUpdate={onUpdate} showToast={showToast} />;
      case 'Trek Routes': return <TrekRoutesSection userId={vendor?.user_id} vendorId ={vendor?.id} />;
      case 'Trek Management': return <TrekManagementSection vendorId={vendor?.user_id} />;
      case 'Cancellations': return <CancellationsSection cancellations={vendor.cancellations} treks={vendor.trekManagement} onViewTrek={handleNavigateToTrek} vendorId={vendor?.user_id} />;
      case 'Support & Disputes': return <SupportAndDisputesSection vendor={vendor} />;
      case 'Wallet': return <WalletSection userId={vendor?.user_id} />;
      case 'Coupons': return <CouponsSection userId={vendor?.user_id} vendor={vendor} onUpdate={onUpdate} showToast={showToast} />;
      case 'Reviews & Feedback': return <ReviewsSection userId={vendor?.user_id} />;
      case 'Notification': return <NotificationSection vendorId={vendor?.user_id} />;
      case 'Audit Trial': return <AuditTrailSection vendorId={vendor?.user_id} />;
      default: return <ProfileSection vendor={vendor} onSuspend={onSuspend} onBan={onBan} onActivate={onActivate} onBack={onBack} onUpdate={onUpdate} showToast={showToast} />;
    }
  };

  return (
    <div className="space-y-8">
      <nav className="flex items-center text-sm text-slate-500 space-x-2 bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-200 w-fit">
          <button onClick={onBack} className="flex items-center hover:text-indigo-600 transition-colors font-medium">
              <HomeIcon className="h-4 w-4 mr-1" />
              Home
          </button>
          <ChevronRightIcon className="h-3 w-3 text-slate-300" />
          <button onClick={onBack} className="hover:text-indigo-600 transition-colors font-medium">
              Vendors
          </button>
          <ChevronRightIcon className="h-3 w-3 text-slate-300" />
          <span className="font-semibold text-slate-800">{vendor?.business_name}</span>
          <ChevronRightIcon className="h-3 w-3 text-slate-300" />
          <span className="text-indigo-600 font-medium">{activeSection}</span>
      </nav>

      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{vendor.companyName}</h1>
            <p className="text-sm text-slate-500 mt-1 flex items-center">
                Vendor ID: <span className="font-mono font-semibold text-slate-700 ml-1 bg-slate-100 px-2 py-0.5 rounded">{vendor?.vin_id || ('VID-'+vendor?.id)}</span>
            </p>
        </div>
      </div>

      <div className="border-b border-slate-200">
        <div className="overflow-x-auto whitespace-nowrap pb-1">
            <nav className="flex space-x-8">
                {SECTIONS.map((section) => (
                <button
                    key={section}
                    onClick={() => setActiveSection(section)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 ease-in-out ${
                    activeSection === section
                        ? 'border-indigo-500 text-indigo-600'
                        : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                    }`}
                >
                    {section}
                </button>
                ))}
            </nav>
        </div>
      </div>
      
      <div className="mt-6">
        {renderSection()}
      </div>
    </div>
  );
};
