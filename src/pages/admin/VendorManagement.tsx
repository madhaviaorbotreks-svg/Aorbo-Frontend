import { useEffect, useState } from 'react';

import { VendorsDashboard } from './VendorManagement/VendorsDashboard';
import { VendorProfile } from './VendorManagement/VendorProfile';
import { Header } from './VendorManagement/Header';
import { Toast, ToastType } from './VendorManagement/ui/Toast';
import { calculateCredibilityScore } from './VendorManagement/utils';
import { Vendor, VendorStatus, Pagination } from '../../Type/vendorManagementTypes';
import { apiAdmin } from '../../lib/api';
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
      console.log('🔄 fetchVendors called with:', { page, pageSize });
      
      const response = await apiAdmin.getVendors({
        page,
        limit: pageSize,
      });
      
      console.log('✅ API Response:', {
        vendorCount: response?.data?.vendors?.length,
        pagination: response?.data?.pagination
      });
      
      // Map snake_case backend fields to camelCase frontend fields
      const mappedVendors = (response?.data?.vendors || []).map((vendor: any) => ({
        ...vendor,
        // Map snake_case to camelCase
        createdAt: vendor.created_at || vendor.createdAt,
        updatedAt: vendor.updated_at || vendor.updatedAt,
        vinId: vendor.vin_id || vendor.vinId,
        userId: vendor.user_id || vendor.userId,
        businessName: vendor.business_name || vendor.businessName,
        businessType: vendor.business_type || vendor.businessType,
        businessEntity: vendor.business_entity || vendor.businessEntity,
        businessAddress: vendor.business_address || vendor.businessAddress,
        creditScore: Number(vendor.credibility_score || vendor.creditScore || 0),
        // Ensure vin_id is available for display
        vin_id: vendor.vin_id || vendor.vinId,
        // Preserve original fields for compatibility
        created_at: vendor.created_at,
        updated_at: vendor.updated_at,
        // Map OperatorDetails from user object
        OperatorDetails: vendor.OperatorDetails || {
          operatorName: vendor.user?.name || vendor.OperatorDetails?.operatorName || '',
          operatorMobile: vendor.user?.phone || vendor.OperatorDetails?.operatorMobile || '',
          operatorEmail: vendor.user?.email || vendor.OperatorDetails?.operatorEmail || '',
        },
      }));
      
      setVendors(mappedVendors);
      setPagination(prev => ({
        ...prev,
        totalRecords: response?.data?.pagination?.total_count || 0,
        totalPages: response?.data?.pagination?.total_pages || 0,
        currentPage: response?.data?.pagination?.current_page || 1,
        pageSize,
      }));
    } catch (error) {
      console.error('API fetch failed', error);
      setVendors([]);
    }
  };

  const handlePageChange = (page: number, pageSize?: number) => {
    const newSize = pageSize ?? pagination.pageSize;
    console.log('📄 handlePageChange called:', { page, pageSize: newSize });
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
     🔒 BACKEND ACTION HANDLERS
     ========================= */

  const handleSuspendVendors = async (vendorIds: string[], reason: string, days: number) => {
    try {
        await Promise.all(vendorIds.map(id => apiAdmin.updateVendorStatus(id, 'suspended', reason)));
        showToast(`Successfully suspended ${vendorIds.length} vendor(s).`);
        fetchVendors(pagination.currentPage);
        if (selectedVendor && vendorIds.includes(selectedVendor.id)) {
            setSelectedVendor(prev => prev ? { ...prev, status: VendorStatus.Suspended } : null);
        }
    } catch (error) {
        showToast('Failed to suspend vendor(s).', 'error');
    }
  };

  const handleBanVendors = async (vendorIds: string[]) => {
    try {
        await Promise.all(vendorIds.map(id => apiAdmin.updateVendorStatus(id, 'suspended', 'Banned by admin')));
        showToast(`Successfully banned ${vendorIds.length} vendor(s).`);
        fetchVendors(pagination.currentPage);
        if (selectedVendor && vendorIds.includes(selectedVendor.id)) {
            setSelectedVendor(prev => prev ? { ...prev, status: VendorStatus.Suspended } : null); // mapped to suspended
        }
    } catch (error) {
        showToast('Failed to ban vendor(s).', 'error');
    }
  };

  const handleActivateVendors = async (vendorIds: string[]) => {
    try {
        await Promise.all(vendorIds.map(id => apiAdmin.updateVendorStatus(id, 'active', 'Reactivated by admin')));
        showToast(`Successfully reactivated ${vendorIds.length} vendor(s).`);
        fetchVendors(pagination.currentPage);
        if (selectedVendor && vendorIds.includes(selectedVendor.id)) {
            setSelectedVendor(prev => prev ? { ...prev, status: VendorStatus.Active } : null);
        }
    } catch (error) {
        showToast('Failed to reactivate vendor(s).', 'error');
    }
  };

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