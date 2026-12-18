import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Package } from "lucide-react";
import { useAuth } from "../context/authContext";

const Splash = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate(user ? "/dashboard" : "/auth", { replace: true });
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigate, user]);

  return (
    <div className="min-h-screen bg-[#7A1C1C] flex flex-col items-center justify-center text-white px-4">
      <div className="bg-orange-500 p-5 rounded-2xl shadow-2xl mb-6 animate-bounce">
        <Package className="w-16 h-16 text-white" />
      </div>
      <h1 className="text-4xl sm:text-5xl font-extrabold tracking-wider">
        INVENT<span className="text-orange-400">RA</span>
      </h1>
      <p className="mt-3 text-orange-100 text-sm sm:text-base tracking-wide text-center max-w-md">
        Microservice Inventory Control & Real-Time Low-Stock Alert System
      </p>

      <div className="w-56 h-1.5 bg-white/20 rounded-full overflow-hidden mt-8">
        <div className="h-full bg-orange-400 w-2/3 animate-pulse rounded-full" />
      </div>
      <p className="mt-3 text-xs text-orange-100/80">
        {user ? "Opening your dashboard..." : "Loading login page..."}
      </p>
      <button
        type="button"
        onClick={() => navigate(user ? "/dashboard" : "/auth", { replace: true })}
        className="mt-4 text-xs text-orange-200 underline hover:text-white transition cursor-pointer"
      >
        {user ? "Go to Dashboard" : "Skip to Login"}
      </button>
    </div>
  );
};

export default Splash;