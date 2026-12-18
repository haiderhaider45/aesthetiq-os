import { GoogleGenAI } from "@google/genai";
import { isGeminiConfigured } from "./supabase";
import { TreatmentItem } from "./types";

export interface ScrapedClinicResult {
  name: string;
  city: string;
  hours: string;
  scrapedSummary: string;
  treatments: TreatmentItem[];
  sourceUrl: string;
  usedGemini: boolean;
}

function isSafePublicHttpUrl(rawUrl: string): URL {
  const normalized = /^https?:\/\//i.test(rawUrl.trim())
    ? rawUrl.trim()
    : `https://${rawUrl.trim()}`;
  const parsed = new URL(normalized);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only HTTP/HTTPS URLs are allowed.");
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host.startsWith("10.") ||
    host.startsWith("192.168.") ||
    host.startsWith("169.254.") ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host)
  ) {
    throw new Error("Private/local network URLs cannot be scraped.");
  }
  return parsed;
}

function stripHtmlToText(html: string): { title: string; metaDesc: string; text: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = (titleMatch?.[1] || "").replace(/\s+/g, " ").trim();

  const metaMatch = html.match(
    /<meta[^>]+name=["']description["'][^>]+content=["']([\s\S]*?)["']/i
  );
  const metaDesc = (metaMatch?.[1] || "").replace(/\s+/g, " ").trim();

  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 12000);

  return { title, metaDesc, text };
}

function heuristicExtractTreatments(text: string): TreatmentItem[] {
  const lower = text.toLowerCase();
  const candidates: TreatmentItem[] = [];

  if (/botox|dysport|xeomin|daxxify|neurotoxin/.test(lower)) {
    candidates.push({
      id: "tx-scraped-botox",
      name: "Botox / Neurotoxins",
      category: "Injectables",
      priceHint: "$12–$15 / unit",
      avgTicket: 480,
      downtime: "Zero downtime",
      rebookDays: 90,
      upsellPairing: "HydraFacial Glow (+$195)",
      description: "Detected neurotoxin wrinkle relaxers on clinic website.",
    });
  }
  if (/filler|lip|juvederm|restylane|sculptra/.test(lower)) {
    candidates.push({
      id: "tx-scraped-filler",
      name: "Dermal & Lip Fillers",
      category: "Injectables",
      priceHint: "From $650 / syringe",
      avgTicket: 800,
      downtime: "2–4 days mild swelling",
      rebookDays: 270,
      upsellPairing: "Lip Flip Add-On (+$85)",
      description: "Detected dermal filler & facial balancing services on website.",
    });
  }
  if (/laser|ipl|bbl|moxi|hair removal/.test(lower)) {
    candidates.push({
      id: "tx-scraped-laser",
      name: "Laser & Light Therapies",
      category: "Laser",
      priceHint: "Packages from $450",
      avgTicket: 1100,
      downtime: "Minimal (24–48h)",
      rebookDays: 42,
      upsellPairing: "Post-Laser Recovery Serum (+$95)",
      description: "Detected laser hair removal or skin resurfacing on website.",
    });
  }
  if (/hydra|facial|microneedling|peel|morpheus/.test(lower)) {
    candidates.push({
      id: "tx-scraped-skin",
      name: "Facials & Microneedling",
      category: "Skin Health",
      priceHint: "From $195 / session",
      avgTicket: 320,
      downtime: "Zero to 24h glow",
      rebookDays: 30,
      upsellPairing: "LED Light Therapy (+$65)",
      description: "Detected facials, microneedling, or skin rejuvenation on website.",
    });
  }

  return candidates;
}

export async function scrapeMedSpaWebsite(
  rawUrl: string
): Promise<ScrapedClinicResult> {
  const parsedUrl = isSafePublicHttpUrl(rawUrl);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  let html = "";

  try {
    const res = await fetch(parsedUrl.toString(), {
      signal: controller.signal,
      headers: {
        "User-Agent": "AesthetIQ-ClinicOnboarding/1.0",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    if (!res.ok) {
      throw new Error(`Website returned HTTP ${res.status}`);
    }
    html = await res.text();
  } finally {
    clearTimeout(timeout);
  }

  const { title, metaDesc, text } = stripHtmlToText(html);
  const fallbackName =
    title.split(/[|\-–—]/)[0].trim() || parsedUrl.hostname.replace(/^www\./, "");
  const heuristicTx = heuristicExtractTreatments(`${title} ${metaDesc} ${text}`);

  if (isGeminiConfigured()) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const prompt = `Extract Med Spa details from this website text and return ONLY valid JSON with keys:
"name" (string), "city" (string, guess or "Local Metro" if missing), "hours" (string), "scrapedSummary" (2 sentence luxury clinic summary), and "treatments" (array of up to 5 objects with: "name", "category", "priceHint", "avgTicket" number, "downtime", "rebookDays" number, "upsellPairing", "description").

URL: ${parsedUrl.toString()}
Title: ${title}
Meta: ${metaDesc}
Text: ${text.slice(0, 7500)}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      });

      const rawJson = response.text?.trim();
      if (rawJson) {
        const parsed = JSON.parse(rawJson);
        if (parsed?.name && Array.isArray(parsed?.treatments)) {
          return {
            name: String(parsed.name),
            city: String(parsed.city || "Local Metro"),
            hours: String(parsed.hours || "Mon–Sat 9am–6pm"),
            scrapedSummary: String(parsed.scrapedSummary || metaDesc || title),
            treatments: parsed.treatments.map((t: Partial<TreatmentItem>, idx: number) => ({
              id: `tx-ai-${idx + 1}`,
              name: String(t.name || "Aesthetic Consultation"),
              category: String(t.category || "Aesthetics"),
              priceHint: String(t.priceHint || "Custom quote"),
              avgTicket: Number(t.avgTicket) || 500,
              downtime: String(t.downtime || "Minimal"),
              rebookDays: Number(t.rebookDays) || 90,
              upsellPairing: String(t.upsellPairing || "Medical-Grade Skincare (+$95)"),
              description: String(t.description || "Extracted directly from clinic website."),
            })),
            sourceUrl: parsedUrl.toString(),
            usedGemini: true,
          };
        }
      }
    } catch {
      // Fall through cleanly to deterministic extraction
    }
  }

  return {
    name: fallbackName,
    city: "Detected from Website",
    hours: "Mon–Sat 9am–6pm",
    scrapedSummary:
      metaDesc ||
      `Imported menu and clinic overview from ${parsedUrl.hostname}. Ready for 24/7 AI consultation booking.`,
    treatments: heuristicTx.length > 0 ? heuristicTx : [],
    sourceUrl: parsedUrl.toString(),
    usedGemini: false,
  };
}
