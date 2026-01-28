import { useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Menu, Home, LogOut, ChevronDown, ChevronRight } from "lucide-react";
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
            path: "/admin",
            subItems: [],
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
