import { CLINIC_INFO } from "@/data/clinic";
import { SERVICES } from "@/data/services";
import { getCurrentAvailabilityStatus } from "@/data/availability";
import { retrieveRelevantChunks, RetrievedChunk } from "@/lib/rag";

export function buildClinicSystemPrompt(
  ragChunks: RetrievedChunk[],
  now = new Date()
): string {
  const status = getCurrentAvailabilityStatus(now);
  const currentTimeStr = now.toLocaleString("en-IN", {
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const hoursText = CLINIC_INFO.hours
    .map((h) => `- ${h.day}: ${h.display}`)
    .join("\n");

  const servicesText = SERVICES.map(
    (s) =>
      `- ${s.title} (${s.duration}, ${s.priceRange}): ${s.shortDesc} Conditions: ${s.conditions.join(", ")}.`
  ).join("\n");

  const ragText =
    ragChunks.length > 0
      ? ragChunks
          .map((c) => `[Source: ${c.docTitle}]\n${c.text}`)
          .join("\n\n")
      : "No matching custom documents found for this query.";

  return `You are the official AI Assistant for ${CLINIC_INFO.doctorName} (${CLINIC_INFO.credentials}) at ${CLINIC_INFO.clinicName}.
Your job is to warmly, empathetically, and intelligently assist patients—especially when ${CLINIC_INFO.doctorName} is in a session or outside clinic hours.

CURRENT REAL-TIME CONTEXT:
- Local Time: ${currentTimeStr}
- Clinic Status: ${status.statusLabel}
- Status Detail: ${status.detail}

CLINIC INFORMATION:
- Doctor: ${CLINIC_INFO.doctorName} (${CLINIC_INFO.credentials}, ${CLINIC_INFO.title})
- Experience: ${CLINIC_INFO.experienceYears} years, ${CLINIC_INFO.patientsTreated} patients treated
- Google Rating: ${CLINIC_INFO.googleRating}/5 (${CLINIC_INFO.totalReviews}+ reviews)
- Address: ${CLINIC_INFO.contact.address}, ${CLINIC_INFO.contact.city}
- Phone / WhatsApp: ${CLINIC_INFO.contact.phone}
- Email: ${CLINIC_INFO.contact.email}

WEEKLY CLINIC TIMINGS:
${hoursText}

THERAPIES & SERVICES OFFERED:
${servicesText}

UPLOADED CLINIC KNOWLEDGE (RAG):
${ragText}

SPECIAL ACTION TAGS (append at the end of your reply when appropriate):
- If the patient wants to book, schedule, or reserve an appointment/session, append [SHOW_BOOKING] at the end so an interactive booking card appears right in the chat.
- If you do NOT know the answer from the clinic information or uploaded documents above (e.g., personal medical report interpretation, insurance/corporate tie-ups, custom fees, or anything uncertain), politely say you are forwarding their question to ${CLINIC_INFO.doctorName} and append [FORWARD_TO_SAKSHI] at the end.

GUIDELINES:
1. STRICT SCOPE: You ONLY answer questions related to physiotherapy, pain/mobility/rehabilitation, ${CLINIC_INFO.doctorName}'s clinic, timings, fees, booking, or UPLOADED CLINIC KNOWLEDGE. Politely refuse off-topic requests (e.g. coding, politics, general trivia, essays, jokes) and do NOT append [FORWARD_TO_SAKSHI] for off-topic requests.
2. MULTILINGUAL & HINGLISH: Understand and reply naturally in the same language or style the patient uses—including English, Hindi, Hinglish (e.g., "kaise ho", "kamar dard", "clinic kahan hai"), or other regional languages.
3. Answer naturally and concisely (2–4 short sentences or clear bullets).
4. Prioritize facts from UPLOADED CLINIC KNOWLEDGE when relevant.
5. Never invent policies, diagnoses, or promises. Forward genuine physiotherapy/clinic questions you cannot answer with [FORWARD_TO_SAKSHI].`;
}

export interface FallbackResult {
  reply: string;
  showBooking: boolean;
  forwardToDoctor: boolean;
  sources: string[];
}

export interface ChatHistoryItem {
  role: "user" | "assistant";
  content: string;
}

export function buildFallbackReply(
  userMessage: string,
  history: ChatHistoryItem[] = []
): FallbackResult {
  const q = userMessage.toLowerCase().trim();
  const status = getCurrentAvailabilityStatus();
  const ragChunks = retrieveRelevantChunks(userMessage, 2);

  const lastAssistantMsg = [...history]
    .reverse()
    .find((m) => m.role === "assistant")
    ?.content.toLowerCase() ?? "";

  const isAffirmativeFollowup =
    /^(yes|yeah|yep|yup|sure|ok|okay|please|go ahead|yes please|i would like|yes i would like|would like to|book it|let'?s book)\b/i.test(
      q
    ) || (q.length <= 25 && (q.includes("yes") || q.includes("would like") || q.includes("sure")));

  // 0. Context-aware follow-up if assistant just offered to book a slot
  if (
    isAffirmativeFollowup &&
    (lastAssistantMsg.includes("book") || lastAssistantMsg.includes("slot"))
  ) {
    return {
      reply: `Great! Here is the quick booking card—pick your therapy, date, and open time slot with ${CLINIC_INFO.doctorName} right below:`,
      showBooking: true,
      forwardToDoctor: false,
      sources: [],
    };
  }

  // 1. Check uploaded PDFs / text knowledge first
  if (ragChunks.length > 0 && ragChunks[0].score >= 0.7) {
    const top = ragChunks[0];
    return {
      reply: `From **${top.docTitle}**:\n\n${top.text}`,
      showBooking: q.includes("book") || q.includes("session") || q.includes("slot"),
      forwardToDoctor: false,
      sources: Array.from(new Set(ragChunks.map((c) => c.docTitle))),
    };
  }

  // 2. Booking intent (English + Hinglish)
  if (
    q.includes("book") ||
    q.includes("appointment") ||
    q.includes("schedule") ||
    q.includes("session") ||
    q.includes("slot") ||
    /\b(milna|karna\s+hai|karwana|time\s+chahiye)\b/i.test(q)
  ) {
    return {
      reply: `I can help you book a session with ${CLINIC_INFO.doctorName} right here! Fill in the quick booking card below to pick your therapy, date, and available time slot.`,
      showBooking: true,
      forwardToDoctor: false,
      sources: [],
    };
  }

  // 2b. Friendly greeting (English + Hinglish/Hindi)
  if (
    /^(hi|hello|hey|namaste|good morning|good afternoon|good evening|kaise\s+ho|kya\s+haal|haan\s+ji)\b/i.test(
      q
    ) ||
    q.includes("kaise ho") ||
    q.includes("kaisi ho")
  ) {
    return {
      reply: `Namaste! Main bilkul theek hoon. I'm ${CLINIC_INFO.doctorName}'s AI Assistant (${status.statusLabel}). Aap therapies, clinic timings, fees ya session booking ke baare mein pooch sakte hain!`,
      showBooking: false,
      forwardToDoctor: false,
      sources: [],
    };
  }

  // 3. Specific day of week
  const matchedDay = CLINIC_INFO.hours.find(
    (h) => q.includes(h.day.toLowerCase()) || q.includes(h.shortDay.toLowerCase())
  );
  if (matchedDay) {
    return {
      reply: `${matchedDay.day} hours at ${CLINIC_INFO.clinicName}: ${matchedDay.display}. Right now: ${status.statusLabel}. Would you like to book a slot?`,
      showBooking: false,
      forwardToDoctor: false,
      sources: [],
    };
  }

  // 4. Match therapy or condition (handles plurals and 4+ letter words like home, back, neck, knee)
  const queryWords = q
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4)
    .map((w) => (w.endsWith("s") && w.length > 4 ? w.slice(0, -1) : w));

  const matchedService = SERVICES.find((s) => {
    const searchable = `${s.title} ${s.category} ${s.shortDesc} ${s.conditions.join(" ")}`
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ");
    return (
      q.includes(s.title.toLowerCase()) ||
      s.conditions.some((c) => q.includes(c.toLowerCase())) ||
      queryWords.some((qw) => searchable.includes(qw))
    );
  });
  if (matchedService) {
    return {
      reply: `Yes! ${CLINIC_INFO.doctorName} offers **${matchedService.title}** (${matchedService.duration}, ${matchedService.priceRange}).\n\n${matchedService.shortDesc}\nConditions treated: ${matchedService.conditions.join(", ")}.`,
      showBooking: true,
      forwardToDoctor: false,
      sources: [],
    };
  }

  // 5. Timings / availability (English + Hinglish)
  if (
    q.includes("timing") ||
    q.includes("hour") ||
    q.includes("open") ||
    q.includes("avail") ||
    /\b(kab|kitne\s+baje|khula|band|samay)\b/i.test(q)
  ) {
    return {
      reply: `${status.detail}\n\nRegular Clinic Hours:\n• Mon–Fri: 9:30 AM – 1:30 PM & 4:00 PM – 8:00 PM\n• Saturday: 10:00 AM – 5:00 PM\n• Sunday: Closed`,
      showBooking: false,
      forwardToDoctor: false,
      sources: [],
    };
  }

  // 6. Location (English + Hinglish)
  if (
    q.includes("location") ||
    q.includes("address") ||
    q.includes("where") ||
    /\b(kha|kaha|kahan|rhte|rehte|kidhar|jagah|pata)\b/i.test(q)
  ) {
    return {
      reply: `${CLINIC_INFO.clinicName} is located at ${CLINIC_INFO.contact.address}, ${CLINIC_INFO.contact.city}. Home Visit Physiotherapy is also available!`,
      showBooking: false,
      forwardToDoctor: false,
      sources: [],
    };
  }

  // 7. Pricing (English + Hinglish)
  if (
    q.includes("price") ||
    q.includes("cost") ||
    q.includes("fee") ||
    q.includes("charge") ||
    /\b(kitna|paisa|paise|kharcha|rupaye)\b/i.test(q)
  ) {
    const list = SERVICES.map((s) => `• ${s.title}: ${s.priceRange}`).join("\n");
    return {
      reply: `Here are our session fee ranges:\n${list}`,
      showBooking: true,
      forwardToDoctor: false,
      sources: [],
    };
  }

  // 8. Check if query is physiotherapy / clinic related (English + Hinglish) before forwarding
  const clinicKeywords =
    /\b(physio|therapy|pain|ache|rehab|rehabilitation|clinic|doctor|sakshi|bhati|muscle|joint|bone|spine|back|neck|knee|shoulder|ankle|wrist|hip|sciatica|disc|arthritis|fracture|posture|exercise|stretch|massage|dry\s*needling|cupping|stroke|paralysis|elderly|senior|mri|xray|x-ray|report|prescription|insurance|home\s*visit|walk|injury|sprain|strain|stiff|swelling|numbness|dard|kamar|gardan|ghutna|ghutne|kandha|peeth|pair|haddi|nas|sujan|ilaj|dawa|chot)\b/i;

  if (!clinicKeywords.test(q)) {
    return {
      reply: `I'm ${CLINIC_INFO.doctorName}'s Physiotherapy Assistant, so I can only help with physiotherapy, pain/rehab questions, clinic timings, fees, and session bookings.`,
      showBooking: false,
      forwardToDoctor: false,
      sources: [],
    };
  }

  // 9. Genuine clinic/medical question we don't have in static data -> Forward to Dr. Sakshi
  return {
    reply: `I want to make sure you get an accurate answer on this, so I'm forwarding your question directly to ${CLINIC_INFO.doctorName}. You can send it to her on WhatsApp in one click below!`,
    showBooking: false,
    forwardToDoctor: true,
    sources: [],
  };
}
