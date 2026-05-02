// Debug frontend authentication
// Run this in browser console to check auth status

const debugAuth = () => {
    console.log('🔍 Debugging Frontend Authentication...\n');
    
    // Check localStorage tokens
    const aorboToken = localStorage.getItem("aorboToken");
    const tempToken = localStorage.getItem("tempToken");
    
    console.log('📱 LocalStorage Tokens:');
    console.log('   aorboToken:', aorboToken ? `EXISTS (${aorboToken.substring(0, 20)}...)` : 'MISSING');
    console.log('   tempToken:', tempToken ? `EXISTS (${tempToken.substring(0, 20)}...)` : 'MISSING');
    
    // Check if any token is valid
    const hasValidToken = (aorboToken && aorboToken !== "null" && aorboToken !== "undefined") ||
                         (tempToken && tempToken !== "null" && tempToken !== "undefined");
    
    console.log('   hasValidToken:', hasValidToken);
    
    if (!hasValidToken) {
        console.log('\n❌ No valid token found! Please run setAdminToken() first');
        return;
    }
    
    // Test API call with current token
    const testToken = aorboToken && aorboToken !== "null" ? aorboToken : tempToken;
    
    console.log('\n🧪 Testing API call with current token...');
    
    fetch('http://localhost:3001/api/admin/coupons', {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${testToken}`
        }
    })
    .then(response => {
        console.log('📊 API Response Status:', response.status);
        return response.json();
    })
    .then(data => {
        console.log('📦 API Response:', data);
        if (data.success && data.data && data.data.coupons) {
            console.log('✅ API working! Found', data.data.coupons.length, 'coupons');
        } else {
            console.log('❌ API response structure issue');
        }
    })
    .catch(error => {
        console.error('❌ API Error:', error);
    });
};

// Auto-run
debugAuth();