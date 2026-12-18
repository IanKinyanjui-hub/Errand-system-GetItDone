import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Phone, MapPin, IdCard, Bike, FileText } from "lucide-react";
import type { Tables, Enums } from "@/integrations/supabase/types";

type Verification = Tables<"runner_verifications">;
type VStatus = Enums<"verification_status">;

const statusStyle: Record<VStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  approved: "bg-green-100 text-green-800 border-green-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
};

export default function AdminVerifications() {
  const { user } = useAuth();
  const [items, setItems] = useState<Verification[]>([]);
  const [tab, setTab] = useState<VStatus>("pending");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [rejecting, setRejecting] = useState<Verification | null>(null);
  const [reason, setReason] = useState("");

  const fetchItems = useCallback(async () => {
    const { data, error } = await supabase
      .from("runner_verifications")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error("Could not load applications: " + error.message);
    setItems(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const decide = async (v: Verification, status: "approved" | "rejected", rejection_reason: string | null) => {
    if (!user) return;
    setBusyId(v.id);
    const { error } = await supabase
      .from("runner_verifications")
      .update({
        status,
        rejection_reason,
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", v.id);
    setBusyId(null);
    if (error) {
      toast.error("Failed: " + error.message);
      return;
    }
    toast.success(status === "approved" ? `${v.full_name} approved` : `${v.full_name} rejected`);
    setRejecting(null);
    setReason("");
    fetchItems();
  };

  const viewDocument = async (path: string) => {
    const { data, error } = await supabase.storage
      .from("runner-documents")
      .createSignedUrl(path, 60);
    if (error || !data) {
      toast.error("Could not open document");
      return;
    }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };

  const counts = {
    pending: items.filter((i) => i.status === "pending").length,
    approved: items.filter((i) => i.status === "approved").length,
    rejected: items.filter((i) => i.status === "rejected").length,
  };
  const visible = items.filter((i) => i.status === tab);

  return (
    <DashboardLayout title="Verify Runners">
      <Tabs value={tab} onValueChange={(v) => setTab(v as VStatus)} className="mb-4">
        <TabsList>
          <TabsTrigger value="pending">Pending ({counts.pending})</TabsTrigger>
          <TabsTrigger value="approved">Approved ({counts.approved})</TabsTrigger>
          <TabsTrigger value="rejected">Rejected ({counts.rejected})</TabsTrigger>
        </TabsList>
      </Tabs>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : visible.length === 0 ? (
        <p className="text-muted-foreground text-center py-12">No {tab} applications.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visible.map((v) => (
            <Card key={v.id}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{v.full_name}</h3>
                    <p className="text-xs text-muted-foreground">
                      Applied {new Date(v.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant="outline" className={`capitalize ${statusStyle[v.status]}`}>{v.status}</Badge>
                </div>

                <div className="grid gap-1.5 text-sm text-muted-foreground">
                  <span className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /> {v.phone}</span>
                  <span className="flex items-center gap-2"><IdCard className="h-3.5 w-3.5" /> {v.national_id}</span>
                  <span className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {v.area}</span>
                  <span className="flex items-center gap-2 capitalize"><Bike className="h-3.5 w-3.5" /> {v.vehicle_type.replace("_", " ")}</span>
                </div>

                {v.about && <p className="text-sm">{v.about}</p>}
                {v.status === "rejected" && v.rejection_reason && (
                  <p className="text-sm text-red-700">Reason: {v.rejection_reason}</p>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  {v.id_document_path && (
                    <Button variant="outline" size="sm" onClick={() => viewDocument(v.id_document_path!)}>
                      <FileText className="h-4 w-4 mr-1" /> View ID
                    </Button>
                  )}
                  {v.status !== "approved" && (
                    <Button size="sm" disabled={busyId === v.id} onClick={() => decide(v, "approved", null)}>
                      Approve
                    </Button>
                  )}
                  {v.status !== "rejected" && (
                    <Button size="sm" variant="destructive" disabled={busyId === v.id} onClick={() => setRejecting(v)}>
                      Reject
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!rejecting} onOpenChange={(o) => { if (!o) { setRejecting(null); setReason(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject {rejecting?.full_name}?</DialogTitle>
            <DialogDescription>The runner will see this reason and can resubmit.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <Textarea id="reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. ID photo is blurry" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejecting(null)}>Cancel</Button>
            <Button
              variant="destructive"
              disabled={!reason.trim() || busyId === rejecting?.id}
              onClick={() => rejecting && decide(rejecting, "rejected", reason.trim())}
            >
              Confirm rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
