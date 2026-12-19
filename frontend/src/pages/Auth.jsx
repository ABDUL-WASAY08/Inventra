import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package, Mail, Lock, User, AlertCircle } from "lucide-react";
import { useAuth } from "../context/authContext";

const Auth = () => {
  const navigate = useNavigate();
  const { user, login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "admin@inventra.com",
    password: "password123",
  });

  useEffect(() => {
    if (user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await register(formData.name, formData.email, formData.password);
      }
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field) => (event) => {
    setFormData((current) => ({ ...current, [field]: event.target.value }));
  };

  return (
    <div className="min-h-screen bg-inventra-maroon flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-orange-100 animate-in-pop">
        <div className="h-1.5 bg-inventra-orange" />
        <div className="p-8 pb-0 text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-inventra-orange flex items-center justify-center shadow-md">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <div className="text-2xl font-extrabold tracking-tight text-[#6e0f06] leading-none">INVENT<span className="text-orange-500">RA</span></div>
              <div className="text-xs text-slate-500 mt-1">Cloud-Native Warehouse Control</div>
            </div>
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h2>
          <p className="text-xs text-slate-500 mt-1 mb-6">
            {isLogin
              ? "Sign in to manage Inventra warehouse stock"
              : "Register for inventory control access"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 pt-4 space-y-4">
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-[#7A1C1C] mb-1">
                 Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-orange-500 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="Ali Khan"
                  value={formData.name}
                  onChange={updateField("name")}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-[#7A1C1C] mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-orange-500 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={formData.email}
                onChange={updateField("email")}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#7A1C1C] mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-orange-500 absolute left-3 top-3" />
              <input
                type="password"
                required
                minLength={isLogin ? undefined : 8}
                value={formData.password}
                onChange={updateField("password")}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-2.5 rounded-lg shadow transition"
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Sign In"
                : "Register"}
          </button>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                setIsLogin((current) => !current);
                setError("");
              }}
              className="text-sm text-[#7A1C1C] hover:text-orange-600 font-medium transition"
            >
              {isLogin
                ? "Don't have an account? Sign Up"
                : "Already have an account? Sign In"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Auth;
