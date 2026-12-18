import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { Tables } from "@/integrations/supabase/types";

export type RunnerVerification = Tables<"runner_verifications">;

export function useRunnerVerification() {
  const { user } = useAuth();
  const [verification, setVerification] = useState<RunnerVerification | null>(null);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    if (!user) {
      setVerification(null);
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from("runner_verifications")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();
    setVerification(data);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return {
    verification,
    loading,
    refetch,
    isApproved: verification?.status === "approved",
  };
}
