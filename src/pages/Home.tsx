import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PackageCheck, HelpCircle, Mail, Phone, MapPin, ArrowRight, CheckCircle } from "lucide-react";

const services = [
  { title: "Grocery Shopping", desc: "Get your groceries delivered to your door" },
  { title: "Document Delivery", desc: "Send or pick up important documents" },
  { title: "Package Pickup", desc: "Collect parcels from any location" },
  { title: "Bill Payments", desc: "Pay your bills without the queues" },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <PackageCheck className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold">ErrandPro</span>
          </Link>
          <nav className="flex items-center gap-3">
            <Link to="/help">
              <Button variant="ghost" size="sm">
                <HelpCircle className="h-4 w-4 mr-1" /> Help
              </Button>
            </Link>
            <Link to="/auth">
              <Button size="sm">Sign Up</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-2xl text-center space-y-6">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
            Get Your Errands Done, <span className="text-primary">Fast</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Post any errand and let a trusted runner handle it for you. From grocery shopping to document delivery — we've got you covered.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/auth">
              <Button size="lg" className="gap-2">
                Get Started <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/help">
              <Button variant="outline" size="lg" className="gap-2">
                <HelpCircle className="h-4 w-4" /> Need Help?
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="bg-muted/50 py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-10">Our Services</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((s) => (
              <div key={s.title} className="bg-card rounded-xl p-6 border border-border shadow-sm space-y-2">
                <CheckCircle className="h-6 w-6 text-primary" />
                <h3 className="font-semibold">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-12 px-4">
        <div className="max-w-5xl mx-auto grid sm:grid-cols-3 gap-8">
          <div>
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <PackageCheck className="h-5 w-5 text-primary" /> ErrandPro
            </h3>
            <p className="text-sm text-muted-foreground">
              Your trusted errand running platform. We connect you with reliable runners to get things done.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Services</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {services.map((s) => (
                <li key={s.title}>{s.title}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3">About Us</h4>
            <p className="text-sm text-muted-foreground mb-4">
              ErrandPro was built to save you time. Whether you're busy at work or just need a hand, our runners are here for you.
            </p>
            <div className="space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><Mail className="h-4 w-4" /> support@errandpro.com</div>
              <div className="flex items-center gap-2"><Phone className="h-4 w-4" /> +254 700 000 000</div>
            </div>
          </div>
        </div>
        <div className="max-w-5xl mx-auto mt-8 pt-6 border-t border-border text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} ErrandPro. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
