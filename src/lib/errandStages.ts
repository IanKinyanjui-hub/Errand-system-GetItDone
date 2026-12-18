import type { Database } from "@/integrations/supabase/types";

export type TrackingStage = Database["public"]["Enums"]["tracking_stage"];

export interface StageInfo {
  value: TrackingStage;
  label: string;
  /** Text shown on the runner's button that moves the errand INTO this stage */
  actionLabel: string;
}

/** Ordered list of stages a runner moves through (excludes "not_started"). */
export const TRACKING_STAGES: StageInfo[] = [
  { value: "started", label: "Started", actionLabel: "I've started" },
  { value: "on_the_way", label: "On the way", actionLabel: "I'm on the way" },
  { value: "almost_there", label: "Almost there", actionLabel: "I'm almost there" },
  { value: "arrived", label: "Arrived", actionLabel: "I've arrived" },
];

export function getStageIndex(stage: TrackingStage): number {
  return TRACKING_STAGES.findIndex((s) => s.value === stage); // -1 for "not_started"
}

export function getNextStage(stage: TrackingStage): StageInfo | null {
  const idx = getStageIndex(stage);
  return TRACKING_STAGES[idx + 1] ?? null;
}