"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Send,
  User,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from "lucide-react";
import { usePrepStore } from "@/store/prepStore";
import type { PrepSession } from "@/types/schemas";

interface Message {
  role: "user" | "assistant";
  content: string;
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  );
}

export default function SimulatePage() {
  const params = useParams<{ sessionId: string }>();
  const router = useRouter();
  const getSession = usePrepStore((s) => s.getSession);

  const [session, setSession] = useState<PrepSession | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [personaPanelOpen, setPersonaPanelOpen] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const s = getSession(params.sessionId);
    if (s) {
      setSession(s);
    } else {
      router.push("/");
    }
  }, [params.sessionId, getSession, router]);

  useEffect(() => {
    if (session && !isInitialized) {
      setIsInitialized(true);
      kickoffSimulation(session);
    }
  }, [session, isInitialized]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  const kickoffSimulation = async (s: PrepSession) => {
    setStreaming(true);
    const openingMessage: Message = {
      role: "user",
      content: `[Start the meeting. You are ${s.personName}. Open naturally based on the meeting context.]`,
    };
    await streamResponse([openingMessage], s, true);
  };

  const streamResponse = async (
    msgs: Message[],
    s: PrepSession,
    isOpening = false
  ) => {
    abortRef.current = new AbortController();
    setStreaming(true);

    try {
      const response = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: msgs,
          personName: s.personName,
          persona: s.persona,
          meetingContext: s.meetingContext,
          meetingType: s.meetingType,
        }),
        signal: abortRef.current.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error("Simulation request failed");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";

      setMessages((prev) => [
        ...(isOpening ? [] : prev),
        ...(isOpening ? [] : []),
        { role: "assistant", content: "" },
      ]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        assistantText += chunk;
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content: assistantText,
          };
          return updated;
        });
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        console.error("Simulation error:", err);
      }
    } finally {
      setStreaming(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || streaming || !session) return;

    const userMessage: Message = { role: "user", content: input.trim() };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");

    await streamResponse(updatedMessages, session);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleReset = () => {
    if (abortRef.current) abortRef.current.abort();
    setMessages([]);
    setIsInitialized(false);
    if (session) {
      setIsInitialized(true);
      kickoffSimulation(session);
    }
  };

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-4 h-4 rounded-full bg-lime animate-pulse" />
      </div>
    );
  }

  const displayMessages = messages.filter(
    (m) => !m.content.startsWith("[Start the meeting")
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push(`/prep/${params.sessionId}`)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <p className="font-heading font-semibold text-foreground text-sm">
              Simulation — {session.personName}
            </p>
            <p className="font-label text-xs text-lime">Live roleplay</p>
          </div>
        </div>
        <button
          onClick={handleReset}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-xs font-label"
        >
          <RotateCcw size={14} />
          Restart
        </button>
      </header>

      {/* Persona quick-ref panel */}
      <div className="border-b border-border">
        <button
          onClick={() => setPersonaPanelOpen(!personaPanelOpen)}
          className="w-full flex items-center justify-between px-6 py-3 text-left hover:bg-secondary/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="font-label text-xs text-muted-foreground uppercase tracking-widest">
              Persona quick-ref
            </span>
            <div className="flex gap-1">
              {session.persona.triggers.resonates.slice(0, 2).map((t, i) => (
                <span
                  key={i}
                  className="font-label text-xs bg-lime/10 text-lime border border-lime/20 px-2 py-0.5 rounded-full"
                >
                  {t.split(" ").slice(0, 2).join(" ")}
                </span>
              ))}
            </div>
          </div>
          {personaPanelOpen ? (
            <ChevronUp size={14} className="text-muted-foreground" />
          ) : (
            <ChevronDown size={14} className="text-muted-foreground" />
          )}
        </button>
        {personaPanelOpen && (
          <div className="px-6 pb-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <p className="font-label text-muted-foreground uppercase tracking-widest mb-2">
                Style
              </p>
              <p className="text-foreground capitalize">
                {session.persona.communicationStyle.primary}
              </p>
              <p className="text-muted-foreground mt-1">
                {session.persona.communicationStyle.traits.join(" · ")}
              </p>
            </div>
            <div>
              <p className="font-label text-muted-foreground uppercase tracking-widest mb-2">
                Resonates with
              </p>
              <ul className="space-y-1">
                {session.persona.triggers.resonates.slice(0, 3).map((t, i) => (
                  <li key={i} className="text-foreground">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-label text-muted-foreground uppercase tracking-widest mb-2">
                Resists
              </p>
              <ul className="space-y-1">
                {session.persona.triggers.resists.slice(0, 3).map((t, i) => (
                  <li key={i} className="text-foreground">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 max-w-3xl mx-auto w-full">
        {displayMessages.length === 0 && !streaming && (
          <div className="flex items-center justify-center h-40">
            <p className="font-label text-xs text-muted-foreground">
              Starting simulation…
            </p>
          </div>
        )}

        {displayMessages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
          >
            {/* Avatar */}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-label text-xs font-medium ${
                msg.role === "user"
                  ? "bg-lime text-[#0E1013]"
                  : "bg-secondary border border-border text-foreground"
              }`}
            >
              {msg.role === "user" ? (
                <User size={14} />
              ) : (
                session.personName.charAt(0).toUpperCase()
              )}
            </div>

            {/* Bubble */}
            <div
              className={`max-w-[75%] rounded-[14px] px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-lime text-[#0E1013] rounded-tr-[4px]"
                  : "bg-card border border-border text-foreground rounded-tl-[4px]"
              }`}
            >
              {msg.content || (streaming && i === displayMessages.length - 1 ? (
                <TypingIndicator />
              ) : null)}
            </div>
          </div>
        ))}

        {streaming && displayMessages[displayMessages.length - 1]?.role !== "assistant" && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-secondary border border-border text-foreground font-label text-xs font-medium">
              {session.personName.charAt(0).toUpperCase()}
            </div>
            <div className="bg-card border border-border rounded-[14px] rounded-tl-[4px]">
              <TypingIndicator />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-border px-6 py-4 bg-background">
        <div className="max-w-3xl mx-auto flex gap-3 items-end">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Your response to ${session.personName}…`}
            rows={1}
            className="flex-1 bg-secondary border border-border rounded-[10px] px-4 py-3 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-lime text-sm resize-none max-h-32"
            style={{
              height: "auto",
              minHeight: "48px",
            }}
            disabled={streaming}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || streaming}
            className="w-11 h-11 flex items-center justify-center bg-lime text-[#0E1013] rounded-[10px] hover:bg-lime/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            <Send size={16} />
          </button>
        </div>
        <p className="text-center font-label text-xs text-muted-foreground mt-3">
          Press Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
