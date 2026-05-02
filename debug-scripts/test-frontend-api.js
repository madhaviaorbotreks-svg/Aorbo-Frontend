// Test script to verify frontend API is working
// Run this in browser console

const testFrontendAPI = async () => {
    console.log('🧪 Testing Frontend API...');
    
    // Check if token exists
    const token = localStorage.getItem("aorboToken");
    const tempToken = localStorage.getItem("tempToken");
    console.log('🔑 aorboToken:', token ? 'EXISTS' : 'MISSING');
    console.log('🔑 tempToken:', tempToken ? 'EXISTS' : 'MISSING');
    
    // Test direct API call
    try {
        const headers = {
            'Content-Type': 'application/json',
        };
        
        if (token && token !== "null" && token !== "undefined") {
            headers["Authorization"] = `Bearer ${token}`;
        } else if (tempToken && tempToken !== "null" && tempToken !== "undefined") {
            headers["Authorization"] = `Bearer ${tempToken}`;
        }
        
        console.log('📡 Making direct API call...');
        const response = await fetch('http://localhost:3001/api/admin/coupons', {
            method: 'GET',
            headers: headers,
        });
        
        console.log('📊 Response status:', response.status);
        const data = await response.json();
        console.log('📦 Response data:', data);
        
        if (data.success && data.data && data.data.coupons) {
            console.log('✅ API working! Found', data.data.coupons.length, 'coupons');
            console.log('🎯 First coupon:', data.data.coupons[0]);
        } else {
            console.log('❌ API response structure issue');
        }
        
    } catch (error) {
        console.error('❌ API Error:', error);
    }
};

// Auto-run the test
testFrontendAPI();