import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/StatusBadge";
import { MapPin, DollarSign } from "lucide-react";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";
import type { Database } from "@/integrations/supabase/types";

type ErrandStatus = Database["public"]["Enums"]["errand_status"];

const nextStatus: Partial<Record<ErrandStatus, { label: string; next: ErrandStatus }>> = {
  accepted: { label: "Start Working", next: "in_progress" },
  in_progress: { label: "Mark Complete", next: "completed" },
};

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

  const updateStatus = async (id: string, status: ErrandStatus) => {
    const { error } = await supabase.from("errands").update({ status }).eq("id", id);
    if (error) {
      toast.error("Failed to update status");
    } else {
      toast.success("Status updated!");
      fetchTasks();
    }
  };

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
            const action = nextStatus[errand.status];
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
                    {action && (
                      <Button onClick={() => updateStatus(errand.id, action.next)} size="sm">
                        {action.label}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
