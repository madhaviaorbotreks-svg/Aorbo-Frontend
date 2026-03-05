import { useEffect, useState } from 'react';

import { VendorsDashboard } from './VendorManagement/VendorsDashboard';
import { VendorProfile } from './VendorManagement/VendorProfile';
import { Header } from './VendorManagement/Header';
import { Toast, ToastType } from './VendorManagement/ui/Toast';
import { calculateCredibilityScore } from './VendorManagement/utils';
import { Vendor, VendorStatus, Pagination } from '../../Type/vendorManagementTypes';
import { apiVendorManagement } from '../../lib/vendorManaService';
// import { fetchVendors } from './VendorManagement/mockData';

// 🔒 BACKEND SERVICE (COMMENTED FOR NOW)
// import { VendorService } from '@/services/vendor.service';
const AdminVendorManagement = () => {
  const [currentView, setCurrentView] = useState<'dashboard'>('dashboard');
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);

  // ✅ MOCK MODE (ACTIVE)
 const [vendors, setVendors] = useState<Vendor[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    totalRecords: 0,
    currentPage: 1,
    totalPages: 0,
    pageSize: 20,
  });
useEffect(() => {
  fetchVendors();
}, []);

  // 🔒 BACKEND MODE (UNCOMMENT WHEN READY)
  // const [vendors, setVendors] = useState<Vendor[]>([]);

  const fetchVendors = async (page: number = 1, pageSize: number = pagination.pageSize) => {
    try {
      const response = await apiVendorManagement.getVendorManagementList({
        page,
        limit: pageSize,
        status: "APPROVED"
      });
      setVendors(response?.data || []);
      setPagination(prev => ({
        ...prev,
        ...(response?.pagination || {}),
        pageSize,
      }));
    } catch (error) {
      console.error('API fetch failed');
      setVendors([]);
    }
  };

  const handlePageChange = (page: number, pageSize?: number) => {
    const newSize = pageSize ?? pagination.pageSize;
    fetchVendors(page, newSize);
  };
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
    isVisible: boolean;
  }>({
    message: '',
    type: 'info',
    isVisible: false,
  });

  const showToast = (message: string, type: ToastType = 'success') => {
    setToast({ message, type, isVisible: true });
  };

  const closeToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }));
  };

  const handleSelectVendor = (vendor: Vendor) => {
    setSelectedVendor(vendor);
  };

  const handleBackToList = () => {
    setSelectedVendor(null);
  };

  /* =========================
     MOCK ACTION HANDLERS
     ========================= */

  const handleSuspendVendors = (
    vendorIds: string[],
    reason: string,
    days: number
  ) => {
    const newVendors = vendors.map(v =>
      vendorIds.includes(v.id)
        ? { ...v, status: VendorStatus.Suspended }
        : v
    );

    setVendors(newVendors);

    if (selectedVendor && vendorIds.includes(selectedVendor.id)) {
      setSelectedVendor(prev =>
        prev ? { ...prev, status: VendorStatus.Suspended } : null
      );
    }

    showToast(`Successfully suspended ${vendorIds.length} vendor(s).`);
  };

  const handleBanVendors = (vendorIds: string[]) => {
    const newVendors = vendors.map(v =>
      vendorIds.includes(v.id)
        ? { ...v, status: VendorStatus.Banned }
        : v
    );

    setVendors(newVendors);

    if (selectedVendor && vendorIds.includes(selectedVendor.id)) {
      setSelectedVendor(prev =>
        prev ? { ...prev, status: VendorStatus.Banned } : null
      );
    }

    // showToast(`Successfully banned ${vendorIds.length} vendor(s).`, 'error');
  };

  const handleActivateVendors = (vendorIds: string[]) => {
    const newVendors = vendors.map(v =>
      vendorIds.includes(v.id)
        ? { ...v, status: VendorStatus.Active }
        : v
    );

    setVendors(newVendors);

    if (selectedVendor && vendorIds.includes(selectedVendor.id)) {
      setSelectedVendor(prev =>
        prev ? { ...prev, status: VendorStatus.Active } : null
      );
    }

    showToast(`Successfully reactivated ${vendorIds.length} vendor(s).`);
  };

  /* =========================
     🔒 BACKEND VERSION (READY)
     ========================= */
  /*
  const handleSuspendVendors = async (vendorIds: string[], reason: string, days: number) => {
    await VendorService.suspend(vendorIds, reason, days);
    setVendors(await VendorService.getAll());
  };

  const handleBanVendors = async (vendorIds: string[]) => {
    await VendorService.ban(vendorIds);
    setVendors(await VendorService.getAll());
  };

  const handleActivateVendors = async (vendorIds: string[]) => {
    await VendorService.activate(vendorIds);
    setVendors(await VendorService.getAll());
  };
  */

  const handleUpdateVendor = (updatedVendor: Vendor) => {
    const vendorWithScore = {
      ...updatedVendor,
      credibilityScore: calculateCredibilityScore(updatedVendor),
    };

    const newVendors = vendors.map(v =>
      v.id === updatedVendor.id ? vendorWithScore : v
    );

    setVendors(newVendors);

    if (selectedVendor?.id === updatedVendor.id) {
      setSelectedVendor(vendorWithScore);
    }
  };

  const handleNavigate = (view: 'dashboard') => {
    setCurrentView(view);
    setSelectedVendor(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      <main className="p-4 sm:p-6 lg:p-8">
        {selectedVendor ? (
          <VendorProfile
            vendor={selectedVendor}
            onBack={handleBackToList}
            onSuspend={handleSuspendVendors}
            onBan={handleBanVendors}
            onActivate={handleActivateVendors}
            onUpdate={handleUpdateVendor}
            showToast={showToast}
          />
        ) : (
          <VendorsDashboard
            vendors={vendors}
            pagination={pagination}
            onPageChange={handlePageChange}
            onSelectVendor={handleSelectVendor}
            onSuspend={handleSuspendVendors}
            onBan={handleBanVendors}
            onActivate={handleActivateVendors}
          />
        )}
      </main>

      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={closeToast}
      />
    </div>
  );
};

export default AdminVendorManagement