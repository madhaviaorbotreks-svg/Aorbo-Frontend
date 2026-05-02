import React from 'react';

// BUG #33 FIX: Replaced empty placeholder with proper Coming Soon page
const Registration = () => {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="max-w-md w-full text-center p-8 bg-white rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Registration</h2>
                <p className="text-gray-500">
                    This section is coming soon. If you need to register as a vendor, please use the onboarding flow from the login page.
                </p>
            </div>
        </div>
    );
};

export default Registration;