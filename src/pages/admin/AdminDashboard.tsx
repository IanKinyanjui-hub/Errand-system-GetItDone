import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, ClipboardList, CreditCard, TrendingUp } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, errands: 0, payments: 0, revenue: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      const [{ count: userCount }, { count: errandCount }, { data: payments }] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("errands").select("*", { count: "exact", head: true }),
        supabase.from("payments").select("amount").eq("status", "completed"),
      ]);

      setStats({
        users: userCount || 0,
        errands: errandCount || 0,
        payments: payments?.length || 0,
        revenue: payments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0,
      });
    };
    fetchStats();
  }, []);

  const cards = [
    { title: "Total Users", value: stats.users, icon: Users, color: "text-blue-600" },
    { title: "Total Errands", value: stats.errands, icon: ClipboardList, color: "text-green-600" },
    { title: "Transactions", value: stats.payments, icon: CreditCard, color: "text-purple-600" },
    { title: "Total Revenue", value: `KES ${stats.revenue.toLocaleString()}`, icon: TrendingUp, color: "text-orange-600" },
  ];

  return (
    <DashboardLayout title="Admin Overview">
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
