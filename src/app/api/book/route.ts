import { NextRequest, NextResponse } from "next/server";
import { getAvailableSlots } from "@/data/availability";
import { CLINIC_INFO } from "@/data/clinic";

interface BookingPayload {
  name?: string;
  phone?: string;
  email?: string;
  service?: string;
  date?: string;
  timeSlot?: string;
  notes?: string;
}

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 10;
}

function sanitize(str: unknown, maxLen: number): string {
  if (typeof str !== "string") return "";
  return str.replace(/[<>]/g, "").trim().slice(0, maxLen);
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many booking requests. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: BookingPayload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const name = sanitize(body.name, 80);
  const phone = sanitize(body.phone, 20);
  const email = sanitize(body.email, 100);
  const service = sanitize(body.service, 100);
  const date = sanitize(body.date, 20);
  const timeSlot = sanitize(body.timeSlot, 20);
  const notes = sanitize(body.notes, 400);

  if (name.length < 2 || phone.length < 7 || !email.includes("@")) {
    return NextResponse.json(
      { error: "Please provide a valid name, phone number, and email." },
      { status: 400 }
    );
  }

  const validSlots = getAvailableSlots(date);
  if (!validSlots.includes(timeSlot)) {
    return NextResponse.json(
      { error: "Selected date or time slot is not available." },
      { status: 400 }
    );
  }

  const bookingId = `SB-${Date.now().toString(36).toUpperCase().slice(-6)}`;

  // Optional zero-DB email notification via Web3Forms if configured
  const web3FormsKey = process.env.WEB3FORMS_ACCESS_KEY;
  if (web3FormsKey) {
    try {
      await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: web3FormsKey,
          subject: `New Physio Booking (${bookingId}): ${name} - ${service}`,
          from_name: CLINIC_INFO.clinicName,
          name,
          phone,
          email,
          service,
          date,
          timeSlot,
          notes,
        }),
      });
    } catch {
      // Non-blocking: still return bookingId & WhatsApp confirmation to user
    }
  }

  return NextResponse.json({
    ok: true,
    bookingId,
    message: "Session request recorded.",
  });
}
