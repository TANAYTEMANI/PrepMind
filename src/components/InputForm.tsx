"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X, ArrowRight, Loader2 } from "lucide-react";
import { usePrepStore } from "@/store/prepStore";
import type { StreamEvent, MeetingType } from "@/types/schemas";

const MEETING_TYPES: { value: MeetingType; label: string }[] = [
  { value: "pitch", label: "Pitch / Sales" },
  { value: "negotiation", label: "Negotiation" },
  { value: "interview", label: "Job Interview" },
  { value: "partnership", label: "Partnership" },
  { value: "client-meeting", label: "Client Meeting" },
  { value: "other", label: "Other" },
];

export default function InputForm() {
  const router = useRouter();
  const { setProgress, resetProgress, saveSession } = usePrepStore();

  const [personName, setPersonName] = useState("");
  const [urls, setUrls] = useState<string[]>([""]);
  const [meetingType, setMeetingType] = useState<MeetingType>("pitch");
  const [meetingContext, setMeetingContext] = useState("");
  const [additionalContext, setAdditionalContext] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addUrl = () => {
    if (urls.length < 10) setUrls([...urls, ""]);
  };

  const removeUrl = (i: number) => {
    if (urls.length === 1) return;
    setUrls(urls.filter((_, idx) => idx !== i));
  };

  const updateUrl = (i: number, val: string) => {
    const next = [...urls];
    next[i] = val;
    setUrls(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validUrls = urls.filter((u) => u.trim().length > 0);
    if (!personName.trim()) return setError("Person name is required.");
    if (validUrls.length === 0) return setError("At least one URL is required.");
    if (meetingContext.trim().length < 10)
      return setError("Describe the meeting context in more detail.");

    setLoading(true);
    resetProgress();
    setProgress({ phase: "ingestion", message: "Starting analysis…" });

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          personName: personName.trim(),
          urls: validUrls,
          meetingType,
          meetingContext: meetingContext.trim(),
          additionalContext: additionalContext.trim() || undefined,
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error("Failed to start analysis");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let sessionId: string | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const event = JSON.parse(line) as StreamEvent;

            if (event.type === "progress") {
              setProgress({
                phase: event.phase,
                message: event.message,
                detail: event.detail,
              });
            } else if (event.type === "sources") {
              setProgress({ sources: event.data });
            } else if (event.type === "persona") {
              setProgress({ persona: event.data });
            } else if (event.type === "intelligence") {
              setProgress({ intelligence: event.data });
            } else if (event.type === "result") {
              sessionId = event.data.sessionId;
              saveSession(event.data);
            } else if (event.type === "error") {
              throw new Error(event.message);
            }
          } catch (parseError) {
            if (parseError instanceof SyntaxError) continue;
            throw parseError;
          }
        }
      }

      if (sessionId) {
        router.push(`/prep/${sessionId}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setProgress({ phase: "idle", message: "" });
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Person name */}
      <div className="space-y-2">
        <label className="font-label text-muted-foreground uppercase tracking-widest text-xs">
          Who are you meeting?
        </label>
        <input
          type="text"
          value={personName}
          onChange={(e) => setPersonName(e.target.value)}
          placeholder="e.g. Sarah Chen, VP of Engineering at Acme Corp"
          className="w-full bg-secondary border border-border rounded-[10px] px-4 py-3 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-lime text-sm"
          disabled={loading}
        />
      </div>

      {/* URLs */}
      <div className="space-y-2">
        <label className="font-label text-muted-foreground uppercase tracking-widest text-xs">
          Their public profiles & content
        </label>
        <p className="text-muted-foreground text-xs leading-relaxed">
          LinkedIn, personal site, articles, interviews, Twitter/X — anything they've written or said publicly.
        </p>
        <div className="space-y-2">
          {urls.map((url, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="url"
                value={url}
                onChange={(e) => updateUrl(i, e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="flex-1 bg-secondary border border-border rounded-[10px] px-4 py-3 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-lime text-sm"
                disabled={loading}
              />
              {urls.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeUrl(i)}
                  className="p-3 text-muted-foreground hover:text-foreground transition-colors"
                  disabled={loading}
                >
                  <X size={16} />
                </button>
              )}
            </div>
          ))}
          {urls.length < 10 && (
            <button
              type="button"
              onClick={addUrl}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground text-xs font-label transition-colors"
              disabled={loading}
            >
              <Plus size={14} />
              Add another URL
            </button>
          )}
        </div>
      </div>

      {/* Meeting type */}
      <div className="space-y-2">
        <label className="font-label text-muted-foreground uppercase tracking-widest text-xs">
          Meeting type
        </label>
        <div className="flex flex-wrap gap-2">
          {MEETING_TYPES.map((mt) => (
            <button
              key={mt.value}
              type="button"
              onClick={() => setMeetingType(mt.value)}
              className={`px-4 py-2 rounded-[10px] text-sm font-label transition-all ${
                meetingType === mt.value
                  ? "bg-lime text-[#0E1013] font-medium"
                  : "bg-secondary text-muted-foreground border border-border hover:border-lime/40 hover:text-foreground"
              }`}
              disabled={loading}
            >
              {mt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Meeting context */}
      <div className="space-y-2">
        <label className="font-label text-muted-foreground uppercase tracking-widest text-xs">
          What is this meeting about?
        </label>
        <p className="text-muted-foreground text-xs">
          Be specific. The more context, the sharper the intelligence.
        </p>
        <textarea
          value={meetingContext}
          onChange={(e) => setMeetingContext(e.target.value)}
          placeholder="e.g. I'm pitching a $500K contract to migrate their legacy infrastructure to our AI platform. Main blocker is their CTO's concern about vendor lock-in."
          rows={4}
          className="w-full bg-secondary border border-border rounded-[10px] px-4 py-3 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-lime text-sm resize-none"
          disabled={loading}
        />
      </div>

      {/* Additional context */}
      <div className="space-y-2">
        <label className="font-label text-muted-foreground uppercase tracking-widest text-xs">
          Anything else? <span className="normal-case">(optional)</span>
        </label>
        <textarea
          value={additionalContext}
          onChange={(e) => setAdditionalContext(e.target.value)}
          placeholder="e.g. We met briefly at a conference last month. They seemed interested but cautious. Their company just had a round of layoffs."
          rows={2}
          className="w-full bg-secondary border border-border rounded-[10px] px-4 py-3 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-lime text-sm resize-none"
          disabled={loading}
        />
      </div>

      {error && (
        <p className="text-destructive text-sm font-label">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-3 bg-lime text-[#0E1013] font-semibold rounded-[10px] px-6 py-4 text-sm hover:bg-lime/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Building intelligence…
          </>
        ) : (
          <>
            Build Meeting Intelligence
            <ArrowRight size={16} />
          </>
        )}
      </button>
    </form>
  );
}
