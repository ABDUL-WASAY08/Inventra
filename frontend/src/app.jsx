import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider";
import { useAuth } from "./context/authContext";
import Splash from "./pages/Splash";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";

const LoadingScreen = () => (
  <div className="min-h-screen bg-[#7A1C1C] flex items-center justify-center text-white">
    <div className="animate-pulse text-lg font-semibold tracking-widest">INVENTRA</div>
  </div>
);

const RequireAuth = ({ children }) => {
  const { user, initializing } = useAuth();

  if (initializing) {
    return <LoadingScreen />;
  }

  return user ? children : <Navigate to="/auth" replace />;
};

const RequireGuest = ({ children }) => {
  const { user, initializing } = useAuth();

  if (initializing) {
    return <LoadingScreen />;
  }

  return user ? <Navigate to="/dashboard" replace /> : children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<RequireGuest><Splash /></RequireGuest>} />
          <Route path="/auth" element={<RequireGuest><Auth /></RequireGuest>} />
          <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
