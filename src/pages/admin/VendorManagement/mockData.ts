import { apiVendorManagement } from "../../../lib/vendorManaService";
import type { Vendor } from "../../../Type/vendorManagementTypes";

let vendors: Vendor[] = []; // ✅ Empty static array

const fetchVendors = async () => {
  try {
    const response = await apiVendorManagement.getVendorManagementList({
      page: 1,
      limit: 40, 
    });
    vendors = response?.data || response || []; // ✅ Updates shared array
    return vendors;
  } catch (error) {
    console.error('API fetch failed, using fallback data');
    vendors = []; // ✅ Or generate fallback array here
    return vendors;
  }
};

// ✅ NO THIS LINE: vendors = await fetchVendors();  ❌ DELETE!

export { vendors, fetchVendors }; // ✅ Export both
