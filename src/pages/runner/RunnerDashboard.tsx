import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PackageCheck, Clock, CheckCircle, DollarSign } from "lucide-react";

export default function RunnerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ accepted: 0, inProgress: 0, completed: 0, earned: 0 });

  useEffect(() => {
    if (!user) return;
    const fetchStats = async () => {
      const { data: errands } = await supabase
        .from("errands")
        .select("status, budget")
        .eq("runner_id", user.id);

      const { data: payments } = await supabase
        .from("payments")
        .select("amount")
        .eq("payee_id", user.id)
        .eq("status", "completed");

      setStats({
        accepted: errands?.filter((e) => e.status === "accepted").length || 0,
        inProgress: errands?.filter((e) => e.status === "in_progress").length || 0,
        completed: errands?.filter((e) => e.status === "completed").length || 0,
        earned: payments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0,
      });
    };
    fetchStats();
  }, [user]);

  const cards = [
    { title: "Accepted", value: stats.accepted, icon: PackageCheck, color: "text-blue-600" },
    { title: "In Progress", value: stats.inProgress, icon: Clock, color: "text-yellow-600" },
    { title: "Completed", value: stats.completed, icon: CheckCircle, color: "text-green-600" },
    { title: "Total Earned", value: `KES ${stats.earned.toLocaleString()}`, icon: DollarSign, color: "text-purple-600" },
  ];

  return (
    <DashboardLayout title="Runner Dashboard">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
                <Icon className={`h-5 w-5 ${card.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{card.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
