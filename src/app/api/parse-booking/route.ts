import { NextRequest, NextResponse } from "next/server";
import { SERVICES } from "@/data/services";
import { getAvailableSlots } from "@/data/availability";

export interface ParsedBooking {
  name: string;
  phone: string;
  email: string;
  service: string;
  date: string;
  timeSlot: string;
  notes: string;
  mode?: "gemini" | "fallback";
}

const VALID_SERVICES = [
  "Initial Physiotherapy Assessment",
  ...SERVICES.map((s) => s.title),
];

function formatDateYYYYMMDD(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function slotToMinutes(slot: string): number {
  const match = slot.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return -1;
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === "PM" && h !== 12) h += 12;
  if (period === "AM" && h === 12) h = 0;
  return h * 60 + m;
}

function matchClosestSlot(targetMins: number, slots: string[]): string {
  if (slots.length === 0) return "";
  let best = slots[0];
  let bestDiff = Infinity;
  for (const s of slots) {
    const mins = slotToMinutes(s);
    const diff = Math.abs(mins - targetMins);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = s;
    }
  }
  return best;
}

function resolveTimeSlot(hint: string, dateStr: string): string {
  const targetDate = dateStr || formatDateYYYYMMDD(new Date());
  const slots = getAvailableSlots(targetDate);
  if (slots.length === 0) return "";

  const lower = hint.toLowerCase();

  // Exact or approximate time e.g. "10:30 am", "5 pm", "17:00"
  const timeMatch = lower.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/);
  if (timeMatch) {
    let h = parseInt(timeMatch[1], 10);
    const m = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
    const period = timeMatch[3];
    if (h >= 1 && h <= 23 && m >= 0 && m <= 59) {
      if (period === "pm" && h < 12) h += 12;
      else if (period === "am" && h === 12) h = 0;
      else if (!period && h >= 1 && h <= 8) h += 12; // e.g. "at 5" -> 5 PM
      return matchClosestSlot(h * 60 + m, slots);
    }
  }

  if (/\b(morning|early)\b/.test(lower)) {
    return slots.find((s) => slotToMinutes(s) < 12 * 60) ?? slots[0];
  }
  if (/\b(afternoon|noon|lunch)\b/.test(lower)) {
    return (
      slots.find((s) => {
        const mins = slotToMinutes(s);
        return mins >= 12 * 60 && mins < 16 * 60;
      }) ?? slots[0]
    );
  }
  if (/\b(evening|late)\b/.test(lower)) {
    return slots.find((s) => slotToMinutes(s) >= 16 * 60) ?? slots[slots.length - 1];
  }

  return "";
}

function resolveDate(transcript: string, now = new Date()): string {
  const lower = transcript.toLowerCase();

  // Explicit YYYY-MM-DD
  const isoMatch = transcript.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
  if (isoMatch) return isoMatch[1];

  // Explicit DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = transcript.match(/\b(\d{1,2})[/-](\d{1,2})[/-](20\d{2})\b/);
  if (dmyMatch) {
    const dd = dmyMatch[1].padStart(2, "0");
    const mm = dmyMatch[2].padStart(2, "0");
    return `${dmyMatch[3]}-${mm}-${dd}`;
  }

  if (/\bday after tomorrow\b/.test(lower)) {
    const d = new Date(now);
    d.setDate(d.getDate() + 2);
    return formatDateYYYYMMDD(d);
  }
  if (/\btomorrow\b/.test(lower)) {
    const d = new Date(now);
    d.setDate(d.getDate() + 1);
    return formatDateYYYYMMDD(d);
  }
  if (/\btoday\b/.test(lower)) {
    return formatDateYYYYMMDD(now);
  }

  const weekdays = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];
  for (let i = 0; i < weekdays.length; i++) {
    if (new RegExp(`\\b${weekdays[i]}\\b`, "i").test(lower)) {
      const d = new Date(now);
      const diff = (i - d.getDay() + 7) % 7 || 7;
      d.setDate(d.getDate() + diff);
      return formatDateYYYYMMDD(d);
    }
  }

  return "";
}

function resolveService(transcript: string): string {
  const lower = transcript.toLowerCase();

  // Direct title match
  for (const title of VALID_SERVICES) {
    if (lower.includes(title.toLowerCase())) return title;
  }

  if (/home\s*visit|doorstep|elderly|senior|bedridden/.test(lower)) {
    return "Home Visit Physiotherapy";
  }
  if (/back|neck|spine|sciatica|slip\s*disc|cervical|lumbar|posture/.test(lower)) {
    return "Back, Neck & Spine Care";
  }
  if (/sport|acl|ligament|runner|athlete|sprain|tear|rotator/.test(lower)) {
    return "Sports Injury & Performance Rehab";
  }
  if (/surg|post[\s-]*op|replacement|tkr|fracture/.test(lower)) {
    return "Post-Surgical Rehabilitation";
  }
  if (/needl|cupping|iastm|trigger\s*point|knot|myofascial/.test(lower)) {
    return "Dry Needling, Cupping & IASTM";
  }
  if (/knee|shoulder|elbow|hip|ankle|joint|frozen|arthritis|plantar/.test(lower)) {
    return "Orthopedic & Joint Rehabilitation";
  }
  if (/initial|assessment|first\s*visit|checkup|consult/.test(lower)) {
    return "Initial Physiotherapy Assessment";
  }

  return "";
}

function parseBookingFallback(transcript: string): ParsedBooking {
  const emailMatch = transcript.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0].trim() : "";

  const phoneMatch = transcript.match(/(?:\+?\d[\d\s-]{7,15}\d)/);
  const phone = phoneMatch ? phoneMatch[0].replace(/\s+/g, " ").trim() : "";

  let name = "";
  const nameMatch = transcript.match(
    /(?:my name is|i am|i'm|this is|name\s*[:is]*)\s+([A-Za-z][A-Za-z\s]{1,35}?)(?=\s*(?:,|and\b|\d|phone|email|for\b|with\b|at\b|on\b|tomorrow|today|$))/i
  );
  if (nameMatch?.[1]) {
    name = nameMatch[1]
      .trim()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  const service = resolveService(transcript);
  const date = resolveDate(transcript);
  const timeSlot = resolveTimeSlot(transcript, date);

  // Extract concise notes if pain/symptom keywords appear
  const notes = transcript.trim().slice(0, 300);

  return {
    name,
    phone,
    email,
    service,
    date,
    timeSlot,
    notes,
    mode: "fallback",
  };
}

export async function POST(req: NextRequest) {
  let body: { transcript?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const transcript =
    typeof body.transcript === "string"
      ? body.transcript.replace(/[<>]/g, "").trim().slice(0, 800)
      : "";

  if (!transcript) {
    return NextResponse.json(
      { error: "Please enter or speak your booking details." },
      { status: 400 }
    );
  }

  const fallback = parseBookingFallback(transcript);
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(fallback);
  }

  try {
    const todayStr = formatDateYYYYMMDD(new Date());
    const prompt = `Extract physiotherapy appointment booking details from the user's message.
Today's date is ${todayStr}.
Valid service values (pick the closest match or "" if unclear):
${VALID_SERVICES.map((s) => `- "${s}"`).join("\n")}

Return ONLY valid JSON with these exact string keys:
{
  "name": "",
  "phone": "",
  "email": "",
  "service": "",
  "date": "YYYY-MM-DD or empty string",
  "timeSlot": "12-hour slot like '10:15 AM' or '5:30 PM' or morning/evening hint, or empty string",
  "notes": "brief summary of symptoms/notes"
}

User message: """${transcript}"""`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 300,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!response.ok) {
      return NextResponse.json(fallback);
    }

    const data = await response.json();
    const rawText: string =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    const parsed = JSON.parse(rawText) as Partial<ParsedBooking>;

    const resolvedDate =
      typeof parsed.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date)
        ? parsed.date
        : fallback.date;

    const resolvedService =
      typeof parsed.service === "string" && VALID_SERVICES.includes(parsed.service)
        ? parsed.service
        : fallback.service;

    const slotHint =
      typeof parsed.timeSlot === "string" && parsed.timeSlot.trim()
        ? parsed.timeSlot
        : transcript;
    const resolvedSlot = resolveTimeSlot(slotHint, resolvedDate) || fallback.timeSlot;

    return NextResponse.json({
      name: (typeof parsed.name === "string" ? parsed.name.trim() : "") || fallback.name,
      phone: (typeof parsed.phone === "string" ? parsed.phone.trim() : "") || fallback.phone,
      email: (typeof parsed.email === "string" ? parsed.email.trim() : "") || fallback.email,
      service: resolvedService,
      date: resolvedDate,
      timeSlot: resolvedSlot,
      notes: (typeof parsed.notes === "string" ? parsed.notes.trim() : "") || fallback.notes,
      mode: "gemini",
    } satisfies ParsedBooking);
  } catch {
    return NextResponse.json(fallback);
  }
}
