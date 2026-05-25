"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PrepSession, Source, PersonaSignal, IntelligenceOutput } from "@/types/schemas";

interface AnalysisProgress {
  phase: "idle" | "ingestion" | "persona" | "intelligence" | "complete" | "error";
  message: string;
  detail?: string;
  sources?: Source[];
  persona?: PersonaSignal;
  intelligence?: IntelligenceOutput;
}

interface PrepStore {
  sessions: Record<string, PrepSession>;
  currentProgress: AnalysisProgress;
  setProgress: (progress: Partial<AnalysisProgress>) => void;
  resetProgress: () => void;
  saveSession: (session: PrepSession) => void;
  getSession: (sessionId: string) => PrepSession | undefined;
  clearOldSessions: () => void;
}

const IDLE_PROGRESS: AnalysisProgress = {
  phase: "idle",
  message: "",
};

export const usePrepStore = create<PrepStore>()(
  persist(
    (set, get) => ({
      sessions: {},
      currentProgress: IDLE_PROGRESS,

      setProgress: (progress) =>
        set((state) => ({
          currentProgress: { ...state.currentProgress, ...progress },
        })),

      resetProgress: () =>
        set({ currentProgress: IDLE_PROGRESS }),

      saveSession: (session) =>
        set((state) => ({
          sessions: { ...state.sessions, [session.sessionId]: session },
        })),

      getSession: (sessionId) => get().sessions[sessionId],

      clearOldSessions: () => {
        const MAX_SESSIONS = 10;
        const sessions = get().sessions;
        const entries = Object.entries(sessions).sort(
          ([, a], [, b]) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        if (entries.length > MAX_SESSIONS) {
          const keep = Object.fromEntries(entries.slice(0, MAX_SESSIONS));
          set({ sessions: keep });
        }
      },
    }),
    {
      name: "prepmind-store",
      partialize: (state) => ({ sessions: state.sessions }),
    }
  )
);
