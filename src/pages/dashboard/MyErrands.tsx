import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/StatusBadge";
import ErrandTracker from "@/components/ErrandTracker";
import { MapPin, Calendar, DollarSign } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";
import MpesaPaymentDialog from "@/components/MpesaPaymentDialog";

export default function MyErrands() {
  const { user } = useAuth();
  const [errands, setErrands] = useState<Tables<"errands">[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchErrands = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("errands")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setErrands(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchErrands();
  }, [user]);

  // Live tracking: refresh the moment a runner changes stage/status
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`my-errands-${user.id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "errands", filter: `user_id=eq.${user.id}` },
        (payload) => {
          const updated = payload.new as Tables<"errands">;
          setErrands((prev) => prev.map((e) => (e.id === updated.id ? { ...e, ...updated } : e)));
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return (
    <DashboardLayout title="My Errands">
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : errands.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No errands yet. Post your first one!</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {errands.map((errand) => (
            <Card key={errand.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-lg">{errand.title}</h3>
                      <StatusBadge status={errand.status} />
                    </div>
                    <p className="text-muted-foreground text-sm mb-3">{errand.description}</p>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <DollarSign className="h-3.5 w-3.5" /> KES {Number(errand.budget).toLocaleString()}
                      </span>
                      {errand.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" /> {errand.location}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" /> {new Date(errand.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  {(errand.status === "accepted" || errand.status === "in_progress") && (
                    <MpesaPaymentDialog
                      errandId={errand.id}
                      amount={errand.budget}
                      errandTitle={errand.title}
                      onPaymentInitiated={fetchErrands}
                    />
                  )}
                </div>
                {(errand.status === "accepted" || errand.status === "in_progress" || errand.status === "completed") && (
                  <ErrandTracker stage={errand.tracking_stage} updatedAt={errand.stage_updated_at} />
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}