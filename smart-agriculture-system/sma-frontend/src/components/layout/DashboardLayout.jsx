import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import {
  Sprout,
  LayoutDashboard,
  Brain,
  Scan,
  ShoppingCart,
  MessageSquare,
  Newspaper,
  Users,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Home,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { messageAPI } from "../../services/api";

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUnread = () => {
      messageAPI.getUnreadCount()
        .then((res) => setUnreadCount(res.data.unread_count || 0))
        .catch(() => {});
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const farmerLinks = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Predictions", path: "/dashboard/predictions", icon: Brain },
    { name: "Disease Detection", path: "/dashboard/diseases", icon: Scan },
    { name: "My Products", path: "/dashboard/my-products", icon: ShoppingCart },
    { name: "Marketplace", path: "/marketplace", icon: ShoppingCart },
    { name: "News", path: "/news", icon: Newspaper },
    { name: "Messages", path: "/dashboard/messages", icon: MessageSquare, badge: unreadCount },
  ];

  const buyerLinks = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Marketplace", path: "/marketplace", icon: ShoppingCart },
    { name: "News", path: "/news", icon: Newspaper },
    { name: "Messages", path: "/dashboard/messages", icon: MessageSquare, badge: unreadCount },
  ];

  const adminLinks = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Users", path: "/dashboard/users", icon: Users },
    { name: "Products", path: "/dashboard/all-products", icon: ShoppingCart },
    { name: "News Management", path: "/dashboard/news-manage", icon: Newspaper },
    { name: "Predictions", path: "/dashboard/predictions", icon: Brain },
    { name: "Disease Detection", path: "/dashboard/diseases", icon: Scan },
    { name: "Messages", path: "/dashboard/messages", icon: MessageSquare, badge: unreadCount },
  ];

  const getLinks = () => {
    if (user?.role === "admin") return adminLinks;
    if (user?.role === "buyer") return buyerLinks;
    return farmerLinks;
  };

  const links = getLinks();

  return (
    <div className="min-h-screen bg-cream-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-primary-950 text-white transform transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <Link to="/" className="flex items-center gap-2">
            <Sprout className="h-7 w-7 text-primary-400" />
            <span className="text-lg font-bold font-serif">EcoFarm</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User Info */}
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-700 flex items-center justify-center text-sm font-bold">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium">{user?.name}</p>
              <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="p-4 space-y-1">
          {links.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-primary-700 text-white"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <link.icon className="h-5 w-5" />
                {link.name}
                {link.badge > 0 && (
                  <span className="ml-auto w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
                    {link.badge > 9 ? "9+" : link.badge}
                  </span>
                )}
                {isActive && !link.badge && <ChevronRight className="h-4 w-4 ml-auto" />}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5 transition"
          >
            <Home className="h-5 w-5" />
            Back to Home
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-gray-400 hover:text-red-400 hover:bg-white/5 transition w-full"
          >
            <LogOut className="h-5 w-5" />
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-gray-100 px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-gray-600 hover:text-gray-900"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden lg:block">
              <h1 className="text-lg font-semibold text-gray-900">
                {links.find((l) => l.path === location.pathname)?.name || "Dashboard"}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">
                Welcome, <span className="font-medium text-gray-900">{user?.name}</span>
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
