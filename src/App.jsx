import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import "./lib/set-test-token.js"; // Load test token function
import Protected from "./components/auth/Protected";
import AuthRedirect from "./components/auth/AuthRedirect";
import Index from "./pages/Index";
import Login from "./pages/auth/Login";
import AdminLogin from "./pages/auth/AdminLogin";
import VendorLogin from "./pages/auth/VendorLogin";
import Register from "./pages/auth/Register";
import AdminLoginDebug from "./components/debug/AdminLoginDebug";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminVendors from "./pages/admin/Vendors";
import AdminTreks from "./pages/admin/Treks";
import AdminBookings from "./pages/admin/Bookings";
import VendorDashboard from "./pages/vendor/Dashboard";
import VendorTreks from "./pages/vendor/Treks";
import CreateTrek from "./pages/vendor/CreateTrek";

import BookingsCustomers from "./pages/vendor/BookingsCustomers";
import BookingDetails from "./pages/vendor/BookingDetails";
import ManageLocations from "./pages/vendor/ManageLocations";
import Payments from "./pages/vendor/Payments";
import Reviews from "./pages/vendor/Reviews";
import Messages from "./pages/vendor/Messages";
import Reports from "./pages/vendor/Reports";
import VendorSettings from "./pages/vendor/Settings";
import NotFound from "./pages/NotFound";
import AdminLayout from "./layouts/AdminLayout";
import VendorLayout from "./layouts/VendorLayout";
import RegistrationFlow from "./pages/auth/RegistrationFlow";
import RegistrationSuccess from "./pages/auth/RegistrationSuccess";
import VendorWithdrawals from "./pages/vendor/Withdrawals";
import VendorWallets from "./pages/vendor/Wallets";
import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Analytics from "./pages/admin/Analytics";
import AdminWithdrawals from "@/pages/admin/Withdrawals";
import AdminCoupons from "@/pages/admin/Coupons";
import VendorCoupons from "@/pages/vendor/Coupons";
import Destinations from "@/pages/vendor/Destinations";
import AdminActivities from "@/pages/admin/Activities";
import AdminCancellationPolicies from "@/pages/admin/CancellationPolicies";

// Import new vendor pages
import Performance from "@/pages/vendor/Performance";
import Support from "@/pages/vendor/Support";
import ServiceLocations from "@/pages/vendor/ServiceLocations";
import Profile from "@/pages/vendor/Profile";
import EditDetails from "@/pages/vendor/EditDetails";
import Kyc from "@/pages/vendor/Kyc";
import TrekCaptains from "@/pages/vendor/TrekCaptains";
import Registration from "@/pages/vendor/Registration";
import KycOnboarding from "@/pages/vendor/KycOnboarding";
import VendorRegistration from "@/pages/auth/VendorRegistration";
import VendorOTPVerification from "@/pages/auth/VendorOTPVerification";

// Import new admin pages
import AdminUsers from "./pages/admin/Users";
import AdminUserActivity from "./pages/admin/users/Activity";
import AdminUserTickets from "./pages/admin/users/Tickets";
import AdminUserEmergency from "./pages/admin/users/Emergency";
import AdminVendorPerformance from "./pages/admin/Performance.tsx";
import AdminTrekCategories from "./pages/admin/treks/Categories";
import AdminTrekSafety from "./pages/admin/treks/Safety";
import AdminTrekBatches from "./pages/admin/treks/Batches";
import AdminBookingCancellations from "./pages/admin/bookings/Cancellations";
import AdminBookingPaymentLogs from "./pages/admin/bookings/PaymentLogs";
import AdminBookingAdjustments from "./pages/admin/bookings/Adjustments";
import AdminBookingReconciliation from "./pages/admin/bookings/Reconciliation";
import AdminCouponTracking from "./pages/admin/coupons/Tracking";
import AdminCouponAssign from "./pages/admin/coupons/Assign";
import AdminCouponCampaigns from "./pages/admin/coupons/Campaigns";
import AdminCommunications from "./pages/admin/Communications";
import AdminCommunicationTemplates from "./pages/admin/communications/Templates";
import AdminCommunicationEmail from "./pages/admin/communications/Email";
import AdminCommunicationPush from "./pages/admin/communications/Push";
import AdminCommunicationScheduled from "./pages/admin/communications/Scheduled";
import AdminCommunicationAlerts from "./pages/admin/communications/Alerts";
import AdminSupport from "./pages/admin/Support";
import AdminSupportRole from "./pages/admin/SupportRole.tsx";
import AdminSupportComplaints from "./pages/admin/support/Complaints";
import AdminSupportVendorIssues from "./pages/admin/support/VendorIssues";
import AdminDisputes from "./pages/admin/support/Disputes";
import AdminSupportRefunds from "./pages/admin/support/Refunds";
import AdminSupportRouting from "./pages/admin/support/Routing";
import AdminLocations from "./pages/admin/Locations";
import AdminDestinations from "./pages/admin/Destinations";
import AdminLocationCities from "./pages/admin/locations/Cities";
import AdminLocationStates from "./pages/admin/locations/States";
import AdminLocationMapping from "./pages/admin/locations/Mapping";
import AdminLocationPickup from "./pages/admin/locations/Pickup";
import AdminLocationWeather from "./pages/admin/locations/Weather";
import AdminFinance from "./pages/admin/Finance.tsx";
import AdminFinanceSales from "./pages/admin/finance/Sales";
import AdminFinanceSettlements from "./pages/admin/finance/Settlements";
import AdminFinanceTax from "./pages/admin/finance/Tax";
import AdminFinanceManualPayments from "./pages/admin/finance/ManualPayments";
import AdminRoles from "./pages/admin/Roles.tsx";
import AdminRolesAdmin from "./pages/admin/roles/Admin";
import AdminRolesPermissions from "./pages/admin/roles/Permissions";
import AdminRolesActivity from "./pages/admin/roles/Activity";
import AdminRoles2FA from "./pages/admin/roles/TwoFactorAuth";
import AdminSystem from "./pages/admin/System";
import AdminSystemApiKeys from "./pages/admin/system/ApiKeys";
import AdminSystemVersion from "./pages/admin/system/Version";
import AdminSystemMaintenance from "./pages/admin/system/Maintenance";
import AdminSystemPolicies from "./pages/admin/system/Policies";
import AdminSystemHealth from "./pages/admin/system/Health";
import AdminSettings from "./pages/admin/Settings";
import AdminBannerType from "./pages/admin/banners/BannerType";
import AdminBannerItems from "./pages/admin/banners/BannerItems";
import AdminChats from "./pages/admin/Chats";
import AdminContacts from "./pages/admin/Contacts.tsx";
import AdminComplianceAnalytics from "./pages/admin/ComplianceAnalytics.tsx";
import AdminApprovals from "./pages/admin/Approvals.tsx";
import AdminInventory from "./pages/admin/Inventory.tsx";
import AdminOmniFAQ from "./pages/admin/OmniFAQ.tsx";
import AdminReviewsFeedback from "./pages/admin/ReviewsFeedback.tsx";
import AdminPersonalizedTreks from "./pages/admin/PersonalizedTreks.tsx";
import AdminVendorManagement from "./pages/admin/VendorManagement.tsx";
import Vendor from "./pages/TrekVendor/Vendor.jsx";
import VendorCommission from "./pages/admin/VendorCommission.tsx";
import AdminSupportDashboard from "./pages/admin/SupportDashboard.tsx";
import AdminLiveChat from "./pages/admin/LiveChat.tsx";
import AdminChat from "./pages/admin/AdminChat.tsx";
import RoleLogin from "./pages/auth/RoleLogin";
import RoleLayout from "./layouts/RoleLayout.jsx";

const queryClient = new QueryClient();

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <BrowserRouter>
                    <div className="min-h-screen bg-gray-50">
                        <Routes>
                            <Route path="/" element={<Index />} />
                            <Route
                                path="/login"
                                element={
                                    <AuthRedirect>
                                        <Login />
                                    </AuthRedirect>
                                }
                            />
                            <Route
                                path="/admin/login"
                                element={
                                    <AuthRedirect>
                                        <AdminLogin />
                                    </AuthRedirect>
                                }
                            />
                            <Route
                                path="/vendor/login"
                                element={
                                    <AuthRedirect>
                                        {/* <VendorLogin /> */}
                                        <Vendor/>
                                    </AuthRedirect>
                                }
                            />
                            <Route
                                path="/agent/login"
                                element={
                                    <AuthRedirect>
                                        <RoleLogin roleType={6}/>
                                    </AuthRedirect>
                                }
                            />
                            <Route
                                path="/account/login"
                                element={
                                    <AuthRedirect>
                                        <RoleLogin roleType={5}/>
                                    </AuthRedirect>
                                }
                            />
                            <Route
                                path="/technical/login"
                                element={
                                    <AuthRedirect>
                                        <RoleLogin roleType={4}/>
                                    </AuthRedirect>
                                }
                            />
                            <Route
                                path="/register"
                                element={
                                    <AuthRedirect>
                                        <Register />
                                    </AuthRedirect>
                                }
                            />
                            <Route
                                path="/debug/admin-login"
                                element={<AdminLoginDebug />}
                            />
                            <Route
                                path="/registration-flow"
                                element={<RegistrationFlow />}
                            />
                            <Route
                                path="/registration-success"
                                element={<RegistrationSuccess />}
                            />
                            <Route
                                path="/vendor/registration"
                                element={
                                // <VendorRegistration />
                                <Vendor/>
                            }
                            />
                            <Route
                                path="/vendor/otp-verification"
                                element={<VendorOTPVerification />}
                            />
                            <Route
                                path="/vendor/kyc-onboarding"
                                element={<KycOnboarding />}
                            />
                            <Route
                                path="/admin"
                                element={
                                    <Protected>
                                        <AdminLayout />
                                    </Protected>
                                }
                            >
                                <Route index element={<AdminDashboard />} />
                                <Route path="users" element={<AdminUsers />} />
                                <Route
                                    path="users/activity"
                                    element={<AdminUserActivity />}
                                />
                                <Route
                                    path="users/tickets"
                                    element={<AdminUserTickets />}
                                />
                                <Route
                                    path="users/emergency"
                                    element={<AdminUserEmergency />}
                                />
                                <Route
                                    path="vendors"
                                    element={<AdminVendors />}
                                />
                                <Route
                                    path="vendorManagement"
                                    element={<AdminVendorManagement/>}
                                />
                                <Route
                                    path='vendorCommission'
                                    element={<VendorCommission/>}
                                />
                                <Route
                                    path="complianceAnalytics"
                                    element={<AdminComplianceAnalytics/>}
                                />
                                <Route
                                    path="trekApprovals"
                                    element={<AdminApprovals/>}
                                />
                                <Route
                                    path="supportDashboard"
                                    element={<AdminSupportDashboard/>}
                                />
                                <Route
                                    path="contact"
                                    element={<AdminContacts/>}
                                />
                                <Route
                                    path="inventory"
                                    element={<AdminInventory/>}
                                />
                                <Route
                                    path="OmniFAQ"
                                    element={<AdminOmniFAQ/>}
                                />
                                <Route
                                    path="reviewsFeedback"
                                    element={<AdminReviewsFeedback/>}
                                />
                                <Route
                                    path="personalizedTreksAdmin"
                                    element={<AdminPersonalizedTreks/>}
                                />
                                <Route
                                    path="vendorPerformance"
                                    element={<AdminVendorPerformance />}
                                />
                                <Route path="treks" element={<AdminTreks />} />
                                <Route
                                    path="treks/categories"
                                    element={<AdminTrekCategories />}
                                />
                                <Route
                                    path="treks/safety"
                                    element={<AdminTrekSafety />}
                                />
                                <Route
                                    path="treks/batches"
                                    element={<AdminTrekBatches />}
                                />
                                <Route
                                    path="bookings"
                                    element={<AdminBookings />}
                                />
                                <Route
                                    path="bookings/cancellations"
                                    element={<AdminBookingCancellations />}
                                />
                                <Route
                                    path="bookings/payment-logs"
                                    element={<AdminBookingPaymentLogs />}
                                />
                                <Route
                                    path="bookings/adjustments"
                                    element={<AdminBookingAdjustments />}
                                />
                                <Route
                                    path="bookings/reconciliation"
                                    element={<AdminBookingReconciliation />}
                                />
                                <Route
                                    path="coupons"
                                    element={<AdminCoupons />}
                                />
                                <Route
                                    path="coupons/tracking"
                                    element={<AdminCouponTracking />}
                                />
                                <Route
                                    path="coupons/assign"
                                    element={<AdminCouponAssign />}
                                />
                                <Route
                                    path="coupons/campaigns"
                                    element={<AdminCouponCampaigns />}
                                />
                                <Route
                                    path="communications"
                                    element={<AdminCommunications />}
                                />
                                <Route
                                    path="communications/templates"
                                    element={<AdminCommunicationTemplates />}
                                />
                                <Route
                                    path="communications/email"
                                    element={<AdminCommunicationEmail />}
                                />
                                <Route
                                    path="communications/push"
                                    element={<AdminCommunicationPush />}
                                />
                                <Route
                                    path="communications/scheduled"
                                    element={<AdminCommunicationScheduled />}
                                />
                                <Route
                                    path="communications/alerts"
                                    element={<AdminCommunicationAlerts />}
                                />
                                <Route
                                    path="support"
                                    element={<AdminSupport />}
                                />
                                <Route
                                    path="support/complaints"
                                    element={<AdminSupportComplaints />}
                                />
                                <Route
                                    path="support/vendor-issues"
                                    element={<AdminSupportVendorIssues />}
                                />
                                <Route
                                    path="support/disputes"
                                    element={<AdminDisputes />}
                                />
                                <Route
                                    path="support/refunds"
                                    element={<AdminSupportRefunds />}
                                />
                                <Route
                                    path="support/routing"
                                    element={<AdminSupportRouting />}
                                />
                                <Route
                                    path="locations"
                                    element={<AdminLocations />}
                                />
                                <Route
                                    path="locations/cities"
                                    element={<AdminLocationCities />}
                                />
                                <Route
                                    path="locations/states"
                                    element={<AdminLocationStates />}
                                />
                                <Route
                                    path="locations/mapping"
                                    element={<AdminLocationMapping />}
                                />
                                <Route
                                    path="locations/pickup"
                                    element={<AdminLocationPickup />}
                                />
                                <Route
                                    path="locations/weather"
                                    element={<AdminLocationWeather />}
                                />
                                <Route
                                    path="destinations"
                                    element={<AdminDestinations />}
                                />
                                <Route
                                    path="activities"
                                    element={<AdminActivities />}
                                />
                                <Route
                                    path="cancellation-policies"
                                    element={<AdminCancellationPolicies />}
                                />
                                <Route
                                    path="finance"
                                    element={<AdminFinance />}
                                />
                                <Route
                                    path="finance/sales"
                                    element={<AdminFinanceSales />}
                                />
                                <Route
                                    path="finance/settlements"
                                    element={<AdminFinanceSettlements />}
                                />
                                <Route
                                    path="finance/tax"
                                    element={<AdminFinanceTax />}
                                />
                                <Route
                                    path="finance/manual-payments"
                                    element={<AdminFinanceManualPayments />}
                                />
                                <Route path="liveChat" element={<AdminChat role='admin'/>} />
                                <Route path="roles" element={<AdminRoles />} />
                                <Route
                                    path="roles/admin"
                                    element={<AdminRolesAdmin />}
                                />
                                <Route
                                    path="roles/permissions"
                                    element={<AdminRolesPermissions />}
                                />
                                <Route
                                    path="roles/activity"
                                    element={<AdminRolesActivity />}
                                />
                                <Route
                                    path="roles/2fa"
                                    element={<AdminRoles2FA />}
                                />
                                <Route
                                    path="system"
                                    element={<AdminSystem />}
                                />
                                <Route
                                    path="system/api-keys"
                                    element={<AdminSystemApiKeys />}
                                />
                                <Route
                                    path="system/version"
                                    element={<AdminSystemVersion />}
                                />
                                <Route
                                    path="system/maintenance"
                                    element={<AdminSystemMaintenance />}
                                />
                                <Route
                                    path="system/policies"
                                    element={<AdminSystemPolicies />}
                                />
                                <Route
                                    path="system/health"
                                    element={<AdminSystemHealth />}
                                />
                                <Route
                                    path="settings"
                                    element={<AdminSettings />}
                                />
                                <Route
                                    path="analytics"
                                    element={<Analytics />}
                                />
                                <Route
                                    path="withdrawals"
                                    element={<AdminWithdrawals />}
                                />
                                <Route
                                    path="banners/type"
                                    element={<AdminBannerType />}
                                />
                                <Route
                                    path="banners/items"
                                    element={<AdminBannerItems />}
                                />
                                <Route
                                    path="chats"
                                    element={<AdminChats />}
                                />
                            </Route>
                            <Route
                                path="/vendor"
                                element={
                                    <Protected role="vendor">
                                        <VendorLayout />
                                    </Protected>
                                }
                            >
                                <Route index element={<VendorDashboard />} />
                                <Route path="treks" element={<VendorTreks />} />
                                <Route
                                    path="create-trek"
                                    element={<CreateTrek />}
                                />

                                <Route
                                    path="bookings-customers"
                                    element={<BookingsCustomers />}
                                />
                                <Route
                                    path="bookings/batch/:batchId"
                                    element={<BookingDetails />}
                                />
                                <Route
                                    path="bookings/:id"
                                    element={<BookingDetails />}
                                />
                                <Route
                                    path="manage-locations"
                                    element={<ManageLocations />}
                                />
                                <Route path="payments" element={<Payments />} />
                                <Route path="reviews" element={<Reviews />} />
                                <Route path="messages" element={<Messages />} />
                                <Route path="reports" element={<Reports />} />
                                <Route
                                    path="settings"
                                    element={<VendorSettings />}
                                />
                                <Route
                                    path="withdrawals"
                                    element={<VendorWithdrawals />}
                                />
                                <Route
                                    path="wallets"
                                    element={<VendorWallets />}
                                />
                                <Route
                                    path="coupons"
                                    element={<VendorCoupons />}
                                />
                                <Route
                                    path="destinations"
                                    element={<Destinations />}
                                />
                                <Route
                                    path="performance"
                                    element={<Performance />}
                                />
                                <Route path="support" element={<Support />} />
                                <Route
                                    path="service-locations"
                                    element={<ServiceLocations />}
                                />
                                <Route path="profile" element={<Profile />} />
                                <Route
                                    path="edit-details"
                                    element={<EditDetails />}
                                />
                                <Route path="kyc" element={<Kyc />} />
                                <Route
                                    path="trek-captains"
                                    element={<TrekCaptains />}
                                />
                                <Route
                                    path="registration"
                                    element={<Registration />}
                                />
                            </Route>
                            <Route
                                path="/account"
                                element={
                                    <Protected role={5}>
                                        <RoleLayout roleType={5} roleSubtype="account" />
                                    </Protected>
                                }
                            >
                                <Route index element={<AdminSupportRole />} />
                                <Route path="liveChat" element={<AdminLiveChat role='account'/>} />
                            </Route>
                            <Route
                                path="/technical"
                                element={
                                    <Protected role={4}>
                                        <RoleLayout roleType={4} roleSubtype="technical"/>
                                    </Protected>
                                }
                            >
                                <Route index element={<AdminSupportRole />} />
                                <Route path="liveChat" element={<AdminLiveChat role='technical' />} />
                            </Route>
                            <Route
                                path="/agent"
                                element={
                                    <Protected role={6}>
                                        <RoleLayout roleType={6} roleSubtype="agent" />
                                    </Protected>
                                }
                            >
                                <Route index element={<AdminSupportRole />} />
                                <Route path="liveChat" element={<AdminLiveChat role='agent' />} />
                            </Route>
                            
                            <Route path="*" element={<NotFound />} />
                        </Routes>
                        <Toaster />
                    </div>
                </BrowserRouter>
            </AuthProvider>
        </QueryClientProvider>
    );
}

export default App;
