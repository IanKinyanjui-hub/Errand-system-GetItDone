import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useRunnerVerification } from "../hooks/useRunnerVerification";

/**
 * Wrap runner pages with this (inside <ProtectedRoute requiredRole="runner">).
 * Runners who are not yet approved are redirected to /runner/verify.
 * Admins who are not runners pass straight through.
 */
export default function VerifiedRunnerRoute({ children }: { children: React.ReactNode }) {
  const { roles } = useAuth();
  const { loading, isApproved } = useRunnerVerification();

  if (!roles.includes("runner")) return <>{children}</>;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!isApproved) return <Navigate to="/runner/verify" replace />;

  return <>{children}</>;
}
