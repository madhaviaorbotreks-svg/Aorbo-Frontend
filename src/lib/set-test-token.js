// Test script to set vendor authentication token for testing
// Run this in the browser console to set the vendor token

const setVendorToken = () => {
    const token =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwicm9sZSI6InZlbmRvciIsImVtYWlsIjoidmVuZG9yQGFkdmVudHVyZXRyZWtzLmNvbSIsImlhdCI6MTc1ODcxNzg1MywiZXhwIjoxNzU4ODA0MjUzfQ.h63QMHAzpC-QB1UfAOL6xJ7-pFgMsADQe0kzHKLblTs";

    const userData = {
        id: 1,
        email: "vendor@adventuretreks.com",
        name: "Himalayan Adventures",
        role: "vendor",
        vendorId: 1,
        company_info: {
            company_name: "Himalayan Adventures Pvt Ltd",
            contact_person: "Rajesh Kumar",
            phone: "+91 9876543210",
            email: "himalayan@aorbo.com",
            address: "123 Mall Road, Dehradun, Uttarakhand",
        },
        status: "active",
    };

    localStorage.setItem("aorboToken", token);
    localStorage.setItem("aorboUser", JSON.stringify(userData));

    console.log("✅ Vendor token set successfully!");
    console.log("Token:", token.substring(0, 50) + "...");
    console.log("User:", userData.name, "(" + userData.role + ")");
    console.log("🔄 Please refresh the page to apply the authentication.");

    return true;
};

// Export for browser console
if (typeof window !== "undefined") {
    window.setVendorToken = setVendorToken;
    console.log(
        "🔧 Test vendor token function loaded. Run setVendorToken() to set the token."
    );
}

export default setVendorToken;
