"use client";

import { useEffect, useState } from "react";
import { CheckCircle, Circle, Loader2 } from "lucide-react";
import { usePrepStore } from "@/store/prepStore";

const PHASES = [
  { key: "ingestion", label: "Ingesting sources" },
  { key: "persona", label: "Building persona model" },
  { key: "intelligence", label: "Generating intelligence" },
  { key: "complete", label: "Analysis complete" },
] as const;

type PhaseKey = (typeof PHASES)[number]["key"];

const PHASE_ORDER: Record<PhaseKey | "idle" | "error", number> = {
  idle: -1,
  ingestion: 0,
  persona: 1,
  intelligence: 2,
  complete: 3,
  error: -1,
};

export default function ProgressStream() {
  const { currentProgress } = usePrepStore();
  const [dots, setDots] = useState(".");

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? "." : d + "."));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  const currentOrder = PHASE_ORDER[currentProgress.phase] ?? -1;

  return (
    <div className="space-y-6">
      {/* Phase steps */}
      <div className="space-y-3">
        {PHASES.map((phase, i) => {
          const phaseOrder = PHASE_ORDER[phase.key];
          const isDone = currentOrder > phaseOrder;
          const isActive = currentOrder === phaseOrder;
          const isPending = currentOrder < phaseOrder;

          return (
            <div
              key={phase.key}
              className={`flex items-center gap-3 transition-all duration-300 ${
                isPending ? "opacity-30" : "opacity-100"
              }`}
            >
              {isDone ? (
                <CheckCircle size={18} className="text-lime shrink-0" />
              ) : isActive ? (
                <Loader2
                  size={18}
                  className="text-lime shrink-0 animate-spin"
                />
              ) : (
                <Circle size={18} className="text-muted-foreground shrink-0" />
              )}
              <span
                className={`text-sm ${
                  isActive
                    ? "text-foreground"
                    : isDone
                    ? "text-muted-foreground"
                    : "text-muted-foreground"
                }`}
              >
                {phase.label}
                {isActive && dots}
              </span>
            </div>
          );
        })}
      </div>

      {/* Current status */}
      {currentProgress.message && (
        <div className="border border-border rounded-[10px] p-4 space-y-1">
          <p className="text-sm text-foreground">{currentProgress.message}</p>
          {currentProgress.detail && (
            <p className="font-label text-xs text-muted-foreground">
              {currentProgress.detail}
            </p>
          )}
        </div>
      )}

      {/* Sources found */}
      {currentProgress.sources && currentProgress.sources.length > 0 && (
        <div className="space-y-2">
          <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
            Sources ({currentProgress.sources.length})
          </p>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {currentProgress.sources.map((source, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-lime shrink-0" />
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label text-xs text-muted-foreground hover:text-foreground truncate transition-colors"
                >
                  {source.title}
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
