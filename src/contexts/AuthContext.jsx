import React, { createContext, useState, useContext, useEffect, useMemo } from "react";
import { api, apiAdmin, apiVendor } from "@/lib/api";
import { safeStorage } from "@/lib/storage";
import { apiRole } from "../lib/roleService";
import PropTypes from 'prop-types';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [otpLoading, setOtpLoading] = useState(false);
    const [vendorProfile, setVendorProfile] = useState(null);
   
    const loadVendorProfile = async (userId) => {
        try {
            const response = await apiVendor.getProfile({ user_id: userId });
            const vendor = response?.data?.vendor || null;
            setVendorProfile(vendor);
            safeStorage.setJSON("vendor", vendor);
        } catch (err) {
            console.error("Error loading vendor profile", err);
        }
    };

    useEffect(() => {
        const storedUser = safeStorage.getJSON("aorboUser");
        const storedToken = safeStorage.getItem("aorboToken");
        const vendor = safeStorage.getJSON("vendor");
        if (storedUser && storedToken) {
            setUser(storedUser);
            if (storedUser.role === "vendor"){
                storedUser.id !=vendor?.user_id ? loadVendorProfile(storedUser.id) : setVendorProfile(vendor);
            }
        }
        setIsLoading(false);
    }, []);

    // Send OTP to mobile
    const sendOtp = async (mobile, loginType = "vendor") => {
        setOtpLoading(true);
        try {
            let data;
            if (loginType === "vendor") {
                data = await apiVendor.sendOtp(mobile);
            } else if (loginType === "admin") {
                throw new Error("Admin OTP not implemented");
            } else {
                throw new Error("Invalid login type for OTP");
            }
            return data;
        } catch (err) {
            throw err;
        } finally {
            setOtpLoading(false);
        }
    };

    // Resend OTP to mobile
    const resendOtp = async (mobile, loginType = "vendor") => {
        setOtpLoading(true);
        try {
            let data;
            if (loginType === "vendor") {
                data = await apiVendor.resendOtp(mobile);
            } else if (loginType === "admin") {
                throw new Error("Admin OTP not implemented");
            } else {
                throw new Error("Invalid login type for OTP");
            }
            return data;
        } catch (err) {
            throw err;
        } finally {
            setOtpLoading(false);
        }
    };

    // Verify OTP
    const verifyOtp = async (mobile, otp, loginType = "vendor") => {
        setIsLoading(true);
        try {
            let data;
            if (loginType === "vendor") {
                data = await apiVendor.verifyOtp(mobile, otp);
                if (data?.vendor?.id) {
                    setTimeout(async () => {
                        await apiVendor.insertionAccess({
                            action: "login",
                            vendor_id: data?.vendor?.id,
                        });
                    }, 3000);
                }
            } else if (loginType === "admin") {
                throw new Error("Admin OTP verification not implemented");
            } else {
                throw new Error("Invalid login type for OTP verification");
            }
            if (data.status === true) {
                if (data.flow === "LOGIN") {
                    const { token, user, vendor } = data;
                    const userData = {
                        id: user.id,
                        email: user.email,
                        name: user.name,
                        mobile: user.mobile,
                        role: "vendor",
                        vendorId: vendor.id,
                        company_info: vendor.company_info,
                        status: vendor.status,
                        application_status: vendor.application_status,
                        kyc_status: vendor.kyc_status
                    };
                    safeStorage.setJSON("aorboUser", userData);
                    safeStorage.setItem("aorboToken", token);
                    setUser(userData);
                    await loadVendorProfile(user.id);
                    return {
                        success: true,
                        user: userData,
                        token,
                        flow: "LOGIN",
                        isNewUser: false,
                        message: data.message || "Login successful"
                    };
                } else if (data.flow === "ONBOARD") {
                    safeStorage.setItem("verifiedPhone", mobile);
                    if (data.token) {
                        safeStorage.setItem("onboardingToken", data.token);
                    }
                    return {
                        success: true,
                        user: null,
                        token: data.token,
                        flow: "ONBOARD",
                        isNewUser: true,
                        message: data.message || "OTP verified. Please complete registration."
                    };
                }
            }else if(data.flow=="VENDOR_PENDING"){
                localStorage.setItem("vendor", JSON.stringify({ vendor: data?.vendor, user: data?.user }));
                return {
                    success: true,
                    user: null,
                    token: null,
                    flow: "VENDOR_PENDING",
                    isNewUser: true,
                    message: data.message || "OTP verified."
                };
            } else if (data.flow === "VENDOR_REJECTED") {
                // BUG #19 FIX: Handle VENDOR_REJECTED flow — was falling to generic throw which showed "Invalid OTP" error to rejected vendors
                return {
                    flow: "VENDOR_REJECTED",
                    message: data.message || "Your vendor application has been rejected.",
                    status_reason: data.status_reason || null
                };
            } else if (data.flow === "VENDOR_INACTIVE") {
                // BUG #19 FIX: Handle VENDOR_INACTIVE flow — was falling to generic throw
                return {
                    flow: "VENDOR_INACTIVE",
                    message: data.message || "Vendor account is not active."
                };
            } else if (data.flow === "REVERIFICATION_PENDING") {
                // BUG #19 FIX: Handle REVERIFICATION_PENDING flow
                return {
                    flow: "REVERIFICATION_PENDING",
                    message: data.message || "Please update your KYC information.",
                    status_reason: data.status_reason || null
                };
            } else if (data.flow === "USER_ONLY") {
                // BUG #20 FIX: Handle USER_ONLY flow — phone exists as User but no Vendor record exists
                // Was falling to generic throw giving user a confusing error with no guidance
                return {
                    flow: "USER_ONLY",
                    message: data.message || "No vendor account found. Please complete registration.",
                    user: data.user || null
                };
            }
            throw new Error(data.message || "Invalid OTP response");
        } catch (err) {
            if (err.response?.status === 403) {
                // BUG #19 FIX: Handle 403 responses from backend for rejected/inactive vendors
                const errorData = err.response.data;
                if (errorData.flow) {
                    return {
                        flow: errorData.flow,
                        message: errorData.message,
                        status_reason: errorData.status_reason || null
                    };
                }
            }
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (email, password, loginType = "general") => {
        setIsLoading(true);
        try {
            let data;

            // Use appropriate API based on login type
            if (loginType === "vendor") {
                data = await apiVendor.login(email, password);
                // Vendor API returns { token, vendor } structure
                const { token, vendor } = data.data || data;
                const userData = {
                    id: vendor.user_id,
                    email: vendor.email,
                    name: vendor.name,
                    role: "vendor",
                    vendorId: vendor.id,
                    company_info: vendor.company_info,
                    status: vendor.status,
                    application_status: vendor.application_status,
                };
                setUser(userData);
                if (userData && token) {
                    safeStorage.setJSON("aorboUser", userData);
                    safeStorage.setItem("aorboToken", token);
                }
            } else if (loginType === "admin") {
                data = await apiAdmin.login(email, password);
                const { token, user } = data.data;
                setUser(user);
                if (user && token) {
                    safeStorage.setJSON("aorboUser", user);
                    safeStorage.setItem("aorboToken", token);
                }
            } else {
                // Fallback to legacy API for general login
                data = await api.login(email, password);
                const { user, token } = data.data || data;
                setUser(user);
                if (user && token) {
                    safeStorage.setJSON("aorboUser", user);
                    safeStorage.setItem("aorboToken", token);
                }
            }
        } catch (err) {
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    const roleLogin = async (email, password, role_id) => {
        setIsLoading(true);
        try {
            let data;
            data = await apiRole.login(email, password, role_id);
            const { token, user } = data.data || data;
            const userData = {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user?.role_id,
                status: user.status,
                createdAt: user.createdAt,
                permissions: user.permissions,
                phone: user.phone,
                prefix: user.prefix,
                roleId: user.roleId,
                updatedAt: user.updatedAt,
            };
            setUser(userData);
            if (userData && token) {
                safeStorage.setJSON("aorboUser", userData);
                safeStorage.setItem("aorboToken", token);
            }
        } catch (err) {
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    // In AuthContext.jsx - register function
    const register = async (name, email, phone, password, additionalData = {}) => {
        setIsLoading(true);
        try {
            const verifiedMobile = safeStorage.getItem("verifiedPhone");
            const onboardingToken = safeStorage.getItem("onboardingToken");
            if (verifiedMobile && verifiedMobile !== phone) {
                throw new Error("Mobile number doesn't match verified OTP");
            }
            if (onboardingToken) {
                const data = await apiVendor.register(name, email, phone, password, additionalData);
                const { token, vendor } = data;
                const userData = {
                    id: vendor.user_id,
                    email: vendor.email,
                    name: vendor.name,
                    mobile: vendor.mobile,
                    role: "vendor",
                    vendorId: vendor.id,
                    company_info: vendor.company_info,
                    status: vendor.status,
                    application_status: vendor.application_status,
                    kyc_status: vendor.kyc_status
                };
                setUser(userData);
                if (userData && token) {
                    safeStorage.setJSON("aorboUser", userData);
                    safeStorage.setItem("aorboToken", token);
                    safeStorage.removeItem("verifiedPhone");
                    safeStorage.removeItem("onboardingToken");
                }
            } else {
                const data = await api.register(name, email, phone, password, additionalData);
                const { user, token } = data.data || data;

                setUser(user);
                if (user && token) {
                    safeStorage.setJSON("aorboUser", user);
                    safeStorage.setItem("aorboToken", token);
                    safeStorage.removeItem("verifiedPhone");
                }
            }
        } catch (err) {
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = () => {
        setUser(null);
        setVendorProfile(null);
        localStorage.clear();
        sessionStorage.clear();
        safeStorage.clearAuth();
        safeStorage.removeItem("verifiedPhone");
    };

    const value = useMemo(() => ({
        user,
        vendorProfile,
        isLoading,
        otpLoading,
        sendOtp,
        resendOtp,
        verifyOtp,
        roleLogin,
        login,
        register,
        logout,
        // refreshVendorProfile: () => loadVendorProfile(user?.vendorId),
        getApi: () => {
            if (!user) return api;
            if (user.role === "admin") return apiAdmin;
            if (user.role === "vendor") return apiVendor;
            return api;
        },
        isAdmin: () => user?.role === "admin",
        isVendor: () => user?.role === "vendor",
        hasVerifiedMobile: () => !!safeStorage.getItem("verifiedPhone"),
        getVerifiedMobile: () => safeStorage.getItem("verifiedPhone"),
    }), [user, vendorProfile, isLoading, otpLoading]);

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
};

AuthProvider.propTypes = {
    children: PropTypes.node.isRequired
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
