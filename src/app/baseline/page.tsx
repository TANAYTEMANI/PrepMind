"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, AlertTriangle } from "lucide-react";

const PERSONALITY_TYPES = [
  "Driver (direct, results-focused)",
  "Analytical (data-driven, detail-oriented)",
  "Amiable (relationship-focused, consensus-seeking)",
  "Expressive (big-picture, visionary)",
];

const SENIORITY_LEVELS = ["Individual contributor", "Manager", "Director", "VP/C-Suite", "Founder/CEO"];

const GENERIC_TIPS: Record<string, string[]> = {
  "Driver (direct, results-focused)": [
    "Get to the point quickly — skip lengthy preambles",
    "Lead with outcomes and ROI",
    "Be prepared for direct pushback — don't take it personally",
    "Have your key numbers ready",
    "Respect their time above all else",
  ],
  "Analytical (data-driven, detail-oriented)": [
    "Bring data to support every claim",
    "Expect detailed questions about methodology",
    "Give them time to process — don't rush to fill silence",
    "Prepare for scenario analysis questions",
    "Avoid vague claims like 'best-in-class'",
  ],
  "Amiable (relationship-focused, consensus-seeking)": [
    "Build rapport before diving into business",
    "Show how your proposal benefits the whole team, not just them",
    "Expect questions about change management and team impact",
    "Be warm and collaborative in tone",
    "Decision may take longer — they need buy-in from others",
  ],
  "Expressive (big-picture, visionary)": [
    "Connect your pitch to a larger trend or vision",
    "Use stories and analogies over detailed specs",
    "Match their energy — be enthusiastic",
    "Prepare for tangents — keep them on topic gently",
    "Get their buy-in on vision first, then handle details",
  ],
};

interface BaselineResult {
  personalityType: string;
  seniorityLevel: string;
  tips: string[];
  limitations: string[];
}

export default function BaselinePage() {
  const router = useRouter();
  const [personalityType, setPersonalityType] = useState(PERSONALITY_TYPES[0]);
  const [seniorityLevel, setSeniorityLevel] = useState(SENIORITY_LEVELS[0]);
  const [result, setResult] = useState<BaselineResult | null>(null);

  const handleGenerate = () => {
    setResult({
      personalityType,
      seniorityLevel,
      tips: GENERIC_TIPS[personalityType] ?? [],
      limitations: [
        "These tips apply to ANY person with this personality label — not this specific individual",
        "Nothing here is grounded in what this person has actually said or written",
        "Cannot account for their specific role, industry context, or current priorities",
        "Cannot generate meeting-specific objections — only generic patterns",
        "No source attribution — tips are invented heuristics, not evidence",
        "Cannot adapt to your specific meeting goal or context",
      ],
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border px-6 py-4 flex items-center gap-4">
        <button
          onClick={() => router.push("/")}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <p className="font-heading font-semibold text-foreground text-sm">
            Non-AI Baseline
          </p>
          <p className="font-label text-xs text-muted-foreground">
            What meeting prep looked like before AI
          </p>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-12 space-y-10">
        <div className="space-y-3">
          <p className="font-label text-xs text-lime uppercase tracking-widest">
            The baseline
          </p>
          <h1
            className="text-[2rem] font-semibold leading-tight tracking-[-0.03em]"
            style={{ fontFamily: "var(--font-inter-tight)" }}
          >
            Generic tips for a personality type.
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Before AI, meeting prep meant categorizing someone into a personality type 
            and reading generic advice. No person-specific analysis. No grounded insights.
            No adaptation to your actual context.
          </p>
        </div>

        {/* Inputs */}
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="font-label text-xs text-muted-foreground uppercase tracking-widest">
              Personality type (your best guess)
            </label>
            <div className="space-y-2">
              {PERSONALITY_TYPES.map((pt) => (
                <button
                  key={pt}
                  onClick={() => setPersonalityType(pt)}
                  className={`w-full text-left px-4 py-3 rounded-[10px] text-sm transition-all ${
                    personalityType === pt
                      ? "bg-lime text-[#0E1013] font-medium"
                      : "bg-secondary text-muted-foreground border border-border hover:text-foreground"
                  }`}
                >
                  {pt}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-label text-xs text-muted-foreground uppercase tracking-widest">
              Seniority level
            </label>
            <div className="flex flex-wrap gap-2">
              {SENIORITY_LEVELS.map((sl) => (
                <button
                  key={sl}
                  onClick={() => setSeniorityLevel(sl)}
                  className={`px-4 py-2 rounded-[10px] text-sm font-label transition-all ${
                    seniorityLevel === sl
                      ? "bg-lime text-[#0E1013] font-medium"
                      : "bg-secondary text-muted-foreground border border-border hover:text-foreground"
                  }`}
                >
                  {sl}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            className="w-full bg-secondary border border-border text-foreground font-semibold rounded-[10px] px-6 py-3 text-sm hover:border-lime/40 transition-colors"
          >
            Generate generic tips
          </button>
        </div>

        {/* Result */}
        {result && (
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-[14px] p-6 space-y-4">
              <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
                Tips for {result.personalityType} · {result.seniorityLevel}
              </p>
              <ul className="space-y-2">
                {result.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="font-label text-xs text-muted-foreground mt-0.5">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="text-sm text-foreground">{tip}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* What this cannot do */}
            <div className="bg-card border border-destructive/30 rounded-[14px] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <AlertTriangle size={14} className="text-destructive" />
                <p className="font-label text-xs text-destructive uppercase tracking-widest">
                  What this approach cannot do
                </p>
              </div>
              <ul className="space-y-2">
                {result.limitations.map((lim, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-1 h-1 rounded-full bg-destructive mt-1.5 shrink-0" />
                    <p className="text-xs text-muted-foreground leading-snug">{lim}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-lime/30 rounded-[14px] p-6 space-y-3">
              <p className="font-label text-xs text-lime uppercase tracking-widest">
                The gap
              </p>
              <p className="text-sm text-foreground leading-relaxed">
                PrepMind reads everything <em>this specific person</em> has written, said, and published.
                It extracts their actual positions, values, and communication patterns — then maps them
                to <em>your</em> meeting context. The result isn&apos;t generic advice. It&apos;s a simulation
                of how <em>they</em> would respond to <em>you</em>.
              </p>
              <button
                onClick={() => router.push("/")}
                className="w-full bg-lime text-[#0E1013] font-semibold rounded-[10px] px-6 py-3 text-sm hover:bg-lime/90 transition-colors"
              >
                Try PrepMind instead →
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
