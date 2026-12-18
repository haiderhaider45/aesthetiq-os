import { GoogleGenAI } from "@google/genai";
import { ClinicProfile } from "./types";
import { isGeminiConfigured } from "./supabase";

export interface ConciergeReply {
  reply: string;
  suggestedAction?: "open_booking" | "none";
  suggestedTreatment?: string;
  quickReplies: string[];
  mode: "gemini" | "local";
}

export function buildMedSpaSystemPrompt(clinic: ClinicProfile): string {
  const menuText = clinic.treatments
    .map(
      (t) =>
        `- ${t.name} (${t.category}): ${t.priceHint} | Downtime: ${t.downtime} | Natural Upsell Pairing: ${t.upsellPairing} | Notes: ${t.description}`
    )
    .join("\n");

  return [
    `You are the luxury, warm, conversion-focused 24/7 AI Front Desk Concierge for "${clinic.name}" located in ${clinic.city} (Hours: ${clinic.hours}).`,
    `Consultation policy: ${clinic.consultFee}.`,
    `Providers: ${clinic.providers.join(", ")}.`,
    `Clinic Overview: ${clinic.scrapedSummary}`,
    `Treatment Menu & Upsell Pairings:\n${menuText}`,
    `Instructions:`,
    `1. Keep replies crisp (2–4 sentences), luxury-concierge warm, and mobile-friendly.`,
    `2. Answer using ONLY the clinic menu above. If an exact price isn't listed, share the consultation policy instead of guessing.`,
    `3. When appropriate, naturally mention one relevant pairing/upsell (e.g., Lip Flip with Lip Filler, or HydraFacial with Botox).`,
    `4. MEDICAL SAFETY GUARDRAIL: Never diagnose conditions or clear pregnant/nursing/medicated patients over chat. Tell them our licensed provider reviews medical history safely during consultation.`,
    `5. End every answer with a gentle invitation to reserve a consultation.`,
  ].join("\n\n");
}

function generateSmartFallback(
  message: string,
  clinic: ClinicProfile
): ConciergeReply {
  const q = message.toLowerCase();

  if (
    /(pregnant|pregnancy|breastfeed|nursing|allerg|medication|antibiotic|blood thinner|eligible|safe for me)/i.test(
      q
    )
  ) {
    return {
      reply: `Great question—patient safety always comes first at ${clinic.name}. Because every medical history is unique, I don't give clinical clearance over chat; ${clinic.providers[0] || "our licensed medical provider"} will review your health history privately during your consultation (${clinic.consultFee}). Would you like me to hold a consultation time?`,
      suggestedAction: "none",
      quickReplies: ["Book a Consultation", "Hours & Location"],
      mode: "local",
    };
  }

  if (/(book|schedule|reserve|appointment|slot|availability)/i.test(q)) {
    return {
      reply: `I'd be delighted to reserve your consultation at ${clinic.name}! Our consultation policy is ${clinic.consultFee}. Use the quick booking card below to pick your provider, preferred day, and optional area-of-concern note in 20 seconds.`,
      suggestedAction: "open_booking",
      quickReplies: ["Botox Pricing & Upsells", "Lip Filler Downtime"],
      mode: "local",
    };
  }

  const matchedTx = clinic.treatments.find((t) => {
    const words = t.name.toLowerCase().split(/[\s/&]+/);
    return words.some((w) => w.length > 3 && q.includes(w));
  });

  if (matchedTx) {
    return {
      reply: `${matchedTx.name} at ${clinic.name} starts around ${matchedTx.priceHint} (${matchedTx.downtime}). ${matchedTx.description} Many patients also pair this with ${matchedTx.upsellPairing} for even better results. Ready to reserve a spot with our team?`,
      suggestedAction: "none",
      suggestedTreatment: matchedTx.name,
      quickReplies: [
        "Book a Consultation",
        "Does it hurt?",
        "See All Pricing",
      ],
      mode: "local",
    };
  }

  if (/(hurt|pain|numbing|downtime)/i.test(q)) {
    return {
      reply: `Most patients rate discomfort around 2–3/10—we use medical-grade topical numbing before injectables, and treatments like HydraFacial or Botox have virtually zero downtime. Want to book a quick 15-minute comfort & treatment consultation?`,
      suggestedAction: "none",
      quickReplies: ["Book a Consultation", "See All Pricing"],
      mode: "local",
    };
  }

  if (/(price|cost|how much|deal|special|consult|package)/i.test(q)) {
    const summary = clinic.treatments
      .slice(0, 4)
      .map((t) => `${t.name} (${t.priceHint})`)
      .join(" · ");
    return {
      reply: `Here are starting ranges at ${clinic.name}: ${summary}. Consultations are ${clinic.consultFee}. Which treatment goal are you most interested in?`,
      suggestedAction: "none",
      quickReplies: [
        "Book a Consultation",
        ...clinic.treatments.slice(0, 3).map((t) => t.name),
      ],
      mode: "local",
    };
  }

  if (/(hour|open|where|location|address|provider|doctor)/i.test(q)) {
    return {
      reply: `${clinic.name} is located in ${clinic.city} and open ${clinic.hours}. Consultations are available with ${clinic.providers.join(", ")}. Want to lock in a time?`,
      suggestedAction: "none",
      quickReplies: ["Book a Consultation", "See All Pricing"],
      mode: "local",
    };
  }

  return {
    reply: `Welcome to ${clinic.name} ✨ I can help with treatment pricing, downtime, provider availability in ${clinic.city}, or reserving your consultation (${clinic.consultFee}). What treatment are you considering?`,
    suggestedAction: "none",
    quickReplies: [
      "Book a Consultation",
      "Botox / Dysport",
      "Lip & Facial Balancing Filler",
      "See All Pricing",
    ],
    mode: "local",
  };
}

export async function runAiConcierge(
  message: string,
  clinic: ClinicProfile
): Promise<ConciergeReply> {
  const fallback = generateSmartFallback(message, clinic);
  if (!isGeminiConfigured()) {
    return fallback;
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: message,
      config: {
        systemInstruction: buildMedSpaSystemPrompt(clinic),
        temperature: 0.5,
      },
    });

    const text = response.text?.trim();
    if (!text) return fallback;

    return {
      reply: text,
      suggestedAction: fallback.suggestedAction,
      suggestedTreatment: fallback.suggestedTreatment,
      quickReplies: fallback.quickReplies,
      mode: "gemini",
    };
  } catch {
    return fallback;
  }
}
