import { ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard, PlusCircle, CreditCard, ClipboardList,
  Users, Settings, LogOut, PackageCheck, MapPin, ShieldCheck
} from "lucide-react";

interface DashboardLayoutProps {
  children: ReactNode;
  title: string;
}

const userNav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/dashboard/post-errand", label: "Post Errand", icon: PlusCircle },
  { to: "/dashboard/my-errands", label: "My Errands", icon: ClipboardList },
  { to: "/dashboard/payments", label: "Payments", icon: CreditCard },
];

const runnerNav = [
  { to: "/runner", label: "Dashboard", icon: LayoutDashboard },
  { to: "/runner/browse", label: "Browse Errands", icon: MapPin },
  { to: "/runner/my-tasks", label: "My Tasks", icon: ClipboardList },
  { to: "/runner/verify", label: "Verification", icon: ShieldCheck },
];

const adminNav = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/verifications", label: "Verify Runners", icon: ShieldCheck },
  { to: "/admin/errands", label: "All Errands", icon: ClipboardList },
  { to: "/admin/payments", label: "Payments", icon: CreditCard },
];

export default function DashboardLayout({ children, title }: DashboardLayoutProps) {
  const { user, roles, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  const isRunner = roles.includes("runner");
  const isAdmin = roles.includes("admin");

  let nav = userNav;
  if (location.pathname.startsWith("/admin")) nav = adminNav;
  else if (location.pathname.startsWith("/runner")) nav = runnerNav;

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-sidebar-background text-sidebar-foreground flex flex-col border-r border-sidebar-border hidden md:flex">
        <div className="p-6">
          <h2 className="text-xl font-bold text-green-600">GetItDone</h2>
          <p className="text-sm text-sidebar-foreground/60 mt-1">{user?.email}</p>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  active
                    ? "bg-sidebar-accent text-sidebar-primary"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Role switcher */}
        <div className="p-3 space-y-1 border-t border-sidebar-border">
          {roles.includes("user") && !location.pathname.startsWith("/dashboard") && (
            <Link to="/dashboard" className="flex items-center gap-2 px-3 py-2 text-sm text-sidebar-foreground hover:bg-sidebar-accent/50 rounded-lg">
              <LayoutDashboard className="h-4 w-4" /> User Dashboard
            </Link>
          )}
          {isRunner && !location.pathname.startsWith("/runner") && (
            <Link to="/runner" className="flex items-center gap-2 px-3 py-2 text-sm text-sidebar-foreground hover:bg-sidebar-accent/50 rounded-lg">
              <PackageCheck className="h-4 w-4" /> Runner Dashboard
            </Link>
          )}
          {isAdmin && !location.pathname.startsWith("/admin") && (
            <Link to="/admin" className="flex items-center gap-2 px-3 py-2 text-sm text-sidebar-foreground hover:bg-sidebar-accent/50 rounded-lg">
              <Settings className="h-4 w-4" /> Admin Dashboard
            </Link>
          )}
          <button onClick={handleSignOut} className="flex items-center gap-2 px-3 py-2 text-sm w-full text-sidebar-foreground hover:bg-sidebar-accent/50 rounded-lg">
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col">
        <header className="border-b p-4 md:p-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          <div className="md:hidden">
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>
        <div className="flex-1 p-4 md:p-6 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
