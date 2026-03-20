import { useState, useEffect } from "react";
import {
  Menu,
  X,
  Home,
  CheckCircle,
  LogOut,
  User,
  ChevronRight,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/Auth/useAuth";

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [activeItem, setActiveItem] = useState("dashboard");

  const menuItems = [
    {
      id: "dashboard",
      route: "/",
      name: "Dashboard",
      icon: Home,
      description: "Overview & Analytics",
    },
    {
      id: "response-management",
      route: "/management",
      name: "Response Management",
      icon: CheckCircle,
      description: "Review & Approve",
    },
  ];

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Actualiza activeItem según la URL actual
  useEffect(() => {
    const currentItem = menuItems.find((item) => item.route === location.pathname);
    if (currentItem) {
      setActiveItem(currentItem.id);
    }
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-200/20 to-pink-200/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-gradient-to-tr from-blue-200/20 to-purple-200/20 rounded-full blur-3xl"></div>
      </div>

      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
          style={{ cursor: "pointer" }}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed top-0 left-0 h-full z-50 transition-all duration-500 ease-out
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          ${isMobile ? "w-80" : "w-72"}
        `}
      >
        <div className="h-full bg-white/80 backdrop-blur-xl border-r border-white/20 shadow-2xl shadow-purple-500/10 flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-white/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-slate-900 to-purple-900 rounded-xl flex items-center justify-center shadow-lg">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-light text-slate-900">Admin Panel</h2>
                  <p className="text-xs text-slate-500">Welcome back</p>
                </div>
              </div>
              {isMobile && (
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-2 hover:bg-slate-100/50 rounded-lg transition-colors duration-200 cursor-pointer"
                  aria-label="Close sidebar"
                >
                  <X className="w-5 h-5 text-slate-600" />
                </button>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeItem === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveItem(item.id);
                    navigate(item.route);
                    if (isMobile) setSidebarOpen(false);
                  }}
                  className={`
                    group w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-300 text-left
                    ${
                      isActive
                        ? "bg-gradient-to-r from-slate-900 to-purple-900 text-white shadow-lg shadow-purple-500/25"
                        : "hover:bg-white/50 text-slate-700 hover:text-slate-900"
                    }
                    cursor-pointer
                  `}
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`
                        p-2 rounded-lg transition-all duration-300
                        ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-600 group-hover:bg-slate-200"
                        }
                      `}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">{item.name}</div>
                      <div
                        className={`text-xs transition-colors duration-300 ${
                          isActive ? "text-white/70" : "text-slate-500"
                        }`}
                      >
                        {item.description}
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className={`
                      w-4 h-4 transition-all duration-300
                      ${
                        isActive
                          ? "text-white/70 translate-x-1"
                          : "text-slate-400 group-hover:translate-x-1"
                      }
                    `}
                  />
                </button>
              );
            })}
          </nav>

          {/* Logout button */}
          <div className="p-4 border-t border-white/20">
            <button
              onClick={handleLogout}
              className="group w-full flex items-center space-x-3 p-4 rounded-2xl text-slate-600 hover:text-red-600 hover:bg-red-50/50 transition-all duration-300 cursor-pointer"
              aria-label="Logout"
            >
              <div className="p-2 rounded-lg bg-slate-100 group-hover:bg-red-100 transition-colors duration-300">
                <LogOut className="w-5 h-5" />
              </div>
              <div>
                <div className="font-medium text-sm">Logout</div>
                <div className="text-xs text-slate-500 group-hover:text-red-500 transition-colors duration-300">
                  Sign out safely
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div
        className={`
          transition-all duration-500 ease-out min-h-screen
          ${sidebarOpen && !isMobile ? "ml-72" : "ml-0"}
        `}
      >
        {/* Top bar */}
        <header className="bg-white/70 backdrop-blur-xl border-b border-white/20 shadow-sm sticky top-0 z-30">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 hover:bg-slate-100/50 rounded-xl transition-all duration-200 hover:scale-105 md:hidden cursor-pointer"
                aria-label="Toggle sidebar"
              >
                <Menu className="w-6 h-6 text-slate-600" />
              </button>
              <div>
                <h1 className="text-xl font-light text-slate-900 capitalize">
                  {activeItem.replace("-", " ")}
                </h1>
                <p className="text-sm text-slate-500">
                  {activeItem === "dashboard"
                    ? "System overview and analytics"
                    : "Review and approve responses"}
                </p>
              </div>
            </div>

            {/* User avatar */}
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-slate-900 to-purple-900 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-medium text-slate-700 hidden sm:block capitalize">
                {user?.sub?.replaceAll("_", " ") || "Admin"}
              </span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-6">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>

      <div className="fixed top-10 right-10 w-2 h-2 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full opacity-60 animate-pulse pointer-events-none"></div>
      <div className="fixed bottom-10 left-10 w-3 h-3 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full opacity-60 animate-pulse delay-700 pointer-events-none"></div>
    </div>
  );
};

export default Layout;
