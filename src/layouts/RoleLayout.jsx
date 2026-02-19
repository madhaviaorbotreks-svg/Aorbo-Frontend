import { useState, useEffect } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Menu, Home, LogOut, ChevronDown, ChevronRight, MessageCircle, Users, Map,
  BarChart, Settings, Wallet, Percent, Building2, CreditCard, MessageSquare, Shield,
  LayoutDashboard, CheckSquare, FileClock, Activity, FileX } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const getPermissionIdsFromUser = (permissions) => {
  return permissions
    .map(p =>
      Object.keys(PERMISSION_MENU_MAP).find(
        key => PERMISSION_MENU_MAP[key] === p.name
      )
    )
    .filter(Boolean);
};

const filterMenuByIds = (menu, allowedIds) => {
  const filterItems = (items) => {
    return items
      .map(item => {
        const isAllowed = allowedIds.includes(item.id);
        const filteredSubItems = item.subItems?.length
          ? filterItems(item.subItems)
          : [];
        if (isAllowed || filteredSubItems.length > 0) {
          return {
            ...item,
            subItems: filteredSubItems
          };
        }

        return null;
      })
      .filter(Boolean);
  };
  return filterItems(menu);
};


const PERMISSION_MENU_MAP = {
  dashboard: "Dashboard",
  liveChat: "Live Chat",
  adminDashboard: "Admin Dashboard",
  // users: "User Management",
  userList: "User Management",
  // vendorManagement: "Vendor Management",
  vendorList: "Vendor Management",
  vendorApproval: "Vendor Approval",
  vendorPerformance: "Vendor Performance",
  trekListing: "Trek Listing",
  // trekDashboard: "Trek Dashboard",
  // trekApprovals: "Approvals",
  // trekAuditLogs: "Audit Logs",
  // account: "Accounts",
  inventory: "Trek Inventory",
  finance: "Finance",
  taxCompliance: "Tax & Compliance",
  payouts: "Payout Management",
  coupons: "Coupon Management",
  // couponDashboard: "Coupon Dashboard",
  // platformCoupons: "Platform Coupons",
  // partnerCoupons: "Partner Coupons",
  // specialDeals: "Special Deals",
  // premiumElite: "Premium Elite",
  // influencers: "Influencers",
  // couponAuditLogs: "Audit Logs",
  // globalSettings: "Global Settings",
  refunds: "Customer Refund",
  omniFAQ: "Omani FAQ Management",
  contacts: "Unified Support",
  reviewsFeedback: "Reviews and Feedback",
  // reviewsOverview: "Reviews Overview",
  // reviewsList: "Reviews",
  // reviewsVendors: "Vendors",
  // reviewsAuditTrail: "Audit Trail",
  personalizedTrek: "Personalized Treks Admin",
  destinations: "Destinations",
  activities: "Activities",
  "cancellation-policies": "Cancellation Policies",
  // roles: "Roles & Permissions",
  // rolesOverview: "Roles Overview",
  // permissions: "Permissions",
  // assignedPerms: "Assigned Permissions",
};

const baseMenuItems = [
  { id: "dashboard", title: "Dashboard", icon: Home, path: "/role", exact: true, subItems: [] },
  { id: "liveChat",  title: "Live Chat", icon: MessageCircle, path: "/role/liveChat", exact: false, subItems: [] },
];

const adminMenuItems = [
  ...baseMenuItems,
  { id: "adminDashboard", title: "Admin Dashboard", icon: Home, path: "/role/dashboard", subItems: [] },
  {
    id: "users",
    title: "User Management",
    icon: Users,
    path: "/role/users",
    subItems: [
      { id: "userList", title: "User Management", path: "/role/users", icon: Users },
    ],
  },
  {
    id: "vendorManagement",
    title: "Vendor Management",
    icon: Building2,
    path: "/role/vendorManagement",
    subItems: [
      { id: "vendorList",        title: "Vendor Management",  path: "/role/vendorManagement",  icon: Building2 },
      { id: "vendorApproval",    title: "Vendor Approval",    path: "/role/vendors",           icon: Shield    },
      { id: "vendorPerformance", title: "Vendor Performance", path: "/role/vendorPerformance", icon: BarChart  },
      {
        id: "trekListing",
        title: "Trek Listing",
        path: "/role/trekApprovals",
        icon: Map,
        subItems: [
          { id: "trekDashboard",  title: "Dashboard",  path: "/role/trekApprovals?id=dashboard", icon: LayoutDashboard },
          { id: "trekApprovals",  title: "Approvals",  path: "/role/trekApprovals?id=approvals", icon: CheckSquare     },
          { id: "trekAuditLogs",  title: "Audit Logs", path: "/role/trekApprovals?id=audit",     icon: FileClock       },
        ],
      },
    ],
  },
  {
    id: "account",
    title: "Accounts",
    icon: CreditCard,
    path: "/role/vendorCommission",
    subItems: [
      { id: "inventory",         title: "Trek Inventory",       path: "/role/inventory",           icon: Map        },
      { id: "finance",           title: "Finance",              path: "/role/finance",             icon: CreditCard },
      { id: "taxCompliance",     title: "Tax & Compliance",     path: "/role/complianceAnalytics", icon: Building2  },
      { id: "payouts",           title: "Payout Management",    path: "/role/payouts",             icon: Wallet     },
      {
        id: "coupons",
        title: "Coupon Management",
        path: "/role/coupons",
        icon: Percent,
        subItems: [
          { id: "couponDashboard",  title: "Dashboard",        path: "/role/coupons?id=dashboard",  icon: LayoutDashboard },
          { id: "platformCoupons",  title: "Platform Coupons", path: "/role/coupons?id=platform",   icon: Percent         },
          { id: "partnerCoupons",   title: "Partner Coupons",  path: "/role/coupons?id=normal",     icon: Percent         },
          { id: "specialDeals",     title: "Special Deals",    path: "/role/coupons?id=special",    icon: Percent         },
          { id: "premiumElite",     title: "Premium Elite",    path: "/role/coupons?id=premium",    icon: Percent         },
          { id: "influencers",      title: "Influencers",      path: "/role/coupons?id=influencer", icon: Users           },
          { id: "couponAuditLogs",  title: "Audit Logs",       path: "/role/coupons?id=audit",      icon: FileClock       },
          { id: "globalSettings",   title: "Global Settings",  path: "/role/coupons?id=settings",   icon: Settings        },
        ],
      },
      { id: "refunds",  title: "Customer Refund",      path: "/role/refunds", icon: Building2 },
      { id: "omniFAQ",  title: "Omani FAQ Management", path: "/role/OmniFAQ", icon: Building2 },
    ],
  },
  { id: "contacts", title: "Unified Support", icon: MessageSquare, path: "/role/contact", subItems: [] },
  {
    id: "reviewsFeedback",
    title: "Reviews and Feedback",
    icon: MessageSquare,
    path: "/role/reviewsFeedback",
    subItems: [
      { id: "reviewsOverview",   title: "Overview",    path: "/role/reviewsFeedback?id=overview",   icon: LayoutDashboard },
      { id: "reviewsList",       title: "Reviews",     path: "/role/reviewsFeedback?id=reviews",    icon: MessageSquare   },
      { id: "reviewsVendors",    title: "Vendors",     path: "/role/reviewsFeedback?id=vendors",    icon: Building2       },
      { id: "reviewsAuditTrail", title: "Audit Trail", path: "/role/reviewsFeedback?id=audit-logs", icon: FileClock       },
    ],
  },
  { id: "personalizedTrek",      title: "Personalized Treks",    icon: Map,      path: "/role/personalizedTreksAdmin", subItems: [] },
  { id: "destinations",          title: "Destinations",          icon: Map,      path: "/role/destinations",           subItems: [] },
  { id: "activities",            title: "Activities",            icon: Activity, path: "/role/activities",             subItems: [] },
  { id: "cancellation-policies", title: "Cancellation Policies", icon: FileX,    path: "/role/cancellation-policies",  subItems: [] },
  {
    id: "roles",
    title: "Roles & Permissions",
    icon: Shield,
    path: "/role/roles",
    subItems: [
      { id: "rolesOverview",     title: "Overview",             path: "/role/roles",             icon: LayoutDashboard },
      { id: "permissions",       title: "Permissions",          path: "/role/roles/permissions", icon: Shield          },
      { id: "assignedPerms",     title: "Assigned Permissions", path: "/role/roles/activity",    icon: Shield          },
    ],
  },
];

// ── Recursive sub-item renderer ──────────────────────────────────────────────
const SubItems = ({ items, depth = 0, expandedMenus, toggleMenu, location }) => (
  <div className={`space-y-1 ${depth > 0 ? "ml-3 border-l border-gray-700 pl-2" : ""}`}>
    {items.map((sub) => {
      const hasChildren = sub.subItems && sub.subItems.length > 0;
      const isActive    = location.pathname === sub.path ||
                          location.pathname + location.search === sub.path;

      if (hasChildren) {
        const isOpen = expandedMenus.includes(sub.path);
        return (
          <Collapsible key={sub.path} open={isOpen} onOpenChange={() => toggleMenu(sub.path)}>
            <CollapsibleTrigger
              className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md transition-all duration-200
                ${isActive
                  ? `bg-gradient-to-r text-white`
                  : "text-gray-300 hover:bg-white/10"}`}
            >
              <div className="flex items-center gap-2">
                {sub.icon && <sub.icon className="h-4 w-4 flex-shrink-0" />}
                <span>{sub.title}</span>
              </div>
              {isOpen
                ? <ChevronDown  className="h-3 w-3 flex-shrink-0" />
                : <ChevronRight className="h-3 w-3 flex-shrink-0" />}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SubItems
                items={sub.subItems}
                depth={depth + 1}
                expandedMenus={expandedMenus}
                toggleMenu={toggleMenu}
                location={location}
              />
            </CollapsibleContent>
          </Collapsible>
        );
      }

      return (
        <Link
          key={sub.path}
          to={sub.path}
          className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-all duration-200
            ${isActive
              ? "bg-white/20 text-white font-medium"
              : "text-gray-300 hover:bg-white/10"}`}
        >
          {sub.icon && <sub.icon className="h-4 w-4 flex-shrink-0" />}
          <span>{sub.title}</span>
        </Link>
      );
    })}
  </div>
);

// ── Main Layout ───────────────────────────────────────────────────────────────
const RoleLayout = () => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState([]);
  const location = useLocation();
  const allowedIds = getPermissionIdsFromUser(user?.permissions || []);
  const filteredMenu = filterMenuByIds(adminMenuItems, allowedIds);
  const sidebarItems = [...baseMenuItems, ...(filteredMenu || [])];
  const dashboardItem = sidebarItems.find(item => item.id === "dashboard");
  const homePath = dashboardItem?.path || "/role";
  useEffect(() => {
    sidebarItems.forEach(item => {
      const isMatch =
        location.pathname === item.path ||
        location.pathname.startsWith(item.path + "/");
      if (isMatch && !expandedMenus.includes(item.id)) {
        setExpandedMenus(prev => [...prev, item.id]);
      }
    });
  }, [location.pathname, sidebarItems]);

  const toggleMenu = (id) =>
    setExpandedMenus(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );

  const isItemActive = (item) => {
    const p = item.fullPath || item.path;
    if (item.exact) return location.pathname === p;
    return location.pathname === p || location.pathname.startsWith(p + "/");
  };

  return (
    <div className="flex min-h-screen">
      <div
        className={`fixed inset-0 z-20 bg-black/50 transition-opacity lg:hidden ${
          sidebarOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={() => setSidebarOpen(false)}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 flex-shrink-0 bg-gray-900 text-white
          transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        style={{ minWidth: 256, maxWidth: 256 }}
      >
        <div className="flex h-16 items-center justify-center px-4 bg-gray-800 border-b border-gray-700">
          <Link to={homePath} className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg`}>
              <span className="text-white font-bold text-lg">
                {(user?.name?.[0] || "A").toUpperCase()}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-gray-400">{user?.role?.name || "Agent"}</span>
              <span className="text-sm font-bold truncate max-w-[140px]">
                {user?.name || "User"}
              </span>
            </div>
          </Link>
        </div>
        <nav className="mt-4 px-2 h-[calc(100vh-4rem)] overflow-y-auto pb-6 space-y-1">
          {sidebarItems.length > 0 ? (
            sidebarItems.map((item) => {
              const hasChildren = item.subItems && item.subItems.length > 0;
              const active = isItemActive(item);
              const isOpen = expandedMenus.includes(item.id);
              const itemPath = item.fullPath || item.path;
              if (hasChildren) {
                return (
                  <Collapsible key={item.id} open={isOpen} onOpenChange={() => toggleMenu(item.id)}>
                    <CollapsibleTrigger
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-md
                        transition-all duration-200 text-white hover:bg-white/10
                        ${active ? `bg-gradient-to-r from-blue-600 to-purple-600 shadow-md` : ""}`}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon className="h-5 w-5 flex-shrink-0" />
                        <span className="font-medium text-sm">{item.title}</span>
                      </div>
                      {isOpen
                        ? <ChevronDown className="h-4 w-4 flex-shrink-0 text-gray-400" />
                        : <ChevronRight className="h-4 w-4 flex-shrink-0 text-gray-400" />}
                    </CollapsibleTrigger>
                    <CollapsibleContent className="mt-1 ml-2">
                      <SubItems
                        items={item.subItems}
                        expandedMenus={expandedMenus}
                        toggleMenu={toggleMenu}
                        location={location}
                      />
                    </CollapsibleContent>
                  </Collapsible>
                );
              }
              return (
                <Link
                  key={item.id}
                  to={itemPath}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-md text-white
                    transition-all duration-200 hover:bg-white/10
                    ${active ? `bg-gradient-to-r from-blue-600 to-purple-600 shadow-md` : ""}`}
                >
                  <item.icon className="h-5 w-5 flex-shrink-0" />
                  <span className="font-medium text-sm">{item.title}</span>
                </Link>
              );
            })
          ) : (
            <div className="text-center text-gray-400 py-4">
              No menu items available
            </div>
          )}
          <div className="pt-6">
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-3 text-red-400
                hover:text-red-300 hover:bg-white/5 rounded-md transition-all duration-200"
            >
              <LogOut className="h-5 w-5 flex-shrink-0" />
              <span className="font-medium text-sm">Logout</span>
            </button>
          </div>
        </nav>
      </aside>
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b h-16 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-10 shadow-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="block lg:hidden p-2 rounded-md text-gray-700 hover:bg-gray-100"
          >
            <Menu className="h-6 w-6" />
          </button>
          <span className="lg:hidden font-semibold text-gray-800">{user?.role?.name || "Agent"}</span>
          <div className="hidden lg:flex items-center gap-4 ml-auto">
            <div className="text-right">
              <div className="text-sm font-medium text-gray-700">{user?.name}</div>
              <div className="text-xs text-gray-400">{user?.email}</div>
            </div>
            <div className={`h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center shadow font-bold text-lg`}>
              {(user?.name?.[0] || "A").toUpperCase()}
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600
                hover:text-red-600 hover:bg-red-50 transition-colors text-sm font-medium"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-6 bg-gray-50 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default RoleLayout;