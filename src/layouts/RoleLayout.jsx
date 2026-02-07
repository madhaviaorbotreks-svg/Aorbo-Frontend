import { useState, useEffect } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Menu, Home, LogOut, ChevronDown, ChevronRight, MessageCircle } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

// Define menu items configuration
const getMenuItems = (roleType, roleSubtype) => {
  const baseMenuItems = [
    {
      id: "dashboard",
      title: "Dashboard",
      icon: Home,
      path: "", // Will be combined with basePath
      exact: true,
      subItems: [],
    },
    {
      id: "liveChat",
      title: "Live Chat",
      icon: MessageCircle,
      path: "liveChat",
      exact: false,
    },
  ];

  // Determine base path based on role
  let basePath;
  if (roleType === 4) {
    basePath = "/technical";
  } else if (roleType === 5) {
    basePath = "/account";
  } else if (roleType === 6) {
    basePath = "/agent";
  } else {
    basePath = "/";
  }

  // Map menu items with full paths
  return baseMenuItems.map(item => ({
    ...item,
    fullPath: item.path ? `${basePath}/${item.path}` : basePath,
    subItems: item.subItems?.map(sub => ({
      ...sub,
      fullPath: `${basePath}/${sub.path}`
    }))
  }));
};

const RoleLayout = ({ roleType, roleSubtype = "" }) => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState([]);
  const location = useLocation();
  
  const menuItems = getMenuItems(roleType, roleSubtype);

  // Auto-expand parent menu when child is active
  useEffect(() => {
    const activeMenuItem = menuItems.find(item => {
      if (item.exact) {
        return location.pathname === item.fullPath;
      }
      return location.pathname.startsWith(item.fullPath);
    });

    if (activeMenuItem && !expandedMenus.includes(activeMenuItem.id)) {
      setExpandedMenus(prev => [...prev, activeMenuItem.id]);
    }
  }, [location.pathname, menuItems]);

  const toggleMenu = (menuId) => {
    setExpandedMenus((prev) =>
      prev.includes(menuId)
        ? prev.filter((id) => id !== menuId)
        : [...prev, menuId]
    );
  };

  const isMenuActive = (item) => {
    if (item.exact) {
      return location.pathname === item.fullPath;
    }
    return location.pathname.startsWith(item.fullPath);
  };

  const isSubItemActive = (path) => {
    return location.pathname === path;
  };

  // Get role name for display
  const getRoleName = () => {
    switch(roleType) {
      case 4: return "Technical Support";
      case 5: return "Account Support";
      case 6: return "Agent";
      default: return "Support";
    }
  };

  // Get role-specific styles
  const getRoleStyles = () => {
    switch(roleType) {
      case 4:
        return {
          gradientFrom: "from-green-500",
          gradientTo: "to-emerald-600",
          activeGradient: "from-green-600 to-emerald-700"
        };
      case 5:
        return {
          gradientFrom: "from-purple-500",
          gradientTo: "to-indigo-600",
          activeGradient: "from-purple-600 to-indigo-700"
        };
      case 6:
        return {
          gradientFrom: "from-blue-500",
          gradientTo: "to-cyan-600",
          activeGradient: "from-blue-600 to-cyan-700"
        };
      default:
        return {
          gradientFrom: "from-gray-500",
          gradientTo: "to-gray-600",
          activeGradient: "from-gray-600 to-gray-700"
        };
    }
  };

  const roleStyles = getRoleStyles();

  return (
    <div className="flex min-h-screen">
      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-20 bg-black/50 transition-opacity lg:hidden ${
          sidebarOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={() => setSidebarOpen(false)}
      />
      
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 flex-shrink-0 transform bg-gray-900 text-white transition-all duration-300 ease-in-out lg:relative lg:z-auto lg:translate-x-0 lg:transform-none ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ minWidth: '256px', maxWidth: '256px' }}
      >
        {/* Sidebar header */}
        <div className="flex h-16 items-center justify-center px-4 bg-gray-800 border-b border-gray-700">
          <Link to={menuItems[0].fullPath} className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${roleStyles.gradientFrom} ${roleStyles.gradientTo} flex items-center justify-center shadow-lg`}>
              <span className="text-white font-bold text-lg">
                {(user?.name?.[0] || "S").toUpperCase()}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-gray-300">{getRoleName()}</span>
              <span className="text-base font-bold truncate max-w-[150px]">
                {user?.name || "Support Admin"}
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="mt-5 px-2 h-[calc(100vh-5rem)] overflow-y-auto pb-4">
          <div className="space-y-1">
            {menuItems.map((item) => (
              <div key={item.id} className="mb-1">
                {item.subItems && item.subItems.length > 0 ? (
                  <Collapsible
                    open={expandedMenus.includes(item.id)}
                    onOpenChange={() => toggleMenu(item.id)}
                  >
                    <CollapsibleTrigger
                      className={`w-full group flex items-center justify-between px-4 py-3 text-white hover:bg-white hover:bg-opacity-10 rounded-md transition-all duration-200 ${
                        isMenuActive(item)
                          ? `bg-gradient-to-r ${roleStyles.activeGradient} shadow-lg`
                          : ""
                      }`}
                    >
                      <div className="flex items-center">
                        <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                        <span className="font-medium">{item.title}</span>
                      </div>
                      {expandedMenus.includes(item.id) ? (
                        <ChevronDown className="h-4 w-4 flex-shrink-0" />
                      ) : (
                        <ChevronRight className="h-4 w-4 flex-shrink-0" />
                      )}
                    </CollapsibleTrigger>
                    <CollapsibleContent className="ml-4 mt-1 space-y-1">
                      {item.subItems.map((subItem) => (
                        <Link
                          key={subItem.path}
                          to={subItem.fullPath}
                          className={`block px-4 py-2.5 text-sm hover:bg-white hover:bg-opacity-10 rounded-md transition-all duration-200 ${
                            isSubItemActive(subItem.fullPath)
                              ? "bg-white bg-opacity-15 text-white font-medium"
                              : "text-gray-300"
                          }`}
                        >
                          {subItem.title}
                        </Link>
                      ))}
                    </CollapsibleContent>
                  </Collapsible>
                ) : (
                  <Link
                    to={item.fullPath}
                    className={`group flex items-center px-4 py-3 text-white hover:bg-white hover:bg-opacity-10 rounded-md transition-all duration-200 ${
                      isMenuActive(item)
                        ? `bg-gradient-to-r ${roleStyles.activeGradient} shadow-lg`
                        : ""
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                    <span className="font-medium">{item.title}</span>
                    {!item.exact && location.pathname.startsWith(item.fullPath) && (
                      <div className="ml-auto w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                    )}
                  </Link>
                )}
              </div>
            ))}
          </div>

          {/* Logout button */}
          <div className="mt-8 px-2">
            <button
              onClick={logout}
              className="w-full flex items-center px-4 py-3 text-red-400 hover:text-red-300 hover:bg-white hover:bg-opacity-5 rounded-md transition-all duration-200 group"
            >
              <LogOut className="mr-3 h-5 w-5 flex-shrink-0" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top header */}
        <header className="bg-white border-b h-16 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-10">
          <button
            onClick={() => setSidebarOpen(true)}
            className="block lg:hidden p-2 rounded-md text-gray-800 hover:bg-gray-100 transition-colors"
          >
            <Menu className="h-6 w-6" />
          </button>
          
          <div className="lg:hidden text-center flex-1">
            <span className="font-semibold text-lg text-gray-800">
              {getRoleName()}
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm font-medium text-gray-700">{user?.name}</div>
              <div className="text-xs text-gray-500">{user?.email}</div>
            </div>
            <div className={`h-10 w-10 rounded-full bg-gradient-to-br ${roleStyles.gradientFrom} ${roleStyles.gradientTo} text-white flex items-center justify-center shadow`}>
              <span className="font-bold text-lg">
                {(user?.name?.[0] || "A").toUpperCase()}
              </span>
            </div>
          </div>

          <button 
            onClick={logout} 
            className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-lg text-gray-700 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default RoleLayout;