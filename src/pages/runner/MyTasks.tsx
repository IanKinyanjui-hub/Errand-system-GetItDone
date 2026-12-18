import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/StatusBadge";
import ErrandTracker from "@/components/ErrandTracker";
import { getNextStage } from "@/lib/errandStages";
import { MapPin, DollarSign } from "lucide-react";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";
import type { Database } from "@/integrations/supabase/types";

type ErrandStatus = Database["public"]["Enums"]["errand_status"];

type Errand = Tables<"errands">;

export default function MyTasks() {
  const { user } = useAuth();
  const [errands, setErrands] = useState<Tables<"errands">[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("errands")
      .select("*")
      .eq("runner_id", user.id)
      .order("created_at", { ascending: false });
    setErrands(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchTasks(); }, [user]);

  const updateErrand = async (id: string, changes: Partial<Pick<Errand, "status" | "tracking_stage">>) => {
    const { error } = await supabase.from("errands").update(changes).eq("id", id);
    if (error) {
      toast.error("Failed to update: " + error.message);
    } else {
      toast.success("Updated!");
      fetchTasks();
    }
  };

  // accepted -> in_progress (+ stage "started")
  const startWorking = (id: string) =>
    updateErrand(id, { status: "in_progress" as ErrandStatus, tracking_stage: "started" });
  // in_progress: advance the stage one step at a time
  const advanceStage = (errand: Errand) => {
    const next = getNextStage(errand.tracking_stage);
    if (next) updateErrand(errand.id, { tracking_stage: next.value });
  };
  // allowed only once the runner has arrived
  const markComplete = (id: string) => updateErrand(id, { status: "completed" as ErrandStatus });

  return (
    <DashboardLayout title="My Tasks">
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : errands.length === 0 ? (
        <p className="text-muted-foreground text-center py-12">No tasks yet. Browse and accept errands!</p>
      ) : (
        <div className="grid gap-4">
          {errands.map((errand) => {
            const nextStage = getNextStage(errand.tracking_stage);
            return (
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
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 ml-4">
                      {errand.status === "accepted" && (
                        <Button onClick={() => startWorking(errand.id)} size="sm">
                          Start Working
                        </Button>
                      )}
                      {errand.status === "in_progress" && nextStage && (
                        <Button onClick={() => advanceStage(errand)} size="sm">
                          {nextStage.actionLabel}
                        </Button>
                      )}
                      {errand.status === "in_progress" && errand.tracking_stage === "arrived" && (
                        <Button onClick={() => markComplete(errand.id)} size="sm" variant="secondary">
                          Mark Complete
                        </Button>
                      )}
                    </div>
                  </div>
                  {(errand.status === "accepted" || errand.status === "in_progress" || errand.status === "completed") && (
                    <ErrandTracker stage={errand.tracking_stage} updatedAt={errand.stage_updated_at} />
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}