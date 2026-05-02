import { useState, useEffect } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { initCrashReporter } from "@/lib/crashReporter";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import {
    Menu, Home, Users, Map, Calendar, BarChart, Settings, LogOut, Wallet,
    Percent, Building2, MapPin, CreditCard, MessageSquare, Headphones, Shield,
    Server, ChevronDown, LayoutDashboard, CheckSquare, FileClock, ChevronRight,
    Activity, FileX, Image, Vault, BarChart3, ShieldAlert, ExternalLink, FileEdit,
} from "lucide-react";
import {
    Collapsible, CollapsibleContent, CollapsibleTrigger,
} from "@/components/ui/collapsible";

const AdminLayout = () => {
    const { user, logout } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [expandedMenus, setExpandedMenus] = useState([]);
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        initCrashReporter('admin');
    }, []);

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
            subItems: [
                { title: "User Management", path: "/admin/users", icon: Users },
            ],
        },
        // {
        //     id: "vendors",
        //     title: "Vendor Approval",
        //     icon: Building2,
        //     path: "/admin/vendors",
        // },
        {
            id: "vendorManagement",
            title: "Vendor Management",
            icon: Building2,
            path: "/admin/vendorManagement",
            subItems: [
                { title: "Vendor Management", path: "/admin/vendorManagement", icon: Building2 },
                { title: "Vendor approval", path: "/admin/vendors", icon: Shield },
                { title: "Vendor performance", path: "/admin/vendorPerformance", icon: BarChart },
                {
                    title: "Trek Listing",
                    icon: Map,
                    path: "/admin/trekApprovals",
                    subItems: [
                        { title: "Dashboard", path: "/admin/trekApprovals?id=dashboard", icon: LayoutDashboard },
                        { title: "Approvals", path: "/admin/trekApprovals?id=approvals", icon: CheckSquare },
                        { title: "Audit Logs", path: "/admin/trekApprovals?id=audit", icon: FileClock },
                    ]
                },
                {
                    id: "inventory",
                    title: "Trek Inventory",
                    icon: Map,
                    path: "/admin/inventory",
                    subItems: [
                        { title: "TBR Management", path: "/admin/inventory", icon: Map },
                        { title: "Change Requests", path: "/admin/inventory/tbr-change-requests", icon: FileEdit },
                    ]
                },
            ]
        },
        {
            id: "account",
            title: "Accounts",
            icon: Building2,
            path: "/admin/vendorCommission",
            subItems: [
                { id: "finance", title: "Finance", icon: CreditCard, path: "/admin/finance" },
                { id: "complianceAnalytics", title: "Tax & Compliance", icon: Building2, path: "/admin/complianceAnalytics" },
                {
                    title: "Payout Management",
                    path: "/admin/payout",
                    icon: Wallet,
                    subItems: [
                        { title: "Payout Control", path: "/admin/payout?id=payout-panel", icon: Vault },
                        { title: "Manual Requests", path: "/admin/payout?id=manual", icon: LayoutDashboard },
                        { title: "Support Tickets", path: "/admin/payout?id=disputes", icon: LayoutDashboard },
                        { title: "Audit Trail (TBRs)", path: "/admin/payout?id=tbrs", icon: LayoutDashboard },
                    ]
                },
                {
                    id: "coupons",
                    title: "Coupon Management",
                    path: "/admin/coupons",
                    icon: Percent,
                    subItems: [
                        { title: "Dashboard", path: "/admin/coupons?id=dashboard", icon: LayoutDashboard },
                        { title: "Platform Coupons", path: "/admin/coupons?id=platform", icon: Percent },
                        { title: "Partner Coupons", path: "/admin/coupons?id=normal", icon: Percent },
                        { title: "Special Deals", path: "/admin/coupons?id=special", icon: Percent },
                        { title: "Premium Elite", path: "/admin/coupons?id=premium", icon: Percent },
                        { title: "Influencers", path: "/admin/coupons?id=influencer", icon: Users },
                        { title: "Audit Logs", path: "/admin/coupons?id=audit", icon: FileClock },
                        { title: "Visual Customization", path: "/admin/coupons?id=customize", icon: Image },
                        { title: "Global Settings", path: "/admin/coupons?id=settings", icon: Settings }
                    ],
                },
                { title: "Customer Refund", path: "/admin/finance/customer-refund", icon: Building2 },
                { title: "Omani faq Management", path: "/admin/OmniFAQ", icon: Building2 }
            ]
        },
        // {
        //     id: "vendorCommission",
        //     title: "Commission Manager",
        //     icon: Building2,
        //     path: "/admin/vendorCommission",
        // },
        { id: "contacts", title: "Unified Support", icon: Building2, path: "/admin/contact" },
        // {
        //     id: "complianceAnalytics",
        //     title: "Compliance Analytics",
        //     icon: Building2,
        //     path: "/admin/complianceAnalytics",
        // },
        // {
        //     id: "approvals",
        //     title: "Trek Listing",
        //     icon: Building2,
        //     path: "/admin/trekApprovals",
        //     subItems: [
        //         {
        //             title: "Dashboard",
        //             path: "/admin/trekApprovals?id=dashboard",
        //         },
        //         {
        //             title: "Approvals",
        //             path: "/admin/trekApprovals?id=approvals",
        //         },
        //         {
        //             title: "Audit Logs",
        //             path: "/admin/trekApprovals?id=audit",
        //         },
        //     ],
        // },
        // {
            // id: "inventory",
            // title: "Trek Inventory",
            // icon: Map,
            // path: "/admin/inventory",
        // },
        // {
        //     id: "vendors",
        //     title: "Vendor Performance",
        //     icon: Building2,
        //     path: "/admin/vendorPerformance",
        // },
        // {
        //     id: "OmniFAQ",
        //     title: "OmniFAQ",
        //     icon: Building2,
        //     path: "/admin/OmniFAQ"
        // },
        {
            id: "reviewsFeedback",
            title: "Reviews and Feedback",
            icon: MessageSquare,
            path: "/admin/reviewsFeedback",
            subItems: [
                { title: "Overview", path: "/admin/reviewsFeedback?id=overview", icon: LayoutDashboard },
                { title: "Reviews", path: "/admin/reviewsFeedback?id=reviews", icon: MessageSquare },
                { title: "Vendors", path: "/admin/reviewsFeedback?id=vendors", icon: Building2 },
                { title: "Audit Trail", path: "/admin/reviewsFeedback?id=audit-logs", icon: FileClock }
            ]
        },
        { id: "personalizedTrek", title: "Personalized Treks Admin", icon: Map, path: "/admin/personalizedTreksAdmin" },
        // {
        //     id: "liveChat",
        //     title: "Live Chat",
        //     icon: MessageSquare,
        //     path: "/admin/liveChat"
        // },
        { id: "supportDashboard", title: "Support Dashboard", icon: LayoutDashboard, path: "/admin/supportDashboard" },
        { id: "vendorSupportChat", title: "Vendor Support Chat", icon: Headphones, path: "/admin/vendor-support-chat" },
        {
            id: "discoveryPanel",
            title: "Discovery Panel",
            icon: LayoutDashboard,
            path: "/admin/discovery",
            external: false,
            subItems: [],
        },
        // {
        //     id: "treks",
        //     title: "Trek Management",
        //     icon: Map,
        //     path: "/admin/treks",
        //     subItems: [
        //         {
        //             title: "All Treks",
        //             path: "/admin/treks",
        //             icon: Map,
        //         },
        //         {
        //             title: "Categories",
        //             path: "/admin/treks/categories",
        //             icon: Building2,
        //         },
        //         {
        //             title: "Safety Guidelines",
        //             path: "/admin/treks/safety",
        //             icon: Shield,
        //         },
        //         {
        //             title: "Batch Management",
        //             path: "/admin/treks/batches",
        //             icon: Building2,
        //         },
        //     ],
        // },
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
        // {
        //     id: "coupons",
        //     title: "Coupon Management",
        //     icon: Percent,
        //     path: "/admin/coupons",
        //     subItems: [
        //         { title: "Dashboard", path: "/admin/coupons?id=dashboard", icon: LayoutDashboard },
        //         { title: "Platform Coupons", path: "/admin/coupons?id=platform", icon: Percent },
        //         { title: "Partner Coupons", path: "/admin/coupons?id=normal", icon: Percent },
        //         { title: "Special Deals", path: "/admin/coupons?id=special", icon: Percent },
        //         { title: "Premium Elite", path: "/admin/coupons?id=premium", icon: Percent },
        //         { title: "Influencers", path: "/admin/coupons?id=influencer", icon: Users },
        //         { title: "Audit Logs", path: "/admin/coupons?id=audit", icon: FileClock },
        //         { title: "Global Settings", path: "/admin/coupons?id=settings", icon: Settings }
        //     ],
        // },
        {
            id: "communications",
            title: "Communications",
            icon: MessageSquare,
            path: "/admin/communications",
            subItems: [
                {
                    title: "Overview",
                    path: "/admin/communications",
                    icon: LayoutDashboard,
                },
                {
                    title: "Templates",
                    path: "/admin/communications/templates",
                    icon: Building2,
                },
                {
                    title: "Email Campaigns",
                    path: "/admin/communications/email",
                    icon: MessageSquare,
                },
                {
                    title: "Push Notifications",
                    path: "/admin/communications/push",
                    icon: Building2,
                },
                {
                    title: "Scheduled Messages",
                    path: "/admin/communications/scheduled",
                    icon: Calendar,
                },
                {
                    title: "Alerts",
                    path: "/admin/communications/alerts",
                    icon: Building2,
                },
            ],
        },
        // {
        //     id: "chats",
        //     title: "Customer Chats",
        //     icon: MessageSquare,
        //     path: "/admin/chats",
        //     subItems: [],
        // },
        // {
        //     id: "support",
        //     title: "Support",
        //     icon: Headphones,
        //     path: "/admin/support",
        //     subItems: [
        //         {
        //             title: "Overview",
        //             path: "/admin/support",
        //             icon: LayoutDashboard,
        //         },
        //         {
        //             title: "Complaints",
        //             path: "/admin/support/complaints",
        //             icon: Building2,
        //         },
        //         {
        //             title: "Vendor Issues",
        //             path: "/admin/support/vendor-issues",
        //             icon: Building2,
        //         },
        //         {
        //             title: "Refunds",
        //             path: "/admin/support/refunds",
        //             icon: Building2,
        //         },
        //         {
        //             title: "Routing",
        //             path: "/admin/support/routing",
        //             icon: Building2,
        //         },
        //     ],
        // },
        // {
        //     id: "locations",
        //     title: "Location Management",
        //     icon: MapPin,
        //     path: "/admin/locations",
        //     subItems: [
        //         {
        //             title: "Overview",
        //             path: "/admin/locations",
        //             icon: LayoutDashboard,
        //         },
        //         {
        //             title: "Cities",
        //             path: "/admin/locations/cities",
        //             icon: Building2,
        //         },
        //         {
        //             title: "States",
        //             path: "/admin/locations/states",
        //             icon: MapPin,
        //         },
        //         {
        //             title: "Mapping",
        //             path: "/admin/locations/mapping",
        //             icon: Map,
        //         },
        //         {
        //             title: "Pickup Points",
        //             path: "/admin/locations/pickup",
        //             icon: MapPin,
        //         },
        //         {
        //             title: "Weather",
        //             path: "/admin/locations/weather",
        //             icon: Building2,
        //         },
        //     ],
        // },
        { id: "destinations", title: "Destinations", icon: Map, path: "/admin/destinations", subItems: [] },
        { id: "activities", title: "Activities", icon: Activity, path: "/admin/activities", subItems: [] },
        { id: "cancellation-policies", title: "Cancellation Policies", icon: FileX, path: "/admin/cancellation-policies", subItems: [] },
        {
            id: "badgeAdmin",
            title: "Badge Admin",
            icon: CreditCard,
            path: "/admin/badge?id=DASHBOARD",
            subItems: [
                { title: 'DASHBOARD', path: '/admin/badge?id=DASHBOARD', icon: LayoutDashboard },
                { title: 'BADGE_MASTER', path: '/admin/badge?id=BADGE_MASTER', icon: Settings },
                { title: 'USAGE', path: '/admin/badge?id=USAGE', icon: BarChart3 },
                { title: 'AUDIT', path: '/admin/badge?id=AUDIT', icon: ShieldAlert },
            ]
        },
        {
            id: "roles",
            title: "Roles & Permissions",
            icon: Shield,
            path: "/admin/roles",
            subItems: [
                { title: "Overview", path: "/admin/roles", icon: LayoutDashboard },
                { title: "Permissions", path: "/admin/roles/permissions", icon: Shield },
                { title: "Assigned Permissions", path: "/admin/roles/activity", icon: Shield },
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
        {
            id: "analytics",
            title: "Analytics & Status",
            icon: BarChart,
            path: "/admin/analytics",
            subItems: [
                { title: "Platform Overview", path: "/admin/analytics", icon: BarChart3 },
                { title: "Crash Logs", path: "/admin/analytics/crashes", icon: ShieldAlert },
            ],
        },
        // {
        //     id: "banners",
        //     title: "Banner Management",
        //     icon: Image,
        //     path: "/admin/banners",
        //     subItems: [
        //         {
        //             title: "Banner Type",
        //             path: "/admin/banners/type",
        //             icon: Building2,
        //         },
        //         {
        //             title: "Banner Items",
        //             path: "/admin/banners/items",
        //             icon: Image,
        //         },
        //     ],
        // },
        // {
        //     id: "withdrawals",
        //     title: "Withdrawals",
        //     icon: Wallet,
        //     path: "/admin/withdrawals",
        //     subItems: [],
        // },
        // {
        //     id: "settings",
        //     title: "Settings",
        //     icon: Settings,
        //     path: "/admin/settings",
        //     subItems: [],
        // },
    ];

    // ─── Helper: get all menu IDs whose paths match the current route ───────────
    const getActiveMenuIds = (items, parentId = null) => {
        const currentFull = location.pathname + location.search;
        const activeIds = [];

        for (const item of items) {
            const hasSubItems = item.subItems && item.subItems.length > 0;
            const id = item.id || item.path;

            if (hasSubItems) {
                // Check if any child (or grandchild) matches
                const childMatch = item.subItems.some(sub => {
                    if (sub.subItems?.length) {
                        return sub.subItems.some(nested =>
                            currentFull === nested.path || location.pathname === nested.path
                        );
                    }
                    return currentFull === sub.path || location.pathname === sub.path;
                });

                if (childMatch) {
                    if (item.id) activeIds.push(item.id);
                    // Also expand nested sub-group if needed
                    for (const sub of item.subItems) {
                        if (sub.subItems?.length) {
                            const nestedMatch = sub.subItems.some(n =>
                                currentFull === n.path || location.pathname === n.path
                            );
                            if (nestedMatch) {
                                activeIds.push(`${item.id}-${sub.path}`);
                            }
                        }
                    }
                }
            }
        }
        return activeIds;
    };

    // ─── Auto-expand menus on route change ──────────────────────────────────────
    useEffect(() => {
        const activeIds = getActiveMenuIds(menuItems);
        setExpandedMenus(prev => {
            const merged = Array.from(new Set([...prev, ...activeIds]));
            return merged;
        });
    }, [location.pathname, location.search]);

    // ─── Toggle a menu open/closed ───────────────────────────────────────────────
    const toggleMenu = (menuId) => {
        setExpandedMenus(prev =>
            prev.includes(menuId)
                ? prev.filter(id => id !== menuId)
                : [...prev, menuId]
        );
    };

    // ─── Click handler: expand menu AND navigate to first sub-item ───────────────
    const handleParentClick = (item) => {
        const hasSubItems = item.subItems && item.subItems.length > 0;
        if (!hasSubItems) return;

        // Toggle expand state
        toggleMenu(item.id);

        // Navigate to first sub-item if not already on a child route
        const firstSub = item.subItems[0];
        if (firstSub) {
            const isAlreadyOnChild = item.subItems.some(sub => {
                if (sub.subItems?.length) {
                    return sub.subItems.some(n =>
                        (location.pathname + location.search) === n.path || location.pathname === n.path
                    );
                }
                return (location.pathname + location.search) === sub.path || location.pathname === sub.path;
            });

            if (!isAlreadyOnChild) {
                navigate(firstSub.path);
            }
        }
    };

    // ─── Same for sub-items that have nested children ────────────────────────────
    const handleSubItemClick = (parentId, subItem) => {
        const hasNested = subItem.subItems && subItem.subItems.length > 0;
        if (!hasNested) return;

        toggleMenu(`${parentId}-${subItem.path}`);

        const firstNested = subItem.subItems[0];
        if (firstNested) {
            const isAlreadyOnNested = subItem.subItems.some(n =>
                (location.pathname + location.search) === n.path || location.pathname === n.path
            );
            if (!isAlreadyOnNested) {
                navigate(firstNested.path);
            }
        }
    };

    const isMenuActive = (item) => {
        if (item.id === "dashboard") return location.pathname === "/admin";
        if (item.path) {
            return location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
        }
        return false;
    };

    const isSubItemActive = (path) => {
        return location.pathname === path || (location?.pathname + location?.search) === path;
    };

    return (
        <ErrorBoundary screenName="admin_layout">
        <div className="flex h-screen overflow-hidden">
            <div
                className="fixed inset-0 z-20 bg-black/50 lg:hidden"
                onClick={() => setSidebarOpen(false)}
                style={{ display: sidebarOpen ? "block" : "none" }}
            />
            <aside
                className={`fixed inset-y-0 left-0 z-30 w-64 flex-shrink-0 transform bg-gray-900 text-white transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-auto ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
                style={{ minWidth: "256px", maxWidth: "256px" }}
            >
                <div className="flex h-16 items-center justify-center px-4 bg-gray-800 border-b border-gray-700">
                    <Link to="/admin" className="flex items-center gap-2">
                        {/* BUGFIX [AV-30]: Replaced placeholder icon with actual Aorbo Treks logo. */}
                        <img src="/aorbo-logo.svg" alt="Aorbo Treks" className="h-9 w-auto" />
                        <span className="text-lg font-bold whitespace-nowrap">Aorbo Admin</span>
                    </Link>
                </div>
                <nav className="mt-2 px-2 h-[calc(100vh-5rem)] overflow-y-auto space-y-0.5">
                    {menuItems.map((item) => (
                        <div key={item.id}>
                            {item.subItems && item.subItems.length > 0 ? (
                                <Collapsible
                                    open={expandedMenus.includes(item.id)}
                                    onOpenChange={() => handleParentClick(item)}
                                >
                                    <CollapsibleTrigger
                                        className={`w-full group flex items-center justify-between px-4 py-2.5 text-white rounded-md transition-colors duration-200 ${
                                            isMenuActive(item) ? "bg-gray-700 text-white" : "hover:bg-gray-800 text-gray-100"
                                        }`}
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <item.icon className="h-5 w-5 flex-shrink-0" />
                                            <span className="text-sm font-medium truncate">{item.title}</span>
                                        </div>
                                        <div className="flex-shrink-0 ml-2">
                                            {expandedMenus.includes(item.id)
                                                ? <ChevronDown className="h-4 w-4" />
                                                : <ChevronRight className="h-4 w-4" />
                                            }
                                        </div>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent className="space-y-0.5 mt-1 pl-2">
                                        {item.subItems.map((subItem) => (
                                            <div key={subItem.path}>
                                                {subItem.subItems && subItem.subItems.length > 0 ? (
                                                    <Collapsible
                                                        open={expandedMenus.includes(`${item.id}-${subItem.path}`)}
                                                        onOpenChange={() => handleSubItemClick(item.id, subItem)}
                                                    >
                                                        <CollapsibleTrigger
                                                            className={`w-full flex items-center justify-between px-4 py-2 text-sm rounded-md transition-colors duration-200 ${
                                                                isSubItemActive(subItem.path)
                                                                    ? "bg-gray-700 text-white"
                                                                    : "text-gray-300 hover:bg-gray-800 hover:text-white"
                                                            }`}
                                                        >
                                                            <div className="flex items-center gap-2 min-w-0">
                                                                {subItem.icon && <subItem.icon className="h-4 w-4 flex-shrink-0" />}
                                                                <span className="truncate text-xs font-medium">{subItem.title}</span>
                                                            </div>
                                                            <div className="flex-shrink-0 ml-2">
                                                                {expandedMenus.includes(`${item.id}-${subItem.path}`)
                                                                    ? <ChevronDown className="h-3 w-3" />
                                                                    : <ChevronRight className="h-3 w-3" />
                                                                }
                                                            </div>
                                                        </CollapsibleTrigger>
                                                        <CollapsibleContent className="space-y-0.5 mt-0.5 pl-4">
                                                            {subItem.subItems.map((nestedItem) => (
                                                                <Link
                                                                    key={nestedItem.path}
                                                                    to={nestedItem.path}
                                                                    className={`flex items-center gap-2 px-4 py-1.5 rounded-md transition-colors duration-200 text-xs font-medium ${
                                                                        isSubItemActive(nestedItem.path)
                                                                            ? "bg-gray-700 text-white"
                                                                            : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
                                                                    }`}
                                                                >
                                                                    {nestedItem.icon && <nestedItem.icon className="h-3 w-3 flex-shrink-0" />}
                                                                    <span className="truncate">{nestedItem.title}</span>
                                                                </Link>
                                                            ))}
                                                        </CollapsibleContent>
                                                    </Collapsible>
                                                ) : (
                                                    <Link
                                                        to={subItem.path}
                                                        className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors duration-200 text-sm ${
                                                            isSubItemActive(subItem.path)
                                                                ? "bg-gray-700 text-white"
                                                                : "text-gray-300 hover:bg-gray-800 hover:text-white"
                                                        }`}
                                                    >
                                                        {subItem.icon && <subItem.icon className="h-4 w-4 flex-shrink-0" />}
                                                        <span className="truncate text-xs font-medium">{subItem.title}</span>
                                                    </Link>
                                                )}
                                            </div>
                                        ))}
                                    </CollapsibleContent>
                                </Collapsible>
                            ) : item.external ? (
                                <button
                                    onClick={() => window.open(item.path, '_blank', 'noopener,noreferrer')}
                                    className="w-full text-left flex items-center gap-3 px-4 py-2.5 rounded-md transition-colors duration-200 text-gray-100 hover:bg-gray-800"
                                >
                                    <item.icon className="h-5 w-5 flex-shrink-0" />
                                    <span className="text-sm font-medium truncate">{item.title}</span>
                                    <ExternalLink className="h-4 w-4 ml-auto flex-shrink-0" />
                                </button>
                            ) : (
                                <Link
                                    to={item.path}
                                    className={`flex items-center gap-3 px-4 py-2.5 rounded-md transition-colors duration-200 ${
                                        isMenuActive(item) ? "bg-gray-700 text-white" : "text-gray-100 hover:bg-gray-800"
                                    }`}
                                >
                                    <item.icon className="h-5 w-5 flex-shrink-0" />
                                    <span className="text-sm font-medium truncate">{item.title}</span>
                                </Link>
                            )}
                        </div>
                    ))}
                    <div className="border-t border-gray-700 mt-6 pt-4">
                        <button
                            onClick={logout}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-100 rounded-md hover:bg-gray-800 transition-colors duration-200"
                        >
                            <LogOut className="h-5 w-5 flex-shrink-0" />
                            <span className="text-sm font-medium">Logout</span>
                        </button>
                    </div>
                </nav>
            </aside>
            <div className="flex-1 min-w-0 flex flex-col">
                <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-10">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="block lg:hidden p-2 rounded-md text-gray-800 hover:bg-gray-100 transition-colors"
                    >
                        <Menu className="h-6 w-6" />
                    </button>
                    <div className="lg:hidden text-center flex-1">
                        <span className="font-bold text-gray-900">Aorbo Admin</span>
                    </div>
                    <div className="flex items-center space-x-4 ml-auto lg:ml-0">
                        <div className="hidden md:block text-right">
                            <p className="text-sm font-medium text-gray-900">{user?.name || "Admin"}</p>
                            <p className="text-xs text-gray-500">{user?.email || "admin@aorbo.com"}</p>
                        </div>
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center flex-shrink-0 font-bold text-lg">
                            {user?.name?.[0] || "A"}
                        </div>
                    </div>
                </header>
                <main className={`flex-1 bg-gray-50 ${location.pathname === "/admin/vendors" ? "" : "p-4 lg:p-8"} overflow-y-auto`}>
                    <Outlet />
                </main>
            </div>
        </div>
        </ErrorBoundary>
    );
};

export default AdminLayout;
