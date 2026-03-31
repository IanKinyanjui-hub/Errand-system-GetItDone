import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PackageCheck, Phone, Mail, ArrowLeft, MessageCircle } from "lucide-react";

const contacts = [
  { icon: Phone, label: "Phone Support", value: "+254 700 000 000", desc: "Mon–Fri, 8AM–6PM EAT" },
  { icon: Phone, label: "WhatsApp", value: "+254 711 000 000", desc: "24/7 instant messaging" },
  { icon: Mail, label: "Email Support", value: "support@errandpro.com", desc: "We reply within 24 hours" },
  { icon: MessageCircle, label: "Live Chat", value: "Available on dashboard", desc: "For logged-in users" },
];

export default function Help() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="max-w-4xl mx-auto flex items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <PackageCheck className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold">ErrandPro</span>
          </Link>
          <Link to="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Help & Support</h1>
          <p className="text-muted-foreground">We're here to help. Reach out through any of the channels below.</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {contacts.map((c) => (
            <Card key={c.label}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <c.icon className="h-5 w-5 text-primary" />
                  {c.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-medium">{c.value}</p>
                <p className="text-sm text-muted-foreground">{c.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <p className="font-medium">How do I post an errand?</p>
              <p className="text-muted-foreground">Sign up, go to your dashboard, and click "Post Errand". Fill in the details and a runner will pick it up.</p>
            </div>
            <div>
              <p className="font-medium">How do I become a runner?</p>
              <p className="text-muted-foreground">Sign up and select "Runner" as your role. You'll be able to browse and accept available errands.</p>
            </div>
            <div>
              <p className="font-medium">How are payments handled?</p>
              <p className="text-muted-foreground">Payments are made through the platform once an errand is completed. We support multiple payment methods.</p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
