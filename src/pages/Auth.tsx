import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { PackageCheck, UserRound, Home, IdCard } from 'lucide-react';

type AppRole = "user" | "runner" | "admin";

export default function Auth() {
  // 1. Extracted user and roles from useAuth
  const { signIn, signUp, user, roles } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") === "signup" ? "signup" : "login");

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Signup state
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupName, setSignupName] = useState("");
  const [signupRole, setSignupRole] = useState<AppRole>("user");
  const [signupOrgId, setSignupOrgId] = useState("");

  // 2. Added the routing effect right here at the top level
  useEffect(() => {
    if (user && roles && roles.length > 0) {
      if (roles.includes("runner")) {
        navigate("/runner");
      } else if (roles.includes("admin")) {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    }
  }, [user, roles, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signIn(loginEmail, loginPassword);
      toast.success("Welcome back!");
    } catch (err: unknown) { // 3. Fixed TypeScript 'any' error
      if (err instanceof Error) {
        toast.error(err.message);
      } else {
        toast.error("An unexpected error occurred during login.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signupRole === "runner" && !signupOrgId.trim()) {
      toast.error("National ID is required for runners.");
      return;
    }
    setLoading(true);
    try {
      await signUp(signupEmail, signupPassword, signupName, signupRole);
      // If runner, save gov_id to profile after signup
      if (signupRole === "runner" && signupOrgId.trim()) {
        const { data } = await supabase.auth.getUser();
        if (data.user) {
          await supabase.from("profiles").update({ gov_id: signupOrgId.trim() }).eq("user_id", data.user.id);
        }
      }
      toast.success("Account created! Check your email to confirm.");
    } catch (err: unknown) { // 3. Fixed TypeScript 'any' error
      if (err instanceof Error) {
        toast.error(err.message);
      } else {
        toast.error("An unexpected error occurred during signup.");
      }
    } finally {
      setLoading(false);
    }
  };

  const roleOptions: { value: AppRole; label: string; icon: React.ReactNode; desc: string }[] = [
    { value: "user", label: "User", icon: <UserRound className="h-5 w-5" />, desc: "Post errands & get things done" },
    { value: "runner", label: "Runner", icon: <PackageCheck className="h-5 w-5" />, desc: "Pick up & complete errands" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top bar with Home button */}
      <div className="p-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/home">
            <Home className="h-4 w-4 mr-2" /> Home
          </Link>
        </Button>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground">GetItDone</h1>
            <p className="text-muted-foreground mt-2">Get your errands done, fast.</p>
          </div>

          <Card>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={handleLogin}>
                  <CardHeader>
                    <CardTitle>Welcome back</CardTitle>
                    <CardDescription>Sign in to your account</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email">Email</Label>
                      <Input id="login-email" type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="login-password">Password</Label>
                      <Input id="login-password" type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Signing in..." : "Sign In"}
                    </Button>
                  </CardContent>
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignup}>
                  <CardHeader>
                    <CardTitle>Create account</CardTitle>
                    <CardDescription>Join GetItDone today</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="signup-name">Full Name</Label>
                      <Input id="signup-name" value={signupName} onChange={(e) => setSignupName(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-email">Email</Label>
                      <Input id="signup-email" type="email" value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-password">Password</Label>
                      <Input id="signup-password" type="password" value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} required minLength={6} />
                    </div>
                    <div className="space-y-2">
                      <Label>I want to</Label>
                      <div className="grid grid-cols-2 gap-3">
                        {roleOptions.map((r) => (
                          <button
                            key={r.value}
                            type="button"
                            onClick={() => setSignupRole(r.value)}
                            className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                              signupRole === r.value
                                ? "border-primary bg-primary/10"
                                : "border-border hover:border-primary/50"
                            }`}
                          >
                            {r.icon}
                            <span className="font-medium text-sm">{r.label}</span>
                            <span className="text-xs text-muted-foreground text-center">{r.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Org ID field for runners */}
                    {signupRole === "runner" && (
                      <div className="space-y-2">
                        <Label htmlFor="signup-gov-id">National IdCard (Nat ID)</Label>
                        <Input
                          id="signup-gov-id"
                          placeholder="Enter your National IdCard number"
                          value={signupOrgId}
                          onChange={(e) => setSignupOrgId(e.target.value)}
                          required
                        />
                        <p className="text-xs text-muted-foreground">Required for runner verification</p>
                      </div>
                    )}

                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Creating..." : "Create Account"}
                    </Button>
                  </CardContent>
                </form>
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>
    </div>
  );
}