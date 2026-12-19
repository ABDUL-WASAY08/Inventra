import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package, LayoutDashboard, LogOut, Activity, TriangleAlert, ChevronDown } from "lucide-react";
import { useAuth } from "../context/authContext";
import { api } from "../lib/api";

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [apiStatus, setApiStatus] = useState("checking");
  const [activeView, setActiveView] = useState("dashboard");
  const [telemetryOpen, setTelemetryOpen] = useState(false);
  const [healthData, setHealthData] = useState(null);

  useEffect(() => {
    let active = true;

    const checkHealth = async () => {
      try {
        const data = await api.health();
        if (active) {
          setApiStatus(data.success ? "ok" : "down");
          setHealthData(data);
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

  useEffect(() => {
    const handleView = (event) => setActiveView(event.detail);
    window.addEventListener("inventra:view", handleView);
    return () => window.removeEventListener("inventra:view", handleView);
  }, []);

  const changeView = (view) => {
    setActiveView(view);
    window.dispatchEvent(new CustomEvent("inventra:view", { detail: view }));
  };

  const handleLogout = () => {
    logout();
    navigate("/auth", { replace: true });
  };

  const navClass = (view) =>
    `btn-press flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
      activeView === view ? "bg-white/15 text-white" : "text-white/85 hover:bg-white/10"
    }`;

  return (
    <header className="sticky top-0 z-30 text-white shadow-md">
      <nav className="bg-inventra-maroon">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-3">
            <button type="button" onClick={() => changeView("dashboard")} className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-lg bg-inventra-orange flex items-center justify-center shadow-sm">
                <Package className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-extrabold tracking-tight">
                INVENT<span className="text-orange-400">RA</span>
              </span>
            </button>

            <div className="hidden md:flex items-center gap-1.5">
              <button type="button" onClick={() => changeView("dashboard")} className={navClass("dashboard")}>
                <LayoutDashboard className="w-4 h-4" /> Dashboard
              </button>
              <button type="button" onClick={() => changeView("lowstock")} className={navClass("lowstock")}>
                <TriangleAlert className="w-4 h-4" /> Low Stock
              </button>
              <button type="button" onClick={() => changeView("activity")} className={navClass("activity")}>
                <Activity className="w-4 h-4" /> Activity
              </button>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setTelemetryOpen((open) => !open)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold"
                >
                  <span className={`pulse-dot w-2 h-2 rounded-full ${apiStatus === "ok" ? "bg-emerald-400 text-emerald-400" : "bg-red-400 text-red-400"}`} />
                  <span className="hidden sm:inline">API Health: {apiStatus === "ok" ? "OK" : apiStatus === "checking" ? "Checking" : "Down"}</span>
                  <ChevronDown className="w-3 h-3" />
                </button>
                {telemetryOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white text-slate-900 rounded-2xl shadow-xl border border-slate-200 p-4 animate-in-pop">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">System Telemetry</p>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between border-b border-slate-100 py-1"><span className="text-slate-500">Database</span><b className={healthData?.database === "connected" ? "text-emerald-700" : "text-red-600"}>{healthData?.database || "Checking"}</b></div>
                      <div className="flex justify-between border-b border-slate-100 py-1"><span className="text-slate-500">Uptime</span><b>{healthData?.uptime ?? 0}s</b></div>
                    </div>
                  </div>
                )}
              </div>
              {user && (
                <div className="hidden lg:block text-right leading-tight">
                  <p className="text-xs font-bold">{user.name}</p>
                  <p className="text-[11px] text-white/70">{user.email}</p>
                </div>
              )}
              <button type="button" onClick={handleLogout} className="btn-press flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#6e0f06] text-xs font-bold">
                <LogOut className="w-3.5 h-3.5" /><span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
          <nav className="md:hidden flex gap-1.5 pb-2.5 overflow-x-auto">
            <button type="button" onClick={() => changeView("dashboard")} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10">Dashboard</button>
            <button type="button" onClick={() => changeView("lowstock")} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10">Low Stock</button>
            <button type="button" onClick={() => changeView("activity")} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10">Activity</button>
          </nav>
        </div>
      </nav>
      <div className="h-[3px] bg-inventra-orange w-full" />
    </header>
  );
};

export default Navbar;