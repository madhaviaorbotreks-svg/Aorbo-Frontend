# Frontend Debug Scripts

This folder contains all debug, test, and documentation files used during frontend development and troubleshooting.

## Test Scripts

### Authentication Testing
- `test-admin-auth.js` - Tests admin authentication flow
- `test-auth.js` - General authentication testing
- `debug-frontend-auth.js` - Frontend authentication debugging

### API Integration Testing
- `test-api.js` - General API integration tests
- `test-frontend-api.js` - Frontend-specific API tests
- `debug-coupon-pipeline.js` - Coupon data pipeline debugging

### Navigation Testing
- `test-coupon-navigation.js` - Tests coupon navigation between types
- `navigate-to-coupons.js` - Navigation helper functions

### Token Management
- `set-admin-token.js` - Admin token management utilities
- `set-test-token.js` - Test token utilities

## Documentation Files

### Fix Documentation
- `FRONTEND_API_FIXES.md` - Frontend API integration fixes
- `LEGACY_REFUND_REMOVAL.md` - Legacy refund system removal
- `FRONTEND_CANCELLATION_POLICY_UPDATES.md` - Cancellation policy updates

### API Documentation
- `mobile-api-documentation.md` - Mobile API documentation
- `README.md` - General frontend documentation

## Usage

These scripts are for development and debugging purposes only. They should not be included in production builds.

### Running Test Scripts
Most test scripts are designed to be run in the browser console:

1. Open the admin panel in your browser
2. Open browser developer tools (F12)
3. Copy and paste the script content into the console
4. Press Enter to execute

### Token Management Scripts
The token management scripts can be loaded automatically by including them in the HTML:

```html
<script type="module" src="/src/lib/debug-scripts/set-admin-token.js"></script>
```

## Important Notes

- These scripts assume the backend is running on localhost:3001
- Some scripts require valid authentication tokens
- Navigation scripts work with the current routing system
- Debug scripts provide console logging for troubleshooting
- All scripts are designed for development environment only

## Browser Console Functions

After loading the token management scripts, these functions are available in the browser console:

- `setAdminToken()` - Login and set fresh admin token
- `setAdminTokenManual()` - Set pre-generated token
- `testCurrentToken()` - Test current token validity
- `navigateToNormalCoupons()` - Navigate to normal coupons section
- `navigateToInactiveCoupons()` - Try to show inactive coupons