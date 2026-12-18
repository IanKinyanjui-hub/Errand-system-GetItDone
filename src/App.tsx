import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import VerifiedRunnerRoute from "@/components/VerifiedRunnerRoute";

import Index from "./pages/Index";
import Landing from "./pages/Landing";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import UserDashboard from "./pages/dashboard/UserDashboard";
import PostErrand from "./pages/dashboard/PostErrand";
import MyErrands from "./pages/dashboard/MyErrands";
import Payments from "./pages/dashboard/Payments";
import RunnerDashboard from "./pages/runner/RunnerDashboard";
import BrowseErrands from "./pages/runner/BrowseErrands";
import MyTasks from "./pages/runner/MyTasks";
import VerifyRunner from "./pages/runner/VerifyRunner";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminErrands from "./pages/admin/AdminErrands";
import AdminPayments from "./pages/admin/AdminPayments";
import AdminVerifications from "./pages/admin/AdminVerifications";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/home" element={<Landing />} />
            <Route path="/auth" element={<Auth />} />

            {/* User Dashboard */}
            <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
            <Route path="/dashboard/post-errand" element={<ProtectedRoute><PostErrand /></ProtectedRoute>} />
            <Route path="/dashboard/my-errands" element={<ProtectedRoute><MyErrands /></ProtectedRoute>} />
            <Route path="/dashboard/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />

            {/* Runner Dashboard */}
            <Route path="/runner/verify" element={<ProtectedRoute requiredRole="runner"><VerifyRunner /></ProtectedRoute>} />
            <Route path="/runner" element={<ProtectedRoute requiredRole="runner"><VerifiedRunnerRoute><RunnerDashboard /></VerifiedRunnerRoute></ProtectedRoute>} />
            <Route path="/runner/browse" element={<ProtectedRoute requiredRole="runner"><VerifiedRunnerRoute><BrowseErrands /></VerifiedRunnerRoute></ProtectedRoute>} />
            <Route path="/runner/my-tasks" element={<ProtectedRoute requiredRole="runner"><VerifiedRunnerRoute><MyTasks /></VerifiedRunnerRoute></ProtectedRoute>} />

            {/* Admin Dashboard */}
            <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute requiredRole="admin"><AdminUsers /></ProtectedRoute>} />
            <Route path="/admin/verifications" element={<ProtectedRoute requiredRole="admin"><AdminVerifications /></ProtectedRoute>} />
            <Route path="/admin/errands" element={<ProtectedRoute requiredRole="admin"><AdminErrands /></ProtectedRoute>} />
            <Route path="/admin/payments" element={<ProtectedRoute requiredRole="admin"><AdminPayments /></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
