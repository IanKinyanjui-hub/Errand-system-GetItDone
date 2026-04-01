import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";

const Index = () => {
  const { user, roles, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  // Not logged in → show landing page
  if (!user) return <Navigate to="/home" replace />;

  // Logged in but roles not loaded yet
  if (roles.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (roles.includes("admin")) return <Navigate to="/admin" replace />;
  if (roles.includes("runner")) return <Navigate to="/runner" replace />;
  return <Navigate to="/dashboard" replace />;
};

export default Index;
