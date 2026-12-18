import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useRunnerVerification } from "@/hooks/useRunnerVerification";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from "sonner";
import { Clock, CheckCircle2, XCircle } from "lucide-react";

const VEHICLES = [
  { value: "on_foot", label: "On foot" },
  { value: "bicycle", label: "Bicycle" },
  { value: "motorbike", label: "Motorbike" },
  { value: "car", label: "Car" },
];

export default function VerifyRunner() {
  const { user } = useAuth();
  const { verification, loading, refetch } = useRunnerVerification();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [area, setArea] = useState("");
  const [vehicle, setVehicle] = useState("on_foot");
  const [about, setAbout] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Pre-fill from an earlier (rejected) application, otherwise from the profile
  useEffect(() => {
    if (loading || !user) return;
    if (verification) {
      setFullName(verification.full_name);
      setPhone(verification.phone);
      setNationalId(verification.national_id);
      setArea(verification.area);
      setVehicle(verification.vehicle_type);
      setAbout(verification.about ?? "");
      return;
    }
    supabase
      .from("profiles")
      .select("full_name, phone, gov_id")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        setFullName(data.full_name || "");
        setPhone(data.phone || "");
        setNationalId(data.gov_id || "");
      });
  }, [loading, verification, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (file && file.size > 5 * 1024 * 1024) {
      toast.error("ID document must be smaller than 5MB.");
      return;
    }

    setSubmitting(true);
    try {
      let documentPath = verification?.id_document_path ?? null;

      if (file) {
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("runner-documents")
          .upload(path, file);
        if (uploadError) throw uploadError;
        documentPath = path;
      }

      const payload = {
        full_name: fullName.trim(),
        phone: phone.trim(),
        national_id: nationalId.trim(),
        area: area.trim(),
        vehicle_type: vehicle,
        about: about.trim() || null,
        id_document_path: documentPath,
        status: "pending" as const,
        rejection_reason: null,
        reviewed_by: null,
        reviewed_at: null,
      };

      const { error } = verification
        ? await supabase.from("runner_verifications").update(payload).eq("user_id", user.id)
        : await supabase.from("runner_verifications").insert({ ...payload, user_id: user.id });
      if (error) throw error;

      toast.success("Application submitted! An admin will review it shortly.");
      await refetch();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not submit your application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Runner Verification">
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </DashboardLayout>
    );
  }

  // ---- Approved ----
  if (verification?.status === "approved") {
    return (
      <DashboardLayout title="Runner Verification">
        <Alert className="max-w-2xl border-green-200 bg-green-50">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertTitle>You're verified 🎉</AlertTitle>
          <AlertDescription>
            You can now browse and accept errands.
            <div className="mt-3">
              <Button asChild size="sm"><Link to="/runner/browse">Browse errands</Link></Button>
            </div>
          </AlertDescription>
        </Alert>
      </DashboardLayout>
    );
  }

  // ---- Pending ----
  if (verification?.status === "pending") {
    return (
      <DashboardLayout title="Runner Verification">
        <Alert className="max-w-2xl border-yellow-200 bg-yellow-50">
          <Clock className="h-4 w-4 text-yellow-600" />
          <AlertTitle>Application under review</AlertTitle>
          <AlertDescription>
            Thanks, {verification.full_name}. An admin is reviewing your details. You'll be able to
            accept errands as soon as you're approved — check back on this page.
          </AlertDescription>
        </Alert>
      </DashboardLayout>
    );
  }

  // ---- No application yet, or rejected (can resubmit) ----
  return (
    <DashboardLayout title="Runner Verification">
      <div className="max-w-2xl space-y-4">
        {verification?.status === "rejected" && (
          <Alert variant="destructive">
            <XCircle className="h-4 w-4" />
            <AlertTitle>Your application was rejected</AlertTitle>
            <AlertDescription>
              {verification.rejection_reason || "No reason was given."} Please fix the details
              below and resubmit.
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Become a verified runner</CardTitle>
            <CardDescription>
              Fill in your details so an admin can verify you before you accept errands.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="v-name">Full name</Label>
                  <Input id="v-name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="v-phone">Phone number</Label>
                  <Input id="v-phone" type="tel" placeholder="07XX XXX XXX" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="v-id">National ID / Org ID</Label>
                  <Input id="v-id" value={nationalId} onChange={(e) => setNationalId(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="v-area">Area you operate in</Label>
                  <Input id="v-area" placeholder="e.g. Ruiru, Thika Rd" value={area} onChange={(e) => setArea(e.target.value)} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label>How do you move around?</Label>
                <Select value={vehicle} onValueChange={setVehicle}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {VEHICLES.map((v) => (
                      <SelectItem key={v.value} value={v.value}>{v.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="v-about">About you (optional)</Label>
                <Textarea id="v-about" rows={3} placeholder="Any experience doing deliveries or errands?" value={about} onChange={(e) => setAbout(e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="v-doc">Photo of your ID (JPG, PNG or PDF, max 5MB)</Label>
                <Input
                  id="v-doc"
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  required={!verification?.id_document_path}
                />
                {verification?.id_document_path && !file && (
                  <p className="text-xs text-muted-foreground">Your previous upload will be reused unless you pick a new file.</p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Submitting..." : verification ? "Resubmit for review" : "Submit for verification"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
