"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ExternalLink,
  AlertTriangle,
  HelpCircle,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Play,
  TrendingUp,
  TrendingDown,
  Shield,
} from "lucide-react";
import { usePrepStore } from "@/store/prepStore";
import type { PrepSession, Objection } from "@/types/schemas";

const CATEGORY_COLORS: Record<Objection["category"], string> = {
  technical: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  financial: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  strategic: "text-purple-400 bg-purple-400/10 border-purple-400/20",
  trust: "text-orange-400 bg-orange-400/10 border-orange-400/20",
  timing: "text-cyan-400 bg-cyan-400/10 border-cyan-400/20",
  authority: "text-pink-400 bg-pink-400/10 border-pink-400/20",
};

const STYLE_ICONS: Record<string, string> = {
  direct: "⚡",
  diplomatic: "🤝",
  analytical: "📊",
  visionary: "🔭",
  charismatic: "✨",
};

function LikelihoodBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1 bg-secondary rounded-full overflow-hidden">
        <div
          className="h-full bg-lime rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="font-label text-xs text-muted-foreground w-8">
        {pct}%
      </span>
    </div>
  );
}

function ObjectionCard({ obj }: { obj: Objection }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="bg-card border border-border rounded-[10px] overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 flex items-start gap-3"
      >
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`font-label text-xs px-2 py-0.5 rounded border ${CATEGORY_COLORS[obj.category]}`}
            >
              {obj.category}
            </span>
            <div className="flex-1 min-w-24">
              <LikelihoodBar value={obj.likelihood} />
            </div>
          </div>
          <p className="text-sm text-foreground leading-snug">{obj.text}</p>
          <p className="font-label text-xs text-muted-foreground">
            Rooted in: {obj.rootedIn}
          </p>
        </div>
        {expanded ? (
          <ChevronUp size={16} className="text-muted-foreground shrink-0 mt-1" />
        ) : (
          <ChevronDown size={16} className="text-muted-foreground shrink-0 mt-1" />
        )}
      </button>
      {expanded && (
        <div className="px-4 pb-4 pt-0 border-t border-border">
          <p className="font-label text-xs text-lime uppercase tracking-widest mb-2 pt-3">
            Suggested response
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {obj.suggestedResponse}
          </p>
        </div>
      )}
    </div>
  );
}

export default function PrepPage() {
  const params = useParams<{ sessionId: string }>();
  const router = useRouter();
  const getSession = usePrepStore((s) => s.getSession);
  const [session, setSession] = useState<PrepSession | null>(null);
  const [activeTab, setActiveTab] = useState<
    "persona" | "objections" | "questions" | "strategy"
  >("persona");

  useEffect(() => {
    const s = getSession(params.sessionId);
    if (s) {
      setSession(s);
    } else {
      router.push("/");
    }
  }, [params.sessionId, getSession, router]);

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-4 h-4 rounded-full bg-lime animate-pulse" />
      </div>
    );
  }

  const { persona, intelligence, sources, personName, meetingContext, meetingType } =
    session;

  const TABS = [
    { key: "persona" as const, label: "Persona" },
    { key: "objections" as const, label: `Objections (${intelligence.objections.length})` },
    { key: "questions" as const, label: `Questions (${intelligence.likelyQuestions.length})` },
    { key: "strategy" as const, label: "Strategy" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/")}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <p className="font-heading font-semibold text-foreground text-sm">
              {personName}
            </p>
            <p className="font-label text-xs text-muted-foreground capitalize">
              {meetingType.replace("-", " ")}
            </p>
          </div>
        </div>
        <button
          onClick={() =>
            router.push(`/simulate/${params.sessionId}`)
          }
          className="flex items-center gap-2 bg-lime text-[#0E1013] font-semibold rounded-[10px] px-4 py-2 text-sm hover:bg-lime/90 transition-colors"
        >
          <Play size={14} />
          Simulate
        </button>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        {/* Context card */}
        <div className="bg-card border border-border rounded-[14px] p-5 space-y-2">
          <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
            Meeting context
          </p>
          <p className="text-sm text-foreground leading-relaxed">
            {meetingContext}
          </p>
        </div>

        {/* Confidence + recency */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="bg-card border border-border rounded-[10px] p-4 space-y-1">
            <p className="font-label text-xs text-muted-foreground">Confidence</p>
            <p className="font-heading text-xl font-semibold text-lime">
              {Math.round(persona.overallConfidence * 100)}%
            </p>
          </div>
          <div className="bg-card border border-border rounded-[10px] p-4 space-y-1">
            <p className="font-label text-xs text-muted-foreground">Data recency</p>
            <p className="text-sm font-medium text-foreground capitalize">
              {persona.dataRecency}
            </p>
          </div>
          <div className="bg-card border border-border rounded-[10px] p-4 space-y-1">
            <p className="font-label text-xs text-muted-foreground">Sources</p>
            <p className="text-sm font-medium text-foreground">
              {sources.length}
            </p>
          </div>
          <div className="bg-card border border-border rounded-[10px] p-4 space-y-1">
            <p className="font-label text-xs text-muted-foreground">Intel confidence</p>
            <p className="text-sm font-medium text-foreground capitalize">
              {intelligence.strategy.confidenceLevel}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-border">
          <div className="flex gap-0">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-3 font-label text-xs uppercase tracking-widest transition-all border-b-2 -mb-px ${
                  activeTab === tab.key
                    ? "text-foreground border-lime"
                    : "text-muted-foreground border-transparent hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab: Persona */}
        {activeTab === "persona" && (
          <div className="space-y-6">
            {/* Summary */}
            <div className="bg-card border border-border rounded-[14px] p-5 space-y-2">
              <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
                Strategic summary
              </p>
              <p className="text-sm text-foreground leading-relaxed">
                {persona.summary}
              </p>
            </div>

            {/* Communication style */}
            <div className="bg-card border border-border rounded-[14px] p-5 space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">
                  {STYLE_ICONS[persona.communicationStyle.primary] || "💬"}
                </span>
                <div>
                  <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
                    Communication style
                  </p>
                  <p className="font-heading font-semibold text-foreground capitalize">
                    {persona.communicationStyle.primary}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {persona.communicationStyle.traits.map((t, i) => (
                  <span
                    key={i}
                    className="font-label text-xs bg-secondary text-muted-foreground px-3 py-1 rounded-full border border-border"
                  >
                    {t}
                  </span>
                ))}
              </div>
              {persona.communicationStyle.evidence.length > 0 && (
                <div className="space-y-2">
                  <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
                    Evidence
                  </p>
                  {persona.communicationStyle.evidence.map((e, i) => (
                    <p
                      key={i}
                      className="text-xs text-muted-foreground italic border-l-2 border-lime/30 pl-3 leading-relaxed"
                    >
                      &ldquo;{e}&rdquo;
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* Triggers */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="bg-card border border-border rounded-[14px] p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <TrendingUp size={14} className="text-lime" />
                  <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
                    Resonates with
                  </p>
                </div>
                <ul className="space-y-2">
                  {persona.triggers.resonates.map((t, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <div className="w-1 h-1 rounded-full bg-lime mt-1.5 shrink-0" />
                      <p className="text-xs text-foreground leading-snug">{t}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-card border border-border rounded-[14px] p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <TrendingDown size={14} className="text-destructive" />
                  <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
                    Resists
                  </p>
                </div>
                <ul className="space-y-2">
                  {persona.triggers.resists.map((t, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <div className="w-1 h-1 rounded-full bg-destructive mt-1.5 shrink-0" />
                      <p className="text-xs text-foreground leading-snug">{t}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Core values */}
            <div className="space-y-3">
              <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
                Core values
              </p>
              {persona.coreValues.map((v, i) => (
                <div
                  key={i}
                  className="bg-card border border-border rounded-[10px] p-4 flex items-start gap-3"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-medium text-foreground">
                        {v.value}
                      </p>
                      <div className="flex-1 h-px bg-border" />
                      <span className="font-label text-xs text-muted-foreground">
                        {Math.round(v.confidence * 100)}%
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {v.evidence}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Sources */}
            <div className="space-y-2">
              <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
                Sources used ({sources.length})
              </p>
              <div className="space-y-1">
                {sources.map((s, i) => (
                  <a
                    key={i}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
                  >
                    <ExternalLink size={12} className="shrink-0" />
                    <span className="truncate">{s.title}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab: Objections */}
        {activeTab === "objections" && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Ordered by likelihood. Tap to reveal suggested responses.
            </p>
            {intelligence.objections.map((obj, i) => (
              <ObjectionCard key={i} obj={obj} />
            ))}
          </div>
        )}

        {/* Tab: Questions */}
        {activeTab === "questions" && (
          <div className="space-y-4">
            {intelligence.likelyQuestions.map((q, i) => (
              <div
                key={i}
                className="bg-card border border-border rounded-[14px] p-5 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <HelpCircle size={16} className="text-lime shrink-0 mt-0.5" />
                  <p className="text-sm font-medium text-foreground leading-snug">
                    {q.question}
                  </p>
                </div>
                <div className="space-y-2 pl-7">
                  <div>
                    <p className="font-label text-xs text-muted-foreground uppercase tracking-widest mb-1">
                      Their intent
                    </p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {q.intent}
                    </p>
                  </div>
                  <div>
                    <p className="font-label text-xs text-lime uppercase tracking-widest mb-1">
                      Suggested answer
                    </p>
                    <p className="text-xs text-foreground leading-relaxed">
                      {q.suggestedAnswer}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab: Strategy */}
        {activeTab === "strategy" && (
          <div className="space-y-5">
            {/* Opening move */}
            <div className="bg-card border border-lime/30 rounded-[14px] p-5 space-y-2">
              <div className="flex items-center gap-2">
                <Lightbulb size={14} className="text-lime" />
                <p className="font-label text-xs text-lime uppercase tracking-widest">
                  Opening move
                </p>
              </div>
              <p className="text-sm text-foreground leading-relaxed">
                {intelligence.strategy.openingMove}
              </p>
            </div>

            {/* Framing advice */}
            <div className="bg-card border border-border rounded-[14px] p-5 space-y-2">
              <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
                How to frame your message
              </p>
              <p className="text-sm text-foreground leading-relaxed">
                {intelligence.strategy.framingAdvice}
              </p>
            </div>

            {/* Key themes */}
            <div className="bg-card border border-border rounded-[14px] p-5 space-y-3">
              <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
                Key themes that will resonate
              </p>
              <div className="flex flex-wrap gap-2">
                {intelligence.strategy.keyThemes.map((t, i) => (
                  <span
                    key={i}
                    className="bg-lime/10 text-lime border border-lime/20 font-label text-xs px-3 py-1 rounded-full"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Red flags */}
            <div className="bg-card border border-border rounded-[14px] p-5 space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle size={14} className="text-destructive" />
                <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
                  Avoid these
                </p>
              </div>
              <ul className="space-y-2">
                {intelligence.strategy.redFlags.map((f, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <div className="w-1 h-1 rounded-full bg-destructive mt-1.5 shrink-0" />
                    <p className="text-xs text-foreground leading-snug">{f}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Decision pattern */}
            <div className="bg-card border border-border rounded-[14px] p-5 space-y-2">
              <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
                How they make decisions
              </p>
              <p className="text-sm text-foreground leading-relaxed">
                {persona.decisionMakingPattern}
              </p>
            </div>

            {/* Known positions */}
            {persona.knownPositions.length > 0 && (
              <div className="space-y-2">
                <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
                  Known positions
                </p>
                {persona.knownPositions.map((p, i) => (
                  <div
                    key={i}
                    className="bg-card border border-border rounded-[10px] p-4 space-y-1"
                  >
                    <div className="flex items-center gap-2">
                      <Shield size={12} className="text-muted-foreground" />
                      <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
                        {p.topic}
                      </p>
                    </div>
                    <p className="text-sm text-foreground">{p.stance}</p>
                    <p className="text-xs text-muted-foreground italic">
                      {p.evidence}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Simulate CTA */}
        <div className="border border-border rounded-[14px] p-6 flex items-center justify-between">
          <div>
            <p className="font-heading font-semibold text-foreground">
              Ready to rehearse?
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Enter simulation mode — AI plays {personName}.
            </p>
          </div>
          <button
            onClick={() => router.push(`/simulate/${params.sessionId}`)}
            className="flex items-center gap-2 bg-lime text-[#0E1013] font-semibold rounded-[10px] px-5 py-3 text-sm hover:bg-lime/90 transition-colors"
          >
            <Play size={14} />
            Simulate
          </button>
        </div>
      </main>
    </div>
  );
}
