import { NextRequest, NextResponse } from "next/server";
import { buildClinicSystemPrompt, buildFallbackReply } from "@/lib/aiPrompt";
import { retrieveRelevantChunks } from "@/lib/rag";
import { isAbusiveOrUnsafe } from "@/lib/moderation";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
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
  return entry.count > 20;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many messages. Please wait a moment." },
      { status: 429 }
    );
  }

  let body: { message?: string; history?: ChatMessage[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const message =
    typeof body.message === "string"
      ? body.message.replace(/[<>]/g, "").trim().slice(0, 600)
      : "";

  if (!message) {
    return NextResponse.json({ error: "Message is required." }, { status: 400 });
  }

  if (isAbusiveOrUnsafe(message)) {
    return NextResponse.json(
      {
        reply:
          "This assistant is strictly for respectful physiotherapy and clinic inquiries. Chat input has been disabled due to inappropriate language.",
        blocked: true,
        showBooking: false,
        forwardToDoctor: false,
      },
      { status: 403 }
    );
  }

  const ragChunks = retrieveRelevantChunks(message, 3);
  const sources = Array.from(new Set(ragChunks.map((c) => c.docTitle)));

  const rawHistory: ChatMessage[] = Array.isArray(body.history)
    ? body.history
        .slice(-6)
        .filter((m) => m && typeof m.content === "string")
    : [];

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const fallback = buildFallbackReply(message, rawHistory);
    return NextResponse.json({
      ...fallback,
      mode: "fallback",
    });
  }

  const history = rawHistory.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content.slice(0, 600) }],
  }));

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: buildClinicSystemPrompt(ragChunks) }],
          },
          contents: [
            ...history,
            { role: "user", parts: [{ text: message }] },
          ],
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 400,
          },
        }),
      }
    );

    if (!response.ok) {
      const fallback = buildFallbackReply(message, rawHistory);
      return NextResponse.json({ ...fallback, mode: "fallback" });
    }

    const data = await response.json();
    const rawReply: string =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";

    if (!rawReply) {
      const fallback = buildFallbackReply(message, rawHistory);
      return NextResponse.json({ ...fallback, mode: "fallback" });
    }

    const showBooking = rawReply.includes("[SHOW_BOOKING]");
    const forwardToDoctor = rawReply.includes("[FORWARD_TO_SAKSHI]");
    const cleanReply = rawReply
      .replace(/\[SHOW_BOOKING\]/g, "")
      .replace(/\[FORWARD_TO_SAKSHI\]/g, "")
      .trim();

    return NextResponse.json({
      reply: cleanReply,
      showBooking,
      forwardToDoctor,
      sources,
      mode: "gemini",
    });
  } catch {
    const fallback = buildFallbackReply(message, rawHistory);
    return NextResponse.json({ ...fallback, mode: "fallback" });
  }
}
