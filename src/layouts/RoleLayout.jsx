import { useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Menu, Home, LogOut, ChevronDown, ChevronRight, Building2 } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const RoleLayout = ({roleType}) => {
    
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
            path: "/technical",
            subItems: [],
        },
        {
            id: "liveChat",
            title: "Live Chat",
            icon: Building2,
            path: "/technical/liveChat"
        },
    ];

    const isMenuActive = (item) => {
        if (location.pathname === item.path) {
            return true;
        }
        if (location.pathname.startsWith(`${item.path}/`)) {
            return true;
        }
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
                    <Link to="/technical" className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-aorbo-yellow flex items-center justify-center">
                            <span className="text-black font-bold text-lg">
                                {user?.name?.[0] || "A"}
                            </span>
                        </div>
                        <span className="text-xl font-bold">{user?.name || "Aorbo Admin"}</span>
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
                    <button onClick={logout} className="p-2 rounded-full text-gray-600 hover:text-red-600 hover:bg-red-50 transition-colors" title="Logout">
                        <LogOut className="h-5 w-5" />
                    </button>
                </header>
                <main className={`flex-1 ${location.pathname === "/admin/vendors" ? "" : "p-4 lg:p-8"} bg-gray-50 min-h-[calc(100vh-4rem)]`}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default RoleLayout;
