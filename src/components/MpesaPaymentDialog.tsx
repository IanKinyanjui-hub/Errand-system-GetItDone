import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { CreditCard } from "lucide-react";

interface MpesaPaymentDialogProps {
  errandId: string;
  amount: number;
  errandTitle: string;
  onPaymentInitiated?: () => void;
}

export default function MpesaPaymentDialog({ errandId, amount, errandTitle, onPaymentInitiated }: MpesaPaymentDialogProps) {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const handlePay = async () => {
    if (!phone || phone.length < 9) {
      toast({ title: "Invalid phone number", description: "Please enter a valid M-Pesa phone number", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("mpesa-stk-push", {
        body: { phone, amount, errand_id: errandId },
      });

      if (error) throw error;

      if (data?.success) {
        toast({ title: "STK Push Sent!", description: "Check your phone and enter your M-Pesa PIN to complete payment." });
        setOpen(false);
        setPhone("");
        onPaymentInitiated?.();
      } else {
        toast({ title: "Payment failed", description: data?.error || "Could not initiate payment", variant: "destructive" });
      }
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Something went wrong", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1">
          <CreditCard className="h-4 w-4" /> Pay
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>M-Pesa Payment</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Errand: <span className="font-medium text-foreground">{errandTitle}</span></p>
            <p className="text-sm text-muted-foreground">Amount: <span className="font-bold text-foreground">KES {Number(amount).toLocaleString()}</span></p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">M-Pesa Phone Number</Label>
            <Input
              id="phone"
              placeholder="e.g. 0712345678 or 254712345678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              type="tel"
            />
            <p className="text-xs text-muted-foreground">An STK push will be sent to this number</p>
          </div>
          <Button onClick={handlePay} disabled={loading} className="w-full">
            {loading ? "Sending STK Push..." : `Pay KES ${Number(amount).toLocaleString()}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
