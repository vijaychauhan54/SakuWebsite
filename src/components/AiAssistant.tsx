"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import {
  Sparkles,
  X,
  Send,
  Calendar,
  MessageCircle,
  Bot,
  FileText,
  CheckCircle2,
  Forward,
} from "lucide-react";
import { CLINIC_INFO } from "@/data/clinic";
import { SERVICES } from "@/data/services";
import { getAvailableSlots, getCurrentAvailabilityStatus } from "@/data/availability";
import { useClientMinute } from "@/lib/useClientTime";

interface Message {
  role: "user" | "assistant";
  content: string;
  showBooking?: boolean;
  forwardToDoctor?: boolean;
  sources?: string[];
  originalQuery?: string;
}

interface AiAssistantProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
}

const INITIAL_PROMPTS = [
  "What are your clinic timings?",
  "Book a therapy session",
  "Do you treat sciatica or back pain?",
  "What are the session charges?",
];

const FOLLOWUP_PROMPTS = [
  "Book a session now",
  "Are you open on Saturday?",
  "Do you offer home visits?",
  "Can you review my MRI report?",
];

function InChatBookingCard({ onBooked }: { onBooked: (summary: string) => void }) {
  const clientMinute = useClientMinute();
  const defaultDate = useMemo(() => {
    if (clientMinute <= 0) return "";
    const d = new Date(clientMinute * 60_000);
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  }, [clientMinute]);

  const [service, setService] = useState(SERVICES[0].title);
  const [customDate, setCustomDate] = useState("");
  const date = customDate || defaultDate;
  const slots = useMemo(() => getAvailableSlots(date), [date]);
  const [slot, setSlot] = useState("");
  const activeSlot = slots.includes(slot) ? slot : (slots[0] ?? "");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [doneRef, setDoneRef] = useState<string | null>(null);

  async function handleQuickBook(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!activeSlot) {
      setError("Please select an open date.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          service,
          date,
          timeSlot: activeSlot,
          notes: "Booked via AI Assistant",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Booking failed.");
      } else {
        setDoneRef(data.bookingId);
        onBooked(`Booked **${service}** on **${date} at ${activeSlot}** (Ref: ${data.bookingId}).`);
      }
    } catch {
      setError("Network error.");
    } finally {
      setSubmitting(false);
    }
  }

  if (doneRef) {
    return (
      <div className="mt-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-3 text-xs text-emerald-900 shadow-xs">
        <div className="flex items-center gap-2 font-bold">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span className="break-words">Confirmed! Ref: {doneRef}</span>
        </div>
      </div>
    );
  }

  const inputClass =
    "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";

  return (
    <form
      onSubmit={handleQuickBook}
      className="mt-2.5 w-full space-y-2.5 rounded-2xl border border-indigo-200/80 bg-gradient-to-b from-indigo-50/80 to-white p-3 text-xs shadow-xs"
    >
      <div className="flex items-center gap-1.5 font-bold text-indigo-950">
        <Calendar className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
        <span>Quick In-Chat Booking</span>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-2.5 py-1.5 text-[11px] font-medium text-red-600 border border-red-200/70">
          {error}
        </p>
      )}

      <select
        value={service}
        onChange={(e) => setService(e.target.value)}
        aria-label="Select therapy service"
        className={inputClass}
      >
        {SERVICES.map((s) => (
          <option key={s.id} value={s.title}>
            {s.title}
          </option>
        ))}
      </select>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <input
          type="date"
          required
          value={date}
          onChange={(e) => setCustomDate(e.target.value)}
          aria-label="Preferred date"
          className={inputClass}
        />
        <select
          value={activeSlot}
          onChange={(e) => setSlot(e.target.value)}
          aria-label="Preferred time slot"
          className={inputClass}
        >
          {slots.length === 0 ? (
            <option value="">Closed</option>
          ) : (
            slots.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))
          )}
        </select>
      </div>

      <input
        type="text"
        required
        placeholder="Your Full Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className={inputClass}
      />

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <input
          type="tel"
          required
          placeholder="Phone / WhatsApp"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className={inputClass}
        />
        <input
          type="email"
          required
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={submitting || slots.length === 0}
        className="w-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-500/25 transition-all hover:from-indigo-700 hover:to-violet-700 active:scale-[0.99] disabled:opacity-50 cursor-pointer"
      >
        {submitting ? "Booking..." : "Confirm Session"}
      </button>
    </form>
  );
}

export function AiAssistant({ isOpen, onToggle }: AiAssistantProps) {
  const clientMinute = useClientMinute();
  const status =
    clientMinute > 0
      ? getCurrentAvailabilityStatus(new Date(clientMinute * 60_000))
      : {
          isOpen: true,
          statusLabel: "24/7 AI Help",
          detail: "Ask me about timings, therapies, or booking!",
          todayHours: "9:30 AM – 8:00 PM",
        };

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: `Hi! I'm ${CLINIC_INFO.doctorName}'s AI Assistant. I can answer questions from her clinic guide & uploaded PDFs, book a session right here, or forward complex questions directly to Dr. Sakshi!`,
    },
  ]);
  const [aiMode, setAiMode] = useState<"gemini" | "fallback" | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [inputDisabled, setInputDisabled] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen, loading]);

  const activePrompts = messages.length <= 1 ? INITIAL_PROMPTS : FOLLOWUP_PROMPTS;

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading || inputDisabled) return;

    const nextMessages: Message[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: messages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (data.blocked || res.status === 403) {
        setInputDisabled(true);
      }
      if (data.mode === "gemini" || data.mode === "fallback") {
        setAiMode(data.mode);
      }
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content:
            data.reply ||
            "I couldn't reach the assistant right now. Please use the Book Session form or WhatsApp!",
          showBooking: Boolean(data.showBooking),
          forwardToDoctor: Boolean(data.forwardToDoctor),
          sources: Array.isArray(data.sources) ? data.sources : [],
          originalQuery: trimmed,
        },
      ]);
    } catch {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content: "Network issue. You can still book directly or message Dr. Sakshi on WhatsApp!",
          forwardToDoctor: true,
          originalQuery: trimmed,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-3 right-3 z-50 flex flex-col items-end gap-2.5 sm:bottom-5 sm:right-5 sm:gap-3">
      {isOpen && (
        <div className="flex h-[min(560px,calc(100dvh-5.5rem))] w-[calc(100vw-1.5rem)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-indigo-200/70 bg-white/95 backdrop-blur-xl shadow-2xl shadow-indigo-950/25 animate-fade-up sm:h-[min(580px,calc(100dvh-6.5rem))] sm:w-[390px] sm:rounded-3xl">
          {/* Header */}
          <div className="relative flex items-center justify-between bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 px-4 py-3.5 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                <Bot className="h-5 w-5 text-cyan-300" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold leading-tight">
                  Dr. Sakshi&apos;s AI Assistant
                </p>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-cyan-200">
                  <span
                    className={`inline-block h-2 w-2 shrink-0 rounded-full ${
                      status.isOpen ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
                    }`}
                  />
                  <span className="truncate">
                    {status.isOpen ? "Clinic Open" : "Away Mode · 24/7 AI"}
                    {aiMode === "gemini" ? " · Live Gemini" : ""}
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggle(false)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
              aria-label="Close AI Assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3.5 overflow-y-auto bg-gradient-to-b from-slate-50 to-white p-3.5 sm:p-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[90%] break-words whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed sm:max-w-[88%] sm:text-xs ${
                    msg.role === "user"
                      ? "rounded-br-sm bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/20"
                      : "rounded-bl-sm border border-slate-200/80 bg-white text-slate-800 shadow-xs"
                  }`}
                >
                  {msg.content}

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2">
                      {msg.sources.map((src) => (
                        <span
                          key={src}
                          className="inline-flex max-w-full items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700"
                        >
                          <FileText className="h-2.5 w-2.5 shrink-0" />
                          <span className="truncate">{src}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  {msg.showBooking && (
                    <InChatBookingCard
                      onBooked={(summary) =>
                        setMessages((prev) => [
                          ...prev,
                          { role: "assistant", content: summary },
                        ])
                      }
                    />
                  )}

                  {msg.forwardToDoctor && (
                    <div className="mt-2.5 rounded-xl border border-emerald-200 bg-emerald-50/80 p-2.5">
                      <p className="text-[11px] font-semibold text-emerald-900">
                        Need Dr. Sakshi&apos;s personal reply?
                      </p>
                      <a
                        href={`https://wa.me/${CLINIC_INFO.contact.whatsappNumber}?text=${encodeURIComponent(
                          `Hello ${CLINIC_INFO.doctorName}, I asked your AI assistant: "${msg.originalQuery || ""}" — could you please help me with this?`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-700"
                      >
                        <Forward className="h-3 w-3 shrink-0" />
                        <span>Forward to Dr. Sakshi on WhatsApp</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs text-slate-500 shadow-xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-bounce" />
                  <span className="ml-1 text-[11px] font-medium text-slate-500">Thinking...</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Dynamic Quick Prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-white/90 px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {activePrompts.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading || inputDisabled}
                onClick={() => sendMessage(q)}
                className="shrink-0 whitespace-nowrap rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3 py-1.5 text-[11px] font-medium text-indigo-700 transition-all hover:border-indigo-300 hover:bg-indigo-100 active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-slate-200/80 bg-white px-3 py-2.5"
          >
            <input
              type="text"
              value={input}
              disabled={inputDisabled}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                inputDisabled
                  ? "Chat disabled due to inappropriate language"
                  : "Ask anything or say 'book session'..."
              }
              className="min-w-0 flex-1 rounded-full bg-slate-100 px-3.5 py-2 text-[13px] text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/30 disabled:cursor-not-allowed disabled:bg-red-50 disabled:text-red-700 disabled:placeholder:text-red-500 sm:text-xs"
            />
            <a
              href="#book"
              onClick={() => onToggle(false)}
              title="Go to Booking Form"
              aria-label="Go to Booking Form"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-700 transition-colors hover:bg-indigo-100"
            >
              <Calendar className="h-4 w-4" />
            </a>
            <button
              type="submit"
              disabled={loading || inputDisabled || !input.trim()}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/25 transition-all hover:from-indigo-700 hover:to-violet-700 active:scale-95 disabled:opacity-40 cursor-pointer"
              aria-label="Send message"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Action Buttons */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <a
          href={`https://wa.me/${CLINIC_INFO.contact.whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/25 transition-transform duration-300 hover:scale-105 hover:bg-emerald-700 sm:h-12 sm:w-12"
        >
          <MessageCircle className="h-5 w-5 sm:h-6 sm:w-6" />
        </a>

        <div className="relative">
          {!isOpen && (
            <span className="pointer-events-none absolute inset-0 rounded-full bg-indigo-500 animate-pulse-ring" />
          )}
          <button
            type="button"
            onClick={() => onToggle(!isOpen)}
            className="relative inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xl shadow-indigo-500/30 transition-transform duration-300 hover:scale-105 active:scale-95 cursor-pointer sm:px-5 sm:py-3 sm:text-sm"
          >
            <Sparkles className="h-4 w-4 text-cyan-200" />
            <span>{isOpen ? "Hide Assistant" : "Ask AI Assistant"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
