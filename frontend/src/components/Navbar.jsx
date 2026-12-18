import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Package, LayoutDashboard, LogOut, Activity } from "lucide-react";
import { useAuth } from "../context/authContext";
import { api } from "../lib/api";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [apiStatus, setApiStatus] = useState("checking");

  useEffect(() => {
    let active = true;

    const checkHealth = async () => {
      try {
        const data = await api.health();
        if (active) {
          setApiStatus(data.success ? "ok" : "down");
        }
      } catch {
        if (active) {
          setApiStatus("down");
        }
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const isActive = (path) =>
    location.pathname === path
      ? "bg-orange-500 text-white"
      : "text-white/90 hover:bg-orange-600/80 hover:text-white";

  const handleLogout = () => {
    logout();
    navigate("/auth", { replace: true });
  };

  return (
    <nav className="bg-[#7A1C1C] text-white shadow-md border-b-4 border-orange-500">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/dashboard" className="flex items-center gap-2 font-bold text-xl tracking-wide">
            <div className="bg-orange-500 p-1.5 rounded-lg">
              <Package className="w-6 h-6 text-white" />
            </div>
            <span>
              INVENT<span className="text-orange-400">RA</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition ${isActive(
                "/dashboard"
              )}`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>

            <div
              title="Checks API health every 30 seconds"
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 text-xs font-medium border ${
                apiStatus === "ok"
                  ? "text-orange-100 border-orange-400/30"
                  : apiStatus === "checking"
                  ? "text-yellow-100 border-yellow-300/40"
                  : "text-red-200 border-red-300/40"
              }`}
            >
              <Activity
                className={`w-3.5 h-3.5 ${
                  apiStatus === "ok"
                    ? "text-orange-400 animate-pulse"
                    : apiStatus === "checking"
                    ? "text-yellow-300 animate-pulse"
                    : "text-red-300"
                }`}
              />
              API Health: {apiStatus === "checking" ? "Checking..." : apiStatus.toUpperCase()}
            </div>

            {user && (
              <div className="hidden lg:block text-right">
                <p className="text-sm font-medium leading-tight">{user.name}</p>
                <p className="text-xs text-orange-200 leading-tight">{user.email}</p>
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium bg-white text-[#7A1C1C] hover:bg-orange-50 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;