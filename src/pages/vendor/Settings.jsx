import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
    Settings as SettingsIcon,
    User,
    Bell,
    Shield,
    Globe,
    Palette,
    Smartphone,
    Mail,
    Lock,
    Eye,
    EyeOff,
    Save,
    Loader2,
    AlertCircle,
    CheckCircle,
} from "lucide-react";
import { apiVendor } from "@/lib/api";

const Settings = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState(null);
    const [settings, setSettings] = useState({
        // Profile settings
        profile: {
            display_name: "",
            bio: "",
            phone: "",
            email: "",
            website: "",
            address: "",
            city: "",
            state: "",
            pincode: "",
        },
        // Notification settings
        notifications: {
            email_notifications: true,
            sms_notifications: false,
            push_notifications: true,
            booking_notifications: true,
            payment_notifications: true,
            review_notifications: true,
            marketing_notifications: false,
        },
        // Security settings
        security: {
            two_factor_auth: false,
            session_timeout: "30",
            password_change_required: false,
            login_notifications: true,
        },
        // Privacy settings
        privacy: {
            profile_visibility: "public",
            contact_info_visibility: "customers_only",
            location_sharing: true,
            analytics_tracking: true,
        },
        // Display settings
        display: {
            theme: "light",
            language: "en",
            timezone: "Asia/Kolkata",
            currency: "INR",
            date_format: "DD/MM/YYYY",
        },
        // Business settings
        business: {
            auto_approve_bookings: false,
            require_kyc_verification: true,
            commission_rate: "15",
            payment_methods: ["razorpay", "bank_transfer"],
            cancellation_policy: "flexible",
        },
    });

    // Password change form
    const [passwordForm, setPasswordForm] = useState({
        current_password: "",
        new_password: "",
        confirm_password: "",
    });
    const [showPassword, setShowPassword] = useState(false);

    // Fetch settings data
    const fetchSettings = async () => {
        try {
            setIsLoading(true);
            setError(null);
            
            const response = await apiVendor.getSettings();
            
            if (response.success) {
                setSettings(response.data.settings || settings);
            } else {
                throw new Error(response.message || "Failed to fetch settings");
            }
        } catch (error) {
            console.error("Settings fetch error:", error);
            setError(error.message);
            toast.error("Failed to load settings");
        } finally {
            setIsLoading(false);
        }
    };

    // Save settings
    const saveSettings = async (section) => {
        try {
            setIsSaving(true);
            
            const response = await apiVendor.updateSettings({
                section,
                settings: settings[section]
            });
            
            if (response.success) {
                toast.success(`${section} settings updated successfully`);
            } else {
                throw new Error(response.message || "Failed to update settings");
            }
        } catch (error) {
            console.error("Save settings error:", error);
            toast.error("Failed to update settings");
        } finally {
            setIsSaving(false);
        }
    };

    // Change password
    const changePassword = async () => {
        try {
            if (passwordForm.new_password !== passwordForm.confirm_password) {
                toast.error("New passwords do not match");
                return;
            }

            if (passwordForm.new_password.length < 8) {
                toast.error("Password must be at least 8 characters long");
                return;
            }

            const response = await apiVendor.changePassword(passwordForm);
            
            if (response.success) {
                toast.success("Password changed successfully");
                setPasswordForm({
                    current_password: "",
                    new_password: "",
                    confirm_password: "",
                });
            } else {
                throw new Error(response.message || "Failed to change password");
            }
        } catch (error) {
            console.error("Change password error:", error);
            toast.error("Failed to change password");
        }
    };

    // Load data on component mount
    useEffect(() => {
        fetchSettings();
    }, []);

    // Handle setting change
    const handleSettingChange = (section, key, value) => {
        setSettings(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [key]: value
            }
        }));
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Error Loading Settings</h3>
                    <p className="text-gray-500 mb-4">{error}</p>
                    <Button onClick={fetchSettings}>Try Again</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Account Settings</h1>
                <p className="text-gray-500">Manage your account preferences and security</p>
            </div>

            {/* Profile Settings */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <User className="h-5 w-5" />
                        <div>
                            <CardTitle>Profile Settings</CardTitle>
                            <CardDescription>Update your personal information</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="display_name">Display Name</Label>
                            <Input
                                id="display_name"
                                value={settings.profile.display_name}
                                onChange={(e) => handleSettingChange("profile", "display_name", e.target.value)}
                                placeholder="Enter display name"
                            />
                        </div>
                        <div>
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input
                                id="phone"
                                value={settings.profile.phone}
                                onChange={(e) => handleSettingChange("profile", "phone", e.target.value)}
                                placeholder="Enter phone number"
                            />
                        </div>
                        <div>
                            <Label htmlFor="email">Email Address</Label>
                            <Input
                                id="email"
                                type="email"
                                value={settings.profile.email}
                                onChange={(e) => handleSettingChange("profile", "email", e.target.value)}
                                placeholder="Enter email address"
                            />
                        </div>
                        <div>
                            <Label htmlFor="website">Website</Label>
                            <Input
                                id="website"
                                value={settings.profile.website}
                                onChange={(e) => handleSettingChange("profile", "website", e.target.value)}
                                placeholder="Enter website URL"
                            />
                        </div>
                    </div>
                    <div>
                        <Label htmlFor="bio">Bio</Label>
                        <Textarea
                            id="bio"
                            value={settings.profile.bio}
                            onChange={(e) => handleSettingChange("profile", "bio", e.target.value)}
                            placeholder="Tell us about yourself"
                            rows={3}
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <Label htmlFor="address">Address</Label>
                            <Input
                                id="address"
                                value={settings.profile.address}
                                onChange={(e) => handleSettingChange("profile", "address", e.target.value)}
                                placeholder="Enter address"
                            />
                        </div>
                        <div>
                            <Label htmlFor="city">City</Label>
                            <Input
                                id="city"
                                value={settings.profile.city}
                                onChange={(e) => handleSettingChange("profile", "city", e.target.value)}
                                placeholder="Enter city"
                            />
                        </div>
                        <div>
                            <Label htmlFor="state">State</Label>
                            <Input
                                id="state"
                                value={settings.profile.state}
                                onChange={(e) => handleSettingChange("profile", "state", e.target.value)}
                                placeholder="Enter state"
                            />
                        </div>
                    </div>
                    <Button 
                        onClick={() => saveSettings("profile")}
                        disabled={isSaving}
                    >
                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Save Profile
                    </Button>
                </CardContent>
            </Card>

            {/* Notification Settings */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Bell className="h-5 w-5" />
                        <div>
                            <CardTitle>Notification Settings</CardTitle>
                            <CardDescription>Manage your notification preferences</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <Label>Email Notifications</Label>
                                <p className="text-sm text-gray-500">Receive notifications via email</p>
                            </div>
                            <Switch
                                checked={settings.notifications.email_notifications}
                                onCheckedChange={(checked) => handleSettingChange("notifications", "email_notifications", checked)}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <Label>SMS Notifications</Label>
                                <p className="text-sm text-gray-500">Receive notifications via SMS</p>
                            </div>
                            <Switch
                                checked={settings.notifications.sms_notifications}
                                onCheckedChange={(checked) => handleSettingChange("notifications", "sms_notifications", checked)}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <Label>Push Notifications</Label>
                                <p className="text-sm text-gray-500">Receive push notifications</p>
                            </div>
                            <Switch
                                checked={settings.notifications.push_notifications}
                                onCheckedChange={(checked) => handleSettingChange("notifications", "push_notifications", checked)}
                            />
                        </div>
                        <Separator />
                        <div className="flex items-center justify-between">
                            <div>
                                <Label>Booking Notifications</Label>
                                <p className="text-sm text-gray-500">Notify when new bookings are made</p>
                            </div>
                            <Switch
                                checked={settings.notifications.booking_notifications}
                                onCheckedChange={(checked) => handleSettingChange("notifications", "booking_notifications", checked)}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <Label>Payment Notifications</Label>
                                <p className="text-sm text-gray-500">Notify when payments are received</p>
                            </div>
                            <Switch
                                checked={settings.notifications.payment_notifications}
                                onCheckedChange={(checked) => handleSettingChange("notifications", "payment_notifications", checked)}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <Label>Review Notifications</Label>
                                <p className="text-sm text-gray-500">Notify when new reviews are posted</p>
                            </div>
                            <Switch
                                checked={settings.notifications.review_notifications}
                                onCheckedChange={(checked) => handleSettingChange("notifications", "review_notifications", checked)}
                            />
                        </div>
                    </div>
                    <Button 
                        onClick={() => saveSettings("notifications")}
                        disabled={isSaving}
                    >
                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Save Notifications
                    </Button>
                </CardContent>
            </Card>

            {/* Security Settings */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Shield className="h-5 w-5" />
                        <div>
                            <CardTitle>Security Settings</CardTitle>
                            <CardDescription>Manage your account security</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <Label>Two-Factor Authentication</Label>
                                <p className="text-sm text-gray-500">Add an extra layer of security</p>
                            </div>
                            <Switch
                                checked={settings.security.two_factor_auth}
                                onCheckedChange={(checked) => handleSettingChange("security", "two_factor_auth", checked)}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <Label>Login Notifications</Label>
                                <p className="text-sm text-gray-500">Get notified of new login attempts</p>
                            </div>
                            <Switch
                                checked={settings.security.login_notifications}
                                onCheckedChange={(checked) => handleSettingChange("security", "login_notifications", checked)}
                            />
                        </div>
                        <div>
                            <Label htmlFor="session_timeout">Session Timeout (minutes)</Label>
                            <Select
                                value={settings.security.session_timeout}
                                onValueChange={(value) => handleSettingChange("security", "session_timeout", value)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="15">15 minutes</SelectItem>
                                    <SelectItem value="30">30 minutes</SelectItem>
                                    <SelectItem value="60">1 hour</SelectItem>
                                    <SelectItem value="120">2 hours</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <Button 
                        onClick={() => saveSettings("security")}
                        disabled={isSaving}
                    >
                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Save Security
                    </Button>
                </CardContent>
            </Card>

            {/* Password Change */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Lock className="h-5 w-5" />
                        <div>
                            <CardTitle>Change Password</CardTitle>
                            <CardDescription>Update your account password</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="current_password">Current Password</Label>
                            <div className="relative">
                                <Input
                                    id="current_password"
                                    type={showPassword ? "text" : "password"}
                                    value={passwordForm.current_password}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                                    placeholder="Enter current password"
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </Button>
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="new_password">New Password</Label>
                            <Input
                                id="new_password"
                                type="password"
                                value={passwordForm.new_password}
                                onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                                placeholder="Enter new password"
                            />
                        </div>
                        <div>
                            <Label htmlFor="confirm_password">Confirm New Password</Label>
                            <Input
                                id="confirm_password"
                                type="password"
                                value={passwordForm.confirm_password}
                                onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                                placeholder="Confirm new password"
                            />
                        </div>
                    </div>
                    <Button onClick={changePassword}>
                        <Lock className="mr-2 h-4 w-4" />
                        Change Password
                    </Button>
                </CardContent>
            </Card>

            {/* Display Settings */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Palette className="h-5 w-5" />
                        <div>
                            <CardTitle>Display Settings</CardTitle>
                            <CardDescription>Customize your interface preferences</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="theme">Theme</Label>
                            <Select
                                value={settings.display.theme}
                                onValueChange={(value) => handleSettingChange("display", "theme", value)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="light">Light</SelectItem>
                                    <SelectItem value="dark">Dark</SelectItem>
                                    <SelectItem value="auto">Auto</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="language">Language</Label>
                            <Select
                                value={settings.display.language}
                                onValueChange={(value) => handleSettingChange("display", "language", value)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="en">English</SelectItem>
                                    <SelectItem value="hi">Hindi</SelectItem>
                                    <SelectItem value="gu">Gujarati</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="timezone">Timezone</Label>
                            <Select
                                value={settings.display.timezone}
                                onValueChange={(value) => handleSettingChange("display", "timezone", value)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Asia/Kolkata">India (IST)</SelectItem>
                                    <SelectItem value="Asia/Dubai">Dubai (GST)</SelectItem>
                                    <SelectItem value="America/New_York">New York (EST)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="currency">Currency</Label>
                            <Select
                                value={settings.display.currency}
                                onValueChange={(value) => handleSettingChange("display", "currency", value)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="INR">Indian Rupee (₹)</SelectItem>
                                    <SelectItem value="USD">US Dollar ($)</SelectItem>
                                    <SelectItem value="EUR">Euro (€)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <Button 
                        onClick={() => saveSettings("display")}
                        disabled={isSaving}
                    >
                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Save Display
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
};

export default Settings;
