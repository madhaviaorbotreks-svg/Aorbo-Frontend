import apiVendor, { apiV1 } from "../../../lib/api";
import type { Vendor } from "../../../Type/vendorManagementTypes";

let vendors: Vendor[] = []; 

const fetchVendors = async () => {
  try {
    const response = await apiV1.getVendorManagementList({
      page: 1,
      limit: 40, 
    });
    vendors = response?.data || response || []; 
    return vendors;
  } catch (error) {
    console.error('API fetch failed, using fallback data');
    vendors = Array.from({ length: 40 }).map((_, i) => ({
      id: `VEN${(i + 1).toString().padStart(3, "0")}`,
      companyName: `Mountain Ventures ${i}`,
      contact: { email: `vendor${i}@mail.com`, phone: "+91 9999999999" },
      status: i % 10 === 0 ? "Suspended" : "Active",
    }));
    return vendors;
  }
};

export { vendors, fetchVendors };
