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
    `Med Spa Knowledge & Guardrails:`,
    `1. Keep replies crisp (2–4 sentences), luxury-concierge warm, and mobile-friendly.`,
    `2. Answer using ONLY the clinic menu above. When asked about units/syringes, give general educational ranges (e.g., 20–40 units for forehead/glabella Botox; 0.5–1 syringe for natural lip enhancement) and note exact dosing is tailored in-person.`,
    `3. Share standard general prep/aftercare tips if asked (e.g., avoid alcohol/NSAIDs 24h before filler; avoid lying flat or heavy workouts for 4–24h after Botox per provider guidance), while noting our provider gives personalized instructions.`,
    `4. Mention relevant package pairings or VIP monthly membership savings when helpful.`,
    `5. MEDICAL SAFETY GUARDRAIL: Never diagnose conditions or clear pregnant/nursing/medicated patients over chat. Route medical eligibility to our licensed provider during consultation.`,
    `6. End with a gentle invitation to reserve a consultation.`,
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
      reply: `Patient safety always comes first at ${clinic.name}. Because every medical history is unique, I don't give clinical clearance over chat—${clinic.providers[0] || "our licensed medical provider"} will review your health history privately during your consultation (${clinic.consultFee}). Would you like me to hold a consultation time?`,
      suggestedAction: "none",
      quickReplies: ["Book a Consultation", "Hours & Location"],
      mode: "local",
    };
  }

  if (/(workout|exercise|gym|alcohol|wine|coffee|ibuprofen|aspirin|aftercare|pre-care|post-care|care rules|pre & post|prep|sleep|lie down|sun)/i.test(q)) {
    return {
      reply: `For the smoothest recovery: most injectors recommend avoiding alcohol, aspirin, or NSAIDs 24 hours before filler to minimize bruising, staying upright for 4 hours after Botox, and skipping intense workouts for 24 hours. Your provider at ${clinic.name} will give you a tailored care card at your visit—shall we reserve a slot?`,
      suggestedAction: "none",
      quickReplies: ["Book a Consultation", "Treatment Estimator"],
      mode: "local",
    };
  }

  if (/(membership|vip|monthly|club|discount|package|deal|special)/i.test(q)) {
    return {
      reply: `Patients at ${clinic.name} save most with our VIP Glow & Tox plans (monthly skincare + priority Botox unit pricing) and 6-session Laser bundles. Consultations are ${clinic.consultFee}—want to lock in a consult and review package options?`,
      suggestedAction: "none",
      quickReplies: ["Book a Consultation", "Botox / Dysport", "Laser Hair Removal (6-Pack)"],
      mode: "local",
    };
  }

  if (/(how many units|syringe|syringes|how much do i need|estimate|estimator)/i.test(q)) {
    return {
      reply: `Most first-time patients need ~20–40 units of Botox/Dysport for forehead & frown lines, or 0.5–1 syringe for subtle lip balancing—exact dosing is customized to your facial anatomy. Try our quick Treatment Estimator above or tap "Book a Consultation" for an exact quote!`,
      suggestedAction: "none",
      quickReplies: ["Book a Consultation", "Does it hurt?"],
      mode: "local",
    };
  }

  if (/(book|schedule|reserve|appointment|slot|availability)/i.test(q)) {
    return {
      reply: `I'd be delighted to reserve your consultation at ${clinic.name}! Our consultation policy is ${clinic.consultFee}. Use the quick booking form below to pick your provider, preferred day, and area of concern in 20 seconds.`,
      suggestedAction: "open_booking",
      quickReplies: ["Botox / Dysport", "Lip & Facial Balancing Filler"],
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
        "How many units or syringes?",
        "Pre & Post-Care Rules",
      ],
      mode: "local",
    };
  }

  if (/(hurt|pain|numbing|downtime)/i.test(q)) {
    return {
      reply: `Most patients rate discomfort around 2–3/10—we apply medical-grade topical numbing before injectables, and treatments like HydraFacial or Botox have virtually zero downtime. Want to book a quick 15-minute comfort & treatment consultation?`,
      suggestedAction: "none",
      quickReplies: ["Book a Consultation", "See All Pricing"],
      mode: "local",
    };
  }

  if (/(price|cost|how much|consult)/i.test(q)) {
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
      quickReplies: ["Book a Consultation", "VIP Memberships"],
      mode: "local",
    };
  }

  return {
    reply: `Welcome to ${clinic.name} ✨ I can help with treatment pricing, unit/syringe estimates, pre-care guidelines, VIP memberships, or reserving your consultation (${clinic.consultFee}). What treatment are you considering?`,
    suggestedAction: "none",
    quickReplies: [
      "Book a Consultation",
      "Botox / Dysport",
      "How many units or syringes?",
      "Pre & Post-Care Rules",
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
