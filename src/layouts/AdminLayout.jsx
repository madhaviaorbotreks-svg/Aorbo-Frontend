import { useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
    Menu,
    Home,
    Users,
    Map,
    Calendar,
    BarChart,
    Settings,
    LogOut,
    Wallet,
    Percent,
    Building2,
    MapPin,
    CreditCard,
    MessageSquare,
    Headphones,
    Shield,
    Server,
    ChevronDown,
    LayoutDashboard,
    CheckSquare,
    FileClock,
    ChevronRight,
    Activity,
    FileX,
    Image,
} from "lucide-react";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";

const AdminLayout = () => {
    const { user, logout } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [expandedMenus, setExpandedMenus] = useState([]);
    const location = useLocation();

    const toggleMenu = (menuId) => {
        setExpandedMenus((prev) =>
            prev.includes(menuId)
                ? prev.filter((id) => id !== menuId)
                : [...prev, menuId]
        );
    };

    const menuItems = [
        {
            id: "dashboard",
            title: "Dashboard",
            icon: Home,
            path: "/admin",
            subItems: [],
        },
        {
            id: "users",
            title: "User Management",
            icon: Users,
            path: "/admin/users",
            // subItems: [
            //     {
            //         title: "All Users",
            //         path: "/admin/users",
            //     },
            //     {
            //         title: "User Activity",
            //         path: "/admin/users/activity",
            //     },
            //     {
            //         title: "Support Tickets",
            //         path: "/admin/users/tickets",
            //     },
            //     {
            //         title: "Emergency Contacts",
            //         path: "/admin/users/emergency",
            //     },
            // ],
        },
        {
            id: "vendors",
            title: "Vendor Approval",
            icon: Building2,
            path: "/admin/vendors",
        },
        {
            id: "vendorManagement",
            title: "Vendor Management",
            icon: Building2,
            path: "/admin/vendorManagement",
        },
        {
            id: "vendorCommission",
            title: "Commission Manager",
            icon: Building2,
            path: "/admin/vendorCommission",
        },
        {
            id: "contacts",
            title: "Unified Support",
            icon: Building2,
            path: "/admin/contact",
        },
        {
            id: "complianceAnalytics",
            title: "Compliance Analytics",
            icon: Building2,
            path: "/admin/complianceAnalytics",
        },
        {
            id: "approvals",
            title: "Trek Listing",
            icon: Building2,
            path: "/admin/trekApprovals",
            subItems: [
                {
                    title: "Dashboard",
                    path: "/admin/trekApprovals?id=dashboard",
                },
                {
                    title: "Approvals",
                    path: "/admin/trekApprovals?id=approvals",
                },
                {
                    title: "Audit Logs",
                    path: "/admin/trekApprovals?id=audit",
                },
            ],
        },
        {
            id: "inventory",
            title: "Trek Inventory",
            icon: Map,
            path: "/admin/inventory",
        },
        {
            id: "vendors",
            title: "Vendor Performance",
            icon: Building2,
            path: "/admin/vendorPerformance",
        },
        {
            id: "OmniFAQ",
            title: "OmniFAQ",
            icon: Building2,
            path: "/admin/OmniFAQ"
        },
        {
            id: "reviewsFeedback",
            title: "Reviews and Feedback",
            icon: Building2,
            path: "/admin/reviewsFeedback",
            subItems:[
                {
                    title: "Overview",
                    path: "/admin/reviewsFeedback?id=overview",
                },
                {
                    title: "Reviews",
                    path: "/admin/reviewsFeedback?id=reviews",
                },
                {
                    title: "Vendors",
                    path: "/admin/reviewsFeedback?id=vendors",
                },
                {
                    title: "Audit Trail",
                    path: "/admin/reviewsFeedback?id=audit-logs",
                }
            ]
        },
        {
            id: "personalizedTrek",
            title: "Personalized Treks Admin",
            icon: Building2,
            path: "/admin/personalizedTreksAdmin"
        },
        {
            id: "liveChat",
            title: "Live Chat",
            icon: Building2,
            path: "/admin/liveChat"
        },
        // liveChat
        {
            id: "supportDashboard",
            title: "Support Dashboard",
            icon: Building2,
            path: "/admin/supportDashboard"
        },
        {
            id: "treks",
            title: "Trek Management",
            icon: Map,
            path: "/admin/treks",
            subItems: [
                {
                    title: "All Treks",
                    path: "/admin/treks",
                },
                {
                    title: "Categories",
                    path: "/admin/treks/categories",
                },
                {
                    title: "Safety Guidelines",
                    path: "/admin/treks/safety",
                },
                {
                    title: "Batch Management",
                    path: "/admin/treks/batches",
                },
            ],
        },
        // {
        //     id: "bookings",
        //     title: "Booking Management",
        //     icon: Calendar,
        //     path: "/admin/bookings",
        //     subItems: [
        //         {
        //             title: "All Bookings",
        //             path: "/admin/bookings",
        //         },
        //         {
        //             title: "Cancellations",
        //             path: "/admin/bookings/cancellations",
        //         },
        //         {
        //             title: "Payment Logs",
        //             path: "/admin/bookings/payment-logs",
        //         },
        //         {
        //             title: "Adjustments",
        //             path: "/admin/bookings/adjustments",
        //         },
        //         {
        //             title: "Reconciliation",
        //             path: "/admin/bookings/reconciliation",
        //         },
        //     ],
        // },
        {
            id: "coupons",
            title: "Coupon Management",
            icon: Percent,
            path: "/admin/coupons",
            subItems: [
                {
                    title: "All Coupons",
                    path: "/admin/coupons",
                },
                {
                    title: "Tracking",
                    path: "/admin/coupons/tracking",
                },
                {
                    title: "Assign Coupons",
                    path: "/admin/coupons/assign",
                },
                {
                    title: "Campaigns",
                    path: "/admin/coupons/campaigns",
                },
            ],
        },
        {
            id: "communications",
            title: "Communications",
            icon: MessageSquare,
            path: "/admin/communications",
            subItems: [
                {
                    title: "Overview",
                    path: "/admin/communications",
                },
                {
                    title: "Templates",
                    path: "/admin/communications/templates",
                },
                {
                    title: "Email Campaigns",
                    path: "/admin/communications/email",
                },
                {
                    title: "Push Notifications",
                    path: "/admin/communications/push",
                },
                {
                    title: "Scheduled Messages",
                    path: "/admin/communications/scheduled",
                },
                {
                    title: "Alerts",
                    path: "/admin/communications/alerts",
                },
            ],
        },
        {
            id: "chats",
            title: "Customer Chats",
            icon: MessageSquare,
            path: "/admin/chats",
            subItems: [],
        },
        {
            id: "support",
            title: "Support",
            icon: Headphones,
            path: "/admin/support",
            subItems: [
                {
                    title: "Overview",
                    path: "/admin/support",
                },
                {
                    title: "Complaints",
                    path: "/admin/support/complaints",
                },
                {
                    title: "Vendor Issues",
                    path: "/admin/support/vendor-issues",
                },
                {
                    title: "Refunds",
                    path: "/admin/support/refunds",
                },
                {
                    title: "Routing",
                    path: "/admin/support/routing",
                },
            ],
        },
        {
            id: "locations",
            title: "Location Management",
            icon: MapPin,
            path: "/admin/locations",
            subItems: [
                {
                    title: "Overview",
                    path: "/admin/locations",
                },
                {
                    title: "Cities",
                    path: "/admin/locations/cities",
                },
                {
                    title: "States",
                    path: "/admin/locations/states",
                },
                {
                    title: "Mapping",
                    path: "/admin/locations/mapping",
                },
                {
                    title: "Pickup Points",
                    path: "/admin/locations/pickup",
                },
                {
                    title: "Weather",
                    path: "/admin/locations/weather",
                },
            ],
        },
        {
            id: "destinations",
            title: "Destinations",
            icon: Map,
            path: "/admin/destinations",
            subItems: [],
        },
        {
            id: "activities",
            title: "Activities",
            icon: Activity,
            path: "/admin/activities",
            subItems: [],
        },
        {
            id: "cancellation-policies",
            title: "Cancellation Policies",
            icon: FileX,
            path: "/admin/cancellation-policies",
            subItems: [],
        },
        // {
        //     id: "finance",
        //     title: "Finance",
        //     icon: CreditCard,
        //     path: "/admin/finance",
        //     subItems: [
        //         {
        //             title: "Overview",
        //             path: "/admin/finance",
        //         },
        //         {
        //             title: "Sales",
        //             path: "/admin/finance/sales",
        //         },
        //         {
        //             title: "Settlements",
        //             path: "/admin/finance/settlements",
        //         },
        //         {
        //             title: "Tax",
        //             path: "/admin/finance/tax",
        //         },
        //         {
        //             title: "Manual Payments",
        //             path: "/admin/finance/manual-payments",
        //         },
        //     ],
        // },
        {
            id: "roles",
            title: "Roles & Permissions",
            icon: Shield,
            path: "/admin/roles",
            subItems: [
                {
                    title: "Overview",
                    path: "/admin/roles",
                },
                // {
                //     title: "Admin Roles",
                //     path: "/admin/roles/admin",
                // },
                // {
                //     title: "Permissions",
                //     path: "/admin/roles/permissions",
                // },
                // {
                //     title: "Activity Logs",
                //     path: "/admin/roles/activity",
                // },
                // {
                //     title: "2FA Settings",
                //     path: "/admin/roles/2fa",
                // },
            ],
        },
        // {
        //     id: "system",
        //     title: "System",
        //     icon: Server,
        //     path: "/admin/system",
        //     subItems: [
        //         {
        //             title: "Overview",
        //             path: "/admin/system",
        //         },
        //         {
        //             title: "API Keys",
        //             path: "/admin/system/api-keys",
        //         },
        //         {
        //             title: "Version Info",
        //             path: "/admin/system/version",
        //         },
        //         {
        //             title: "Maintenance",
        //             path: "/admin/system/maintenance",
        //         },
        //         {
        //             title: "Policies",
        //             path: "/admin/system/policies",
        //         },
        //         {
        //             title: "Health",
        //             path: "/admin/system/health",
        //         },
        //     ],
        // },
        // {
        //     id: "analytics",
        //     title: "Analytics",
        //     icon: BarChart,
        //     path: "/admin/analytics",
        //     subItems: [],
        // },
        {
            id: "banners",
            title: "Banner Management",
            icon: Image,
            path: "/admin/banners",
            subItems: [
                {
                    title: "Banner Type",
                    path: "/admin/banners/type",
                },
                {
                    title: "Banner Items",
                    path: "/admin/banners/items",
                },
            ],
        },
        // {
        //     id: "withdrawals",
        //     title: "Withdrawals",
        //     icon: Wallet,
        //     path: "/admin/withdrawals",
        //     subItems: [],
        // },
        {
            id: "settings",
            title: "Settings",
            icon: Settings,
            path: "/admin/settings",
            subItems: [],
        },
    ];

    const isMenuActive = (item) => {
        // For exact matches
        if (location.pathname === item.path) {
            return true;
        }
        
        // For sub-paths, make sure it's not just a prefix match
        // e.g., /admin/coupons should not match /admin
        // Only match if the path starts with item.path followed by a slash
        if (location.pathname.startsWith(`${item.path}/`)) {
            return true;
        }
        
        // Special case for dashboard - only match exact /admin path
        if (item.id === "dashboard") {
            return location.pathname === "/admin";
        }
        
        return false;
    };

    const isSubItemActive = (path) => {
        return location.pathname === path;
    };

    return (
        <div className="flex min-h-screen">
            <div
                className="fixed inset-0 z-20 bg-black/50 lg:hidden"
                onClick={() => setSidebarOpen(false)}
                style={{
                    display: sidebarOpen ? "block" : "none",
                }}
            />
            <aside
                className={`fixed inset-y-0 left-0 z-30 w-64 flex-shrink-0 transform bg-gray-900 text-white transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-auto ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                }`}
                style={{ minWidth: '256px', maxWidth: '256px' }}
            >
                <div className="flex h-16 items-center justify-center px-4 bg-gray-800">
                    <Link to="/admin" className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-aorbo-yellow flex items-center justify-center">
                            <span className="text-black font-bold text-lg">
                                A
                            </span>
                        </div>
                        <span className="text-xl font-bold">Aorbo Admin</span>
                    </Link>
                </div>
                <nav className="mt-5 px-2 h-[calc(100vh-5rem)] overflow-y-auto">
                    {menuItems.map((item) => (
                        <div key={item.id} className="mb-1">
                            {item.subItems && item.subItems.length > 0 ? (
                                <Collapsible
                                    open={expandedMenus.includes(item.id)}
                                    onOpenChange={() => toggleMenu(item.id)}
                                >
                                    <CollapsibleTrigger
                                        className={`w-full group flex items-center justify-between px-4 py-3 text-white hover:bg-white hover:bg-opacity-10 rounded-md transition-all ${
                                            isMenuActive(item)
                                                ? "bg-white bg-opacity-10"
                                                : ""
                                        }`}
                                    >
                                        <div className="flex items-center">
                                            <item.icon className="mr-3 h-5 w-5" />
                                            <span>{item.title}</span>
                                        </div>
                                        {expandedMenus.includes(item.id) ? (
                                            <ChevronDown className="h-4 w-4" />
                                        ) : (
                                            <ChevronRight className="h-4 w-4" />
                                        )}
                                    </CollapsibleTrigger>
                                    <CollapsibleContent className="ml-4 mt-1">
                                        {item.subItems.map((subItem) => (
                                            <Link
                                                key={subItem.path}
                                                to={subItem.path}
                                                className={`block px-4 py-2 text-sm text-gray-300 hover:bg-white hover:bg-opacity-10 rounded-md transition-all ${
                                                    isSubItemActive(
                                                        subItem.path
                                                    )
                                                        ? "bg-white bg-opacity-10 text-white"
                                                        : ""
                                                }`}
                                            >
                                                {subItem.title}
                                            </Link>
                                        ))}
                                    </CollapsibleContent>
                                </Collapsible>
                            ) : (
                                <Link
                                    to={item.path}
                                    className={`group flex items-center px-4 py-3 text-white hover:bg-white hover:bg-opacity-10 rounded-md transition-all ${
                                        isMenuActive(item)
                                            ? "bg-white bg-opacity-10"
                                            : ""
                                    }`}
                                >
                                    <item.icon className="mr-3 h-5 w-5" />
                                    <span>{item.title}</span>
                                </Link>
                            )}
                        </div>
                    ))}
                    <button
                        onClick={logout}
                        className="w-full mt-4 group flex items-center px-4 py-3 text-white hover:bg-white hover:bg-opacity-10 rounded-md transition-all"
                    >
                        <LogOut className="mr-3 h-5 w-5" />
                        <span>Logout</span>
                    </button>
                </nav>
            </aside>
            <div className="flex-1 min-w-0">
                <header className="bg-white border-b h-16 flex items-center justify-between px-4 lg:px-8">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="block lg:hidden p-2 rounded-md text-gray-800 hover:bg-gray-100"
                    >
                        <Menu className="h-6 w-6" />
                    </button>
                    <div className="lg:hidden text-center flex-1">
                        <span className="font-semibold text-lg">
                            Aorbo Admin
                        </span>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="hidden md:block">
                            <span className="text-sm font-medium">
                                {user?.name}
                            </span>
                        </div>
                        <div className="h-8 w-8 rounded-full bg-gray-900 text-white flex items-center justify-center">
                            <span className="font-medium">
                                {user?.name?.[0] || "A"}
                            </span>
                        </div>
                    </div>
                </header>
                <main className={`flex-1 ${location.pathname === "/admin/vendors" ? "" : "p-4 lg:p-8"} bg-gray-50 min-h-[calc(100vh-4rem)]`}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
