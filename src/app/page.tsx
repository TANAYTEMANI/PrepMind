import Link from "next/link";
import InputForm from "@/components/InputForm";
import ProgressOverlay from "@/components/ProgressOverlay";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 min-h-screen bg-background">
      <ProgressOverlay />

      {/* Header */}
      <header className="border-b border-border px-6 py-4 flex items-center justify-between">
        <span className="font-heading font-semibold text-foreground tracking-tight">
          PrepMind
        </span>
        <span className="font-label text-xs text-muted-foreground">
          AI Meeting Intelligence
        </span>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-16">
        {/* Hero */}
        <div className="mb-14 space-y-4">
          <p className="font-label text-xs text-lime uppercase tracking-widest">
            Meeting Intelligence
          </p>
          <h1
            className="text-[2.25rem] font-semibold leading-tight tracking-[-0.03em]"
            style={{ fontFamily: "var(--font-inter-tight)" }}
          >
            Outthink anyone
            <br />
            in any room.
          </h1>
          <p className="text-muted-foreground text-[0.95rem] leading-[1.55] max-w-lg">
            Give PrepMind a name and their public content. It builds a strategic
            persona model — objections they'll raise, questions they'll ask, how
            to frame your pitch — before you walk in.
          </p>
        </div>

        {/* Form */}
        <InputForm />

        {/* How it works */}
        <div className="mt-20 space-y-8">
          <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
            How it works
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              {
                step: "01",
                title: "Ingest",
                desc: "Scrapes their LinkedIn, articles, interviews, and any URL you provide. Searches the web for recent content.",
              },
              {
                step: "02",
                title: "Model",
                desc: "Chunks and embeds everything. Extracts persona signals: communication style, values, triggers, known positions.",
              },
              {
                step: "03",
                title: "Strategize",
                desc: "Maps signals to your specific meeting context. Returns grounded objections, likely questions, and strategy.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-card rounded-[14px] p-6 border border-border"
              >
                <p className="font-label text-lime text-xs mb-3">{item.step}</p>
                <p className="font-heading font-semibold text-foreground mb-2">
                  {item.title}
                </p>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Why AI-native */}
        <div className="mt-16 border border-border rounded-[14px] p-6 space-y-3">
          <p className="font-label text-xs text-muted-foreground uppercase tracking-widest">
            Why this is AI-native
          </p>
          <p className="text-[0.95rem] leading-[1.55] text-foreground">
            Remove the AI and this product doesn&apos;t get slower — it becomes
            impossible. Modeling a specific person&apos;s likely objections from
            unstructured public content, mapped to your exact meeting context,
            requires semantic understanding and generative reasoning. A
            keyword-matching system or static tips sheet can&apos;t simulate{" "}
            <em>this person</em> in <em>this scenario</em>.
          </p>
          <Link
            href="/baseline"
            className="inline-block font-label text-xs text-muted-foreground hover:text-lime transition-colors underline-offset-4 hover:underline"
          >
            See the non-AI baseline →
          </Link>
        </div>

        <p className="mt-12 text-center font-label text-xs text-muted-foreground">
          PrepMind · Built for Softway AI Applied Engineer challenge
        </p>
      </main>
    </div>
  );
}
