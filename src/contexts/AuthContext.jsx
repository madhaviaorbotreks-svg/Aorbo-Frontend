import React, { createContext, useState, useContext, useEffect } from "react";
import { api, apiAdmin, apiVendor } from "@/lib/api";
import { safeStorage } from "@/lib/storage";
import { apiRole } from "../lib/roleService";

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [otpLoading, setOtpLoading] = useState(false);

    useEffect(() => {
        const storedUser = safeStorage.getJSON("aorboUser");
        const storedToken = safeStorage.getItem("aorboToken");
        if (storedUser && storedToken) {
            setUser(storedUser);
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

    // Verify OTP
    const verifyOtp = async (mobile, otp, loginType = "vendor") => {
        setIsLoading(true);
        try {
            let data;
            if (loginType === "vendor") {
                data = await apiVendor.verifyOtp(mobile, otp);
            } else if (loginType === "admin") {
                throw new Error("Admin OTP verification not implemented");
            } else {
                throw new Error("Invalid login type for OTP verification");
            }
            if (data.token && data.vendor) {
                const { token, vendor } = data;
                const userData = {
                    id: vendor.user_id,
                    email: vendor.email,
                    name: vendor.name,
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
                return {
                    success: true,
                    user: userData,
                    token,
                    isNewUser: false,
                    message: "OTP verified successfully"
                };
            } else {
                throw new Error("Invalid OTP response");
            }
        } catch (err) {
            if (err.message?.includes('not registered') || 
                err.response?.status === 404) {
                safeStorage.setItem("verifiedMobile", mobile);
                return {
                    success: true,
                    user: null,
                    token: null,
                    isNewUser: true,
                    message: "OTP verified. Please complete registration."
                };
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

    const register = async (name, email, phone, password, additionalData = {}) => {
        setIsLoading(true);
        try {
            const verifiedMobile = safeStorage.getItem("verifiedMobile");
            if (verifiedMobile && verifiedMobile !== phone) {
                throw new Error("Mobile number doesn't match verified OTP");
            }
            const data = await api.register(name, email, phone, password, additionalData);
            const { user, token } = data.data || data;

            setUser(user);
            if (user && token) {
                safeStorage.setJSON("aorboUser", user);
                safeStorage.setItem("aorboToken", token);
                safeStorage.removeItem("verifiedMobile");
            }
        } catch (err) {
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = () => {
        setUser(null);
        safeStorage.clearAuth();
        safeStorage.removeItem("verifiedMobile");
    };

    const value = {
        user,
        isLoading,
        otpLoading,
        sendOtp,
        verifyOtp,
        roleLogin,
        login,
        register,
        logout,
        getApi: () => {
            if (!user) return api;
            if (user.role === "admin") return apiAdmin;
            if (user.role === "vendor") return apiVendor;
            return api;
        },
        isAdmin: () => user?.role === "admin",
        isVendor: () => user?.role === "vendor",
        hasVerifiedMobile: () => !!safeStorage.getItem("verifiedMobile"),
        getVerifiedMobile: () => safeStorage.getItem("verifiedMobile"),
    };

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
