import { Check } from "lucide-react";
import { TRACKING_STAGES, getStageIndex, type TrackingStage } from "@/lib/errandStages";

interface ErrandTrackerProps {
  stage: TrackingStage;
  updatedAt?: string | null;
}

/**
 * Line with 4 circles: Started — On the way — Almost there — Arrived.
 * A circle is filled (green + tick) once the runner has confirmed that stage.
 */
export default function ErrandTracker({ stage, updatedAt }: ErrandTrackerProps) {
  const current = getStageIndex(stage); // -1 = runner hasn't started yet
  const count = TRACKING_STAGES.length;
  const edge = 100 / (count * 2); // distance from the edge to the first/last circle centre (%)
  const greenWidth = current < 0 ? 0 : ((current + 0.5) / count) * 100;

  return (
    <div className="mt-5">
      <div className="relative">
        {/* grey line behind the circles */}
        <div
          className="absolute top-3.5 h-0.5 bg-muted-foreground/25"
          style={{ left: 0, right: `${edge}%` }}
        />
        {/* green line up to the latest confirmed circle */}
        <div
          className="absolute top-3.5 left-0 h-0.5 bg-green-500 transition-all duration-500"
          style={{ width: `${greenWidth}%` }}
        />

        <div className="relative grid" style={{ gridTemplateColumns: `repeat(${count}, 1fr)` }}>
          {TRACKING_STAGES.map((s, i) => {
            const reached = i <= current;
            const latest = i === current && stage !== "arrived";
            return (
              <div key={s.value} className="flex flex-col items-center">
                <div
                  className={`h-7 w-7 rounded-full border-2 flex items-center justify-center transition-colors duration-300 ${
                    reached
                      ? "bg-green-500 border-green-500 text-white"
                      : "bg-background border-muted-foreground/40"
                  } ${latest ? "ring-4 ring-green-500/25" : ""}`}
                >
                  {reached && <Check className="h-4 w-4" />}
                </div>
                <span
                  className={`mt-2 text-[11px] sm:text-xs text-center leading-tight ${
                    reached ? "font-semibold text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-muted-foreground mt-3 text-center">
        {current < 0
          ? "Your runner hasn't started yet."
          : updatedAt
          ? `Last update ${new Date(updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
          : ""}
      </p>
    </div>
  );
}