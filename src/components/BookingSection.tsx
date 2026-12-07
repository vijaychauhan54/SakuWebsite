"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import {
  Calendar,
  Clock,
  CheckCircle2,
  MessageCircle,
  AlertCircle,
  Sparkles,
  Mic,
  MicOff,
  Wand2,
  PenLine,
  ChevronDown,
  Check,
} from "lucide-react";
import { SERVICES } from "@/data/services";
import { CLINIC_INFO } from "@/data/clinic";
import { getAvailableSlots, getScheduleForDate } from "@/data/availability";
import { useClientMinute } from "@/lib/useClientTime";
import { Reveal } from "@/components/Reveal";

interface BookingSectionProps {
  selectedService: string;
  onSelectService: (service: string) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognition(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function getDefaultDateString(epochMinute: number): string {
  const d = new Date(epochMinute * 60_000);
  if (d.getDay() === 0) {
    d.setDate(d.getDate() + 1);
  }
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

const AI_QUICK_EXAMPLES = [
  "I'm Rahul, 9876543210, rahul@gmail.com, back pain, tomorrow morning",
  "My name is Ananya, +91 98112 34567, knee rehab on Monday evening",
];

export function BookingSection({ selectedService, onSelectService }: BookingSectionProps) {
  const service = selectedService || SERVICES[0].title;
  const clientMinute = useClientMinute();
  const minDate = clientMinute > 0 ? new Date(clientMinute * 60_000).toISOString().split("T")[0] : "";
  const defaultDate = clientMinute > 0 ? getDefaultDateString(clientMinute) : "";

  const [entryMode, setEntryMode] = useState<"manual" | "ai">("manual");
  const [aiTranscript, setAiTranscript] = useState("");
  const [aiParsing, setAiParsing] = useState(false);
  const [aiStatus, setAiStatus] = useState<{ type: "success" | "info" | "error"; text: string } | null>(null);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const [customDate, setCustomDate] = useState("");
  const date = customDate || defaultDate;
  const [selectedSlot, setSelectedSlot] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [therapyMenuOpen, setTherapyMenuOpen] = useState(false);
  const therapyMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!therapyMenuOpen) return;
    function handleOutside(e: MouseEvent) {
      if (therapyMenuRef.current && !therapyMenuRef.current.contains(e.target as Node)) {
        setTherapyMenuOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setTherapyMenuOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [therapyMenuOpen]);

  const therapyOptions = useMemo(
    () => [
      { title: "Initial Physiotherapy Assessment", duration: "45 mins" },
      ...SERVICES.map((s) => ({ title: s.title, duration: s.duration })),
    ],
    []
  );
  const activeTherapyOption =
    therapyOptions.find((o) => o.title === service) ?? therapyOptions[0];
  const [confirmation, setConfirmation] = useState<{
    bookingId: string;
    whatsappUrl: string;
  } | null>(null);

  const slots = useMemo(() => getAvailableSlots(date), [date]);
  const daySchedule = useMemo(() => getScheduleForDate(date), [date]);
  const activeSlot = slots.includes(selectedSlot) ? selectedSlot : (slots[0] ?? "");

  function handleToggleVoice() {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRec = getSpeechRecognition();
    if (!SpeechRec) {
      setAiStatus({
        type: "info",
        text: "Voice dictation is not supported in this browser. Type or paste your details below instead.",
      });
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = "en-IN";
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        let combined = "";
        for (let i = 0; i < event.results.length; i++) {
          combined += event.results[i][0].transcript;
        }
        setAiTranscript(combined.trim());
      };

      recognition.onerror = () => {
        setIsListening(false);
        setAiStatus({
          type: "error",
          text: "Could not access microphone. Please check permissions or type your details.",
        });
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setAiStatus(null);
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setAiStatus({
        type: "info",
        text: "Could not start voice input. Please type your booking details below.",
      });
    }
  }

  async function handleAutoFill() {
    const trimmed = aiTranscript.trim();
    if (!trimmed) {
      setAiStatus({
        type: "error",
        text: "Please speak or type your booking details first.",
      });
      return;
    }

    setAiParsing(true);
    setAiStatus(null);
    setError("");

    try {
      const res = await fetch("/api/parse-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) {
        setAiStatus({
          type: "error",
          text: data.error || "Could not parse your details. Please fill manually.",
        });
        return;
      }

      if (data.name) setName(data.name);
      if (data.phone) setPhone(data.phone);
      if (data.email) setEmail(data.email);
      if (data.service) onSelectService(data.service);
      if (data.date) setCustomDate(data.date);
      if (data.timeSlot) setSelectedSlot(data.timeSlot);
      if (data.notes) setNotes(data.notes);

      setAiStatus({
        type: "success",
        text: "Form auto-filled! Review your highlighted slot and details below, then submit.",
      });
    } catch {
      setAiStatus({
        type: "error",
        text: "Network error while parsing details. Please try again.",
      });
    } finally {
      setAiParsing(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!activeSlot) {
      setError("Please select an open date and time slot.");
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
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit booking. Please try again.");
      } else {
        const waText = encodeURIComponent(
          `Hello ${CLINIC_INFO.doctorName}, I would like to confirm my physiotherapy session:\n• Ref: ${data.bookingId}\n• Name: ${name}\n• Therapy: ${service}\n• Date: ${date}\n• Time: ${activeSlot}${notes ? `\n• Notes: ${notes}` : ""}`
        );
        setConfirmation({
          bookingId: data.bookingId,
          whatsappUrl: `https://wa.me/${CLINIC_INFO.contact.whatsappNumber}?text=${waText}`,
        });
      }
    } catch {
      setError("Network error while booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="book" className="relative overflow-hidden py-16 sm:py-24 bg-gradient-to-b from-indigo-50/70 via-cyan-50/40 to-[#F8FAFC]">
      <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-indigo-200/35 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-cyan-200/35 blur-3xl" />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <span className="inline-block rounded-full border border-indigo-100 bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700 shadow-xs">
            Online Appointment
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Book a Session with {CLINIC_INFO.doctorName}
          </h2>
          <p className="mt-2 text-base text-slate-600">
            Fill manually or speak naturally with AI + Voice Fill for instant scheduling.
          </p>

          {/* Mode Switcher */}
          {!confirmation && (
            <div className="mt-6 inline-flex rounded-full border border-indigo-100 bg-white/90 p-1.5 shadow-sm backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setEntryMode("manual")}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                  entryMode === "manual"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <PenLine className="h-3.5 w-3.5" />
                Manual Fill
              </button>
              <button
                type="button"
                onClick={() => setEntryMode("ai")}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                  entryMode === "ai"
                    ? "bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-sm shadow-indigo-500/25"
                    : "text-slate-600 hover:text-indigo-700"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                AI + Voice Fill
              </button>
            </div>
          )}
        </Reveal>

        <Reveal delayMs={100} className="mt-8 rounded-3xl border border-indigo-100/90 bg-white/95 p-5 shadow-xl shadow-indigo-500/10 backdrop-blur-sm sm:p-8 lg:p-10">
          {confirmation ? (
            <div className="py-6 text-center animate-fade-up">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h3 className="mt-4 text-2xl font-bold text-slate-900">
                Session Request Received!
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Reference ID: <strong className="text-indigo-700">{confirmation.bookingId}</strong>
              </p>
              <div className="mx-auto mt-5 max-w-md rounded-2xl border border-slate-200/80 bg-slate-50 p-4 text-left text-sm text-slate-700">
                <p><strong>Therapy:</strong> {service}</p>
                <p className="mt-1"><strong>Date & Time:</strong> {date} at {activeSlot}</p>
                <p className="mt-1"><strong>Patient:</strong> {name} ({phone})</p>
              </div>

              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <a
                  href={confirmation.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Confirm via WhatsApp Now
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmation(null);
                    setNotes("");
                  }}
                  className="min-h-[44px] rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98] cursor-pointer"
                >
                  Book Another Session
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* AI + Voice Auto-Fill Panel */}
              {entryMode === "ai" && (
                <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/80 via-white to-cyan-50/70 p-4 sm:p-5 animate-fade-up">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3 sm:items-center">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-xs">
                        <Wand2 className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900">
                          Speak or Type Naturally
                        </p>
                        <p className="text-xs leading-relaxed text-slate-600">
                          We&apos;ll extract your name, contact, therapy, date &amp; preferred slot.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleToggleVoice}
                      className={`inline-flex min-h-[40px] w-full shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer sm:w-auto ${
                        isListening
                          ? "bg-red-600 text-white shadow-md shadow-red-500/25 animate-pulse"
                          : "border border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50"
                      }`}
                    >
                      {isListening ? (
                        <>
                          <MicOff className="h-3.5 w-3.5 shrink-0" />
                          Stop Listening
                        </>
                      ) : (
                        <>
                          <Mic className="h-3.5 w-3.5 shrink-0" />
                          Voice Mic
                        </>
                      )}
                    </button>
                  </div>

                  <textarea
                    rows={2}
                    maxLength={800}
                    value={aiTranscript}
                    onChange={(e) => setAiTranscript(e.target.value)}
                    placeholder="e.g. I'm Rahul, 9876543210, rahul@gmail.com, back pain, tomorrow morning"
                    className="mt-3 w-full rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-600/10 sm:text-sm"
                  />

                  <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap gap-1.5">
                      {AI_QUICK_EXAMPLES.map((example, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setAiTranscript(example)}
                          className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-medium text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700 cursor-pointer"
                        >
                          Try example {idx + 1}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleAutoFill}
                      disabled={aiParsing}
                      className="inline-flex min-h-[42px] w-full shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-indigo-600 to-cyan-600 px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 active:scale-[0.98] disabled:opacity-50 cursor-pointer sm:w-auto"
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      {aiParsing ? "Auto-Filling..." : "Auto-Fill Form"}
                    </button>
                  </div>

                  {aiStatus && (
                    <div
                      className={`mt-3 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                        aiStatus.type === "success"
                          ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                          : aiStatus.type === "error"
                          ? "border border-red-200 bg-red-50 text-red-700"
                          : "border border-amber-200 bg-amber-50 text-amber-800"
                      }`}
                    >
                      {aiStatus.type === "success" ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 shrink-0" />
                      )}
                      <span>{aiStatus.text}</span>
                    </div>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                  <div ref={therapyMenuRef} className="relative">
                    <label className="block text-sm font-semibold text-slate-800">
                      Select Therapy
                    </label>
                    <button
                      type="button"
                      onClick={() => setTherapyMenuOpen((prev) => !prev)}
                      aria-expanded={therapyMenuOpen}
                      aria-haspopup="listbox"
                      className="mt-1.5 flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-left text-sm text-slate-900 transition-all hover:border-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-600/10 cursor-pointer"
                    >
                      <span className="min-w-0 flex-1 break-words font-medium leading-snug">
                        {activeTherapyOption.title}{" "}
                        <span className="text-xs font-normal text-slate-500">
                          ({activeTherapyOption.duration})
                        </span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                          therapyMenuOpen ? "rotate-180 text-indigo-600" : ""
                        }`}
                      />
                    </button>

                    {therapyMenuOpen && (
                      <ul
                        role="listbox"
                        className="absolute left-0 right-0 z-30 mt-1.5 max-h-64 w-full overflow-y-auto rounded-2xl border border-indigo-100 bg-white p-1.5 shadow-xl shadow-indigo-950/15 animate-fade-up"
                      >
                        {therapyOptions.map((opt) => {
                          const selected = opt.title === service;
                          return (
                            <li key={opt.title}>
                              <button
                                type="button"
                                role="option"
                                aria-selected={selected}
                                onClick={() => {
                                  onSelectService(opt.title);
                                  setTherapyMenuOpen(false);
                                }}
                                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs transition cursor-pointer sm:text-sm ${
                                  selected
                                    ? "bg-indigo-50 font-semibold text-indigo-700"
                                    : "text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                <span className="min-w-0 flex-1 break-words leading-snug">
                                  {opt.title}{" "}
                                  <span className="text-[11px] font-normal text-slate-500">
                                    ({opt.duration})
                                  </span>
                                </span>
                                {selected && (
                                  <Check className="h-4 w-4 shrink-0 text-indigo-600" />
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-800">
                      Preferred Date
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        type="date"
                        required
                        min={minDate || undefined}
                        value={date}
                        onChange={(e) => setCustomDate(e.target.value)}
                        className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 transition-all hover:border-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-600/10 sm:text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Time Slots */}
                <div>
                  <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                      <Clock className="h-4 w-4 text-indigo-600" />
                      Available Time Slots
                    </label>
                    {daySchedule && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        {daySchedule.day}: {daySchedule.display}
                      </span>
                    )}
                  </div>

                  {slots.length === 0 ? (
                    <p className="mt-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
                      The clinic is closed on this day. Please choose Monday–Saturday.
                    </p>
                  ) : (
                    <div className="mt-3 grid grid-cols-2 gap-2.5 min-[400px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5">
                      {slots.map((slot) => {
                        const active = activeSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setSelectedSlot(slot)}
                            aria-pressed={active}
                            className={`min-h-[44px] rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all duration-200 active:scale-[0.97] cursor-pointer ${
                              active
                                ? "border-indigo-600 bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20 ring-2 ring-indigo-600/20"
                                : "border-slate-200 bg-slate-50/90 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700"
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Patient Info */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                  <div>
                    <label className="block text-sm font-semibold text-slate-800">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      placeholder="e.g. Priya Verma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 transition-all hover:border-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-600/10 sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-800">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      minLength={7}
                      maxLength={20}
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 transition-all hover:border-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-600/10 sm:text-sm"
                    />
                  </div>

                  <div className="sm:col-span-2 lg:col-span-1">
                    <label className="block text-sm font-semibold text-slate-800">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 transition-all hover:border-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-600/10 sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800">
                    Pain Area or Brief Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={400}
                    placeholder="e.g. Lower back pain since 1 week, prefer morning slot..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 transition-all hover:border-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-600/10 sm:text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || slots.length === 0}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.99] disabled:opacity-50 cursor-pointer sm:px-6 sm:text-base"
                >
                  <Calendar className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                  {submitting ? "Confirming..." : "Request Therapy Session"}
                </button>
              </form>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
