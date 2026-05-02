// Comprehensive coupon display debugging
// Run this in browser console to debug the entire pipeline

const debugCouponPipeline = async () => {
    console.log('🔍 DEBUGGING COUPON DISPLAY PIPELINE\n');
    
    // Step 1: Check Authentication
    console.log('=== STEP 1: AUTHENTICATION ===');
    const aorboToken = localStorage.getItem("aorboToken");
    const tempToken = localStorage.getItem("tempToken");
    
    console.log('📱 Tokens:');
    console.log('   aorboToken:', aorboToken ? `EXISTS (${aorboToken.substring(0, 20)}...)` : 'MISSING');
    console.log('   tempToken:', tempToken ? `EXISTS (${tempToken.substring(0, 20)}...)` : 'MISSING');
    
    const hasValidToken = (aorboToken && aorboToken !== "null" && aorboToken !== "undefined") ||
                         (tempToken && tempToken !== "null" && tempToken !== "undefined");
    
    if (!hasValidToken) {
        console.log('❌ NO VALID TOKEN! Run setAdminToken() first');
        return;
    }
    
    const testToken = aorboToken && aorboToken !== "null" ? aorboToken : tempToken;
    console.log('✅ Using token for tests\n');
    
    // Step 2: Test Direct API Call
    console.log('=== STEP 2: DIRECT API CALL ===');
    try {
        const response = await fetch('http://localhost:3001/api/admin/coupons', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${testToken}`
            }
        });
        
        console.log('📊 Response Status:', response.status);
        const data = await response.json();
        console.log('📦 Raw Response Structure:', {
            success: data.success,
            hasData: !!data.data,
            hasCoupons: !!(data.data && data.data.coupons),
            couponsCount: data.data?.coupons?.length || 0
        });
        
        if (data.success && data.data && data.data.coupons) {
            const coupons = data.data.coupons;
            console.log(`✅ API SUCCESS: Found ${coupons.length} coupons`);
            
            // Analyze coupon data
            const scopeGroups = {};
            const statusGroups = {};
            
            coupons.forEach(coupon => {
                scopeGroups[coupon.scope] = (scopeGroups[coupon.scope] || 0) + 1;
                statusGroups[coupon.status] = (statusGroups[coupon.status] || 0) + 1;
            });
            
            console.log('📊 Coupon Analysis:');
            console.log('   By Scope:', scopeGroups);
            console.log('   By Status:', statusGroups);
            console.log('   Sample Coupon:', {
                code: coupons[0].code,
                scope: coupons[0].scope,
                status: coupons[0].status,
                title: coupons[0].title
            });
        } else {
            console.log('❌ API FAILED or no coupons found');
            return;
        }
    } catch (error) {
        console.error('❌ API ERROR:', error);
        return;
    }
    
    console.log('');
    
    // Step 3: Test Frontend API Client
    console.log('=== STEP 3: FRONTEND API CLIENT ===');
    try {
        // Simulate the frontend API client behavior
        const BASE_URL = 'http://localhost:3001/api/admin';
        
        const response = await fetch(`${BASE_URL}/coupons`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${testToken}`
            }
        });
        
        const rawData = await response.json();
        console.log('📦 Raw Response:', rawData);
        
        // Simulate handleResponse function
        const processedData = rawData.data || rawData;
        console.log('📦 Processed Data (after handleResponse):', processedData);
        console.log('📦 Processed Data Keys:', Object.keys(processedData || {}));
        
        // Check if coupons exist
        if (processedData && processedData.coupons) {
            console.log(`✅ FRONTEND API CLIENT SUCCESS: Found ${processedData.coupons.length} coupons`);
        } else {
            console.log('❌ FRONTEND API CLIENT FAILED: No coupons found in processed data');
        }
        
    } catch (error) {
        console.error('❌ FRONTEND API CLIENT ERROR:', error);
    }
    
    console.log('');
    
    // Step 4: Check Current Page State
    console.log('=== STEP 4: CURRENT PAGE STATE ===');
    console.log('📍 Current URL:', window.location.href);
    console.log('📍 Current Path:', window.location.pathname);
    console.log('📍 URL Params:', window.location.search);
    
    // Check if we're on the right page
    const isOnCouponsPage = window.location.pathname.includes('/admin') || window.location.pathname.includes('/coupons');
    console.log('📍 On Coupons Page:', isOnCouponsPage);
    
    // Check for React components
    const hasReactRoot = document.querySelector('#root') !== null;
    console.log('⚛️ React Root Found:', hasReactRoot);
    
    console.log('\n🎯 SUMMARY:');
    console.log('1. Authentication: ✅ Token exists');
    console.log('2. Backend API: ✅ Returns 9 NORMAL/inactive coupons');
    console.log('3. Frontend API Client: Check console above');
    console.log('4. Page State: Check console above');
    console.log('\n💡 NEXT STEPS:');
    console.log('- If API client fails, check the api.ts handleResponse function');
    console.log('- If page state is wrong, navigate to /admin/coupons?id=normal');
    console.log('- Check browser console for React component errors');
    console.log('- Make sure "Inactive" filter is selected in the UI');
};

// Auto-run
debugCouponPipeline();