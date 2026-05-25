"use client";

import { usePrepStore } from "@/store/prepStore";
import ProgressStream from "./ProgressStream";

export default function ProgressOverlay() {
  const { currentProgress } = usePrepStore();

  if (
    currentProgress.phase === "idle" ||
    currentProgress.phase === "complete"
  ) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-card border border-border rounded-[14px] p-8 space-y-6">
        <div className="space-y-1">
          <p className="font-label text-lime text-xs uppercase tracking-widest">
            Building Intelligence
          </p>
          <p
            className="text-xl font-semibold tracking-tight"
            style={{ fontFamily: "var(--font-inter-tight)" }}
          >
            Analyzing…
          </p>
        </div>
        <ProgressStream />
      </div>
    </div>
  );
}
