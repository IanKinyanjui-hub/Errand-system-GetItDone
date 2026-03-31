import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/StatusBadge";
import { MapPin, DollarSign, User } from "lucide-react";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";

export default function BrowseErrands() {
  const { user } = useAuth();
  const [errands, setErrands] = useState<Tables<"errands">[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchErrands = async () => {
    const { data } = await supabase
      .from("errands")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false });
    setErrands(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchErrands(); }, []);

  const acceptErrand = async (errandId: string) => {
    if (!user) return;
    const { error } = await supabase
      .from("errands")
      .update({ runner_id: user.id, status: "accepted" as const })
      .eq("id", errandId)
      .eq("status", "pending");
    if (error) {
      toast.error("Failed to accept errand: " + error.message);
    } else {
      toast.success("Errand accepted!");
      fetchErrands();
    }
  };

  return (
    <DashboardLayout title="Browse Errands">
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : errands.length === 0 ? (
        <p className="text-muted-foreground text-center py-12">No errands available right now.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {errands.map((errand) => (
            <Card key={errand.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-lg">{errand.title}</h3>
                  <StatusBadge status={errand.status} />
                </div>
                <p className="text-muted-foreground text-sm mb-3">{errand.description}</p>
                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-4">
                  <span className="flex items-center gap-1">
                    <DollarSign className="h-3.5 w-3.5" /> KES {Number(errand.budget).toLocaleString()}
                  </span>
                  {errand.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {errand.location}
                    </span>
                  )}
                </div>
                <Button onClick={() => acceptErrand(errand.id)} className="w-full">
                  Accept Errand
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
