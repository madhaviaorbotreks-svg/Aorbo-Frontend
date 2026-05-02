// Test script to set admin authentication token for testing
// Run this in the browser console to set the admin token

const setAdminToken = async () => {
    try {
        console.log("🔐 Attempting admin login...");
        
        // Login to get a fresh admin token
        const response = await fetch('http://localhost:3001/api/admin/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: 'admin@aorbo.com',
                password: 'admin123'
            })
        });

        const result = await response.json();
        
        if (result.success && result.data.token) {
            const token = result.data.token;
            const userData = result.data.user;

            // Store in localStorage
            localStorage.setItem("aorboToken", token);
            localStorage.setItem("aorboUser", JSON.stringify(userData));

            console.log("✅ Admin token set successfully!");
            console.log("Token:", token.substring(0, 50) + "...");
            console.log("User:", userData.name, "(" + userData.role + ")");
            console.log("🔄 Please refresh the page to apply the authentication.");

            return true;
        } else {
            console.error("❌ Login failed:", result.message);
            return false;
        }
    } catch (error) {
        console.error("❌ Error setting admin token:", error);
        return false;
    }
};

// Alternative: Set token manually (if login fails)
const setAdminTokenManual = () => {
    // This is a manually generated admin token (valid for 7 days from generation)
    const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBhb3Jiby5jb20iLCJyb2xlIjoiYWRtaW4iLCJyb2xlSWQiOjEsImlhdCI6MTc3MzY3NDU4OCwiZXhwIjoxNzc0Mjc5Mzg4fQ.H87aOIQBxw4N_Fb9MKmLMXVyrVcopZXUkk3b4eyP9jk";

    const userData = {
        id: 1,
        name: "Admin User",
        email: "admin@aorbo.com",
        role: "admin",
        status: "active"
    };

    localStorage.setItem("aorboToken", token);
    localStorage.setItem("aorboUser", JSON.stringify(userData));

    console.log("✅ Manual admin token set successfully!");
    console.log("Token:", token.substring(0, 50) + "...");
    console.log("User:", userData.name, "(" + userData.role + ")");
    console.log("🔄 Please refresh the page to apply the authentication.");

    return true;
};

// Test the current token
const testCurrentToken = async () => {
    const token = localStorage.getItem("aorboToken");
    if (!token) {
        console.log("❌ No token found in localStorage");
        return false;
    }

    try {
        console.log("🧪 Testing current token...");
        const response = await fetch('http://localhost:3001/api/admin/coupons', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();
        
        if (response.ok && result.success) {
            console.log("✅ Token is valid! Found", result.data.coupons.length, "coupons");
            return true;
        } else {
            console.log("❌ Token is invalid:", result.message);
            return false;
        }
    } catch (error) {
        console.error("❌ Token test error:", error);
        return false;
    }
};

// Export for browser console
if (typeof window !== "undefined") {
    window.setAdminToken = setAdminToken;
    window.setAdminTokenManual = setAdminTokenManual;
    window.testCurrentToken = testCurrentToken;
    
    console.log("🔧 Admin token functions loaded:");
    console.log("  - setAdminToken() - Login and set fresh token");
    console.log("  - setAdminTokenManual() - Set pre-generated token");
    console.log("  - testCurrentToken() - Test current token validity");
}

export { setAdminToken, setAdminTokenManual, testCurrentToken };