// Script to navigate to the correct coupon section
// Run this in the browser console to go directly to your coupons

const navigateToNormalCoupons = () => {
    console.log('🚀 Navigating to Normal Coupons section...');
    
    // Navigate to the normal coupons page
    const newUrl = `${window.location.origin}/admin/coupons?id=normal`;
    console.log('📍 Going to:', newUrl);
    
    window.location.href = newUrl;
};

const navigateToInactiveCoupons = () => {
    console.log('🚀 Navigating to show inactive coupons...');
    
    // If already on a coupon page, try to click the inactive tab
    const inactiveButton = document.querySelector('button[onclick*="INACTIVE"], button:contains("Inactive")');
    if (inactiveButton) {
        inactiveButton.click();
        console.log('✅ Clicked inactive filter');
    } else {
        console.log('❌ Inactive button not found, navigating to normal section instead');
        navigateToNormalCoupons();
    }
};

const showCouponLocations = () => {
    console.log('📍 Your coupons are located at:');
    console.log('1. Normal Management: /admin/coupons?id=normal');
    console.log('2. Make sure to select "Inactive" status filter');
    console.log('');
    console.log('🔧 Available functions:');
    console.log('- navigateToNormalCoupons() - Go to normal coupons section');
    console.log('- navigateToInactiveCoupons() - Try to show inactive coupons');
};

// Export for browser console
if (typeof window !== "undefined") {
    window.navigateToNormalCoupons = navigateToNormalCoupons;
    window.navigateToInactiveCoupons = navigateToInactiveCoupons;
    window.showCouponLocations = showCouponLocations;
    
    console.log('🎯 Coupon navigation functions loaded!');
    showCouponLocations();
}

export { navigateToNormalCoupons, navigateToInactiveCoupons, showCouponLocations };