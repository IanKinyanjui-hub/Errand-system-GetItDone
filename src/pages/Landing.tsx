import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { PackageCheck, UserRound, Zap, Shield, ArrowRight, HelpCircle, X, MapPin, CreditCard, Clock } from "lucide-react";

export default function Landing() {
  const { user, roles } = useAuth();
  const [showHelp, setShowHelp] = useState(false);

  const getDashboardLink = () => {
    if (!user) return "/auth";
    if (roles.includes("admin")) return "/admin";
    if (roles.includes("runner")) return "/runner";
    return "/dashboard";
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Navbar */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
  <Link to="/" className="text-2xl font-bold text-primary">GetItDone</Link>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setShowHelp(!showHelp)}>
              <HelpCircle className="h-4 w-4 mr-1" /> Help
            </Button>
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

      {/* Help Panel */}
      {showHelp && (
        <div className="border-b bg-muted/50">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">About GetItDone</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowHelp(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid md:grid-cols-2 gap-6 text-sm text-muted-foreground">
              <div>
                <h4 className="font-medium text-foreground mb-2">Who We Are</h4>
                <p>GetItDone is a trusted platform that connects people who need errands done with verified runners in their area. We make everyday tasks simple, fast, and reliable.</p>
              </div>
              <div>
                <h4 className="font-medium text-foreground mb-2">Need Help?</h4>
                <p>If you have questions about using the platform, signing up, or payments, reach out to our support team at <span className="text-primary">getitdonesupport@gmail.com</span>.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">

  {/* BACKGROUND IMAGE */}
  <div
    className="absolute inset-0 w-full h-full bg-cover bg-center"
    style={{
      backgroundImage: "url('/images/instagram.jpg')",
      backgroundPosition: "center center",
    }}
  />

  {/* OVERLAY */}
  <div className="absolute inset-0 bg-black/60" />

  {/* CONTENT */}
  <div className="relative z-10 text-center px-4 max-w-3xl mx-auto">
    <h1 className="text-4xl md:text-6xl font-bold text-white">
      Get your errands done, <span className="text-primary">fast.</span>
    </h1>

    <p className="mt-6 text-lg md:text-xl text-gray-200">
      Post errands, find trusted runners, and get things done. GetItDone connects people who need help with reliable runners in their area.
    </p>

    <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
      <Button size="lg" asChild>
        <Link to="/auth?tab=signup">
          Post an Errand <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>

      <Button size="lg" variant="outline" asChild>
        <Link to="/auth?tab=signup">Become a Runner</Link>
      </Button>
    </div>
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
            All runners are verified with a Organization ID before they can accept errands, ensuring safety and accountability.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30 mt-auto">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="md:col-span-1">
              <h3 className="text-lg font-bold text-foreground mb-3">GetItDone</h3>
              <p className="text-sm text-muted-foreground">
                Your trusted platform for getting everyday errands done quickly, safely, and affordably.
              </p>
            </div>

            {/* About */}
            <div>
              <h4 className="font-semibold text-foreground mb-3">About</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Our Mission</li>
                <li>How It Works</li>
                <li>Trust & Safety</li>
                <li>Careers</li>
              </ul>
            </div>

            {/* Services */}
            <div>
              <h4 className="font-semibold text-foreground mb-3">Services</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2"><MapPin className="h-3 w-3" /> Local Deliveries</li>
                <li className="flex items-center gap-2"><PackageCheck className="h-3 w-3" /> Shopping & Pickups</li>
                <li className="flex items-center gap-2"><Clock className="h-3 w-3" /> On-Demand Tasks</li>
                <li className="flex items-center gap-2"><CreditCard className="h-3 w-3" /> Secure Payments</li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold text-foreground mb-3">Contact</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>GetItDone@gmail.com</li>
                <li>+254 700 000 000</li>
                <li>Nairobi, Kenya</li>
              </ul>
            </div>
          </div>

          <div className="border-t mt-8 pt-6 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} GetItDone. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
