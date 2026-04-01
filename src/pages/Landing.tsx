import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { PackageCheck, UserRound, Zap, Shield, ArrowRight } from "lucide-react";

export default function Landing() {
  const { user, roles } = useAuth();

  const getDashboardLink = () => {
    if (!user) return "/auth";
    if (roles.includes("admin")) return "/admin";
    if (roles.includes("runner")) return "/runner";
    return "/dashboard";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/" className="text-2xl font-bold text-primary">ErrandPro</Link>
          <div className="flex items-center gap-3">
            {user ? (
              <Button asChild>
                <Link to={getDashboardLink()}>Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link to="/auth">Login</Link>
                </Button>
                <Button asChild>
                  <Link to="/auth?tab=signup">Get Started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 py-20 md:py-32 text-center">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground max-w-3xl mx-auto">
          Get your errands done, <span className="text-primary">fast.</span>
        </h1>
        <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          Post errands, find trusted runners, and get things done. ErrandPro connects people who need help with reliable runners in their area.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" asChild>
            <Link to="/auth?tab=signup">Post an Errand <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/auth?tab=signup">Become a Runner</Link>
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <h2 className="text-3xl font-bold text-center text-foreground mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {[
            { icon: UserRound, title: "Post Your Errand", desc: "Describe what you need done, set a budget, and post it for runners to see." },
            { icon: PackageCheck, title: "Runner Accepts", desc: "A verified runner picks up your errand and gets to work right away." },
            { icon: Zap, title: "Done & Paid", desc: "Once completed, pay securely through the platform. Simple and safe." },
          ].map((f, i) => (
            <div key={i} className="flex flex-col items-center text-center p-6 rounded-xl border bg-card">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <f.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-card-foreground mb-2">{f.title}</h3>
              <p className="text-muted-foreground text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust */}
      <section className="bg-muted/50 py-16">
        <div className="container mx-auto px-4 text-center">
          <Shield className="h-10 w-10 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-foreground mb-3">Trusted & Verified Runners</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            All runners are verified with a government ID before they can accept errands, ensuring safety and accountability.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} ErrandPro. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
