import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const categories = ["Delivery", "Shopping", "Cleaning", "Moving", "Repairs", "Cooking", "Laundry", "Other"];

export default function PostErrand() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", category: "Delivery", location: "", budget: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      const { error } = await supabase.from("errands").insert({
        user_id: user.id,
        title: form.title,
        description: form.description,
        category: form.category,
        location: form.location,
        budget: parseFloat(form.budget) || 0,
      });
      if (error) throw error;
      toast.success("Errand posted successfully!");
      navigate("/dashboard/my-errands");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="Post an Errand">
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>What do you need done?</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input placeholder="e.g. Pick up groceries" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea placeholder="Describe what needs to be done..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required rows={4} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Budget (KES)</Label>
                <Input type="number" placeholder="500" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} required min="0" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Location</Label>
              <Input placeholder="e.g. Westlands, Nairobi" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Posting..." : "Post Errand"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
