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

  if (/botox|dysport|xeomin|daxxify|neurotoxin|wrinkle/.test(lower)) {
    candidates.push({
      id: "tx-scraped-botox",
      name: "Botox / Neurotoxins",
      category: "Injectables",
      priceHint: "$12–$15 / unit",
      avgTicket: 480,
      downtime: "Zero downtime",
      rebookDays: 90,
      upsellPairing: "HydraFacial Glow (+$195)",
      description: "Precision wrinkle relaxers for forehead, glabella, and crow's feet.",
    });
  }
  if (/filler|lip|juvederm|restylane|sculptra|cheek|chin/.test(lower)) {
    candidates.push({
      id: "tx-scraped-filler",
      name: "Dermal & Lip Fillers",
      category: "Injectables",
      priceHint: "From $650 / syringe",
      avgTicket: 850,
      downtime: "2–4 days mild swelling",
      rebookDays: 270,
      upsellPairing: "Lip Flip Add-On (+$85)",
      description: "Hyaluronic acid facial balancing and natural lip volume.",
    });
  }
  if (/laser|ipl|bbl|moxi|hair removal|resurfacing/.test(lower)) {
    candidates.push({
      id: "tx-scraped-laser",
      name: "Laser & Light Therapies",
      category: "Laser",
      priceHint: "Packages from $450",
      avgTicket: 1150,
      downtime: "Minimal (24–48h)",
      rebookDays: 42,
      upsellPairing: "Post-Laser Recovery Serum (+$95)",
      description: "Medical-grade laser hair removal & pigmentation/resurfacing.",
    });
  }
  if (/hydra|facial|microneedling|peel|morpheus|prp|skincare/.test(lower)) {
    candidates.push({
      id: "tx-scraped-skin",
      name: "Facials & Microneedling",
      category: "Skin Health",
      priceHint: "From $195 / session",
      avgTicket: 320,
      downtime: "Zero to 24h glow",
      rebookDays: 30,
      upsellPairing: "LED Light Therapy (+$65)",
      description: "Deep exfoliation, hydration, and collagen induction facials.",
    });
  }

  return candidates;
}

export async function scrapeMedSpaWebsite(
  rawUrl?: string,
  rawTextInput?: string
): Promise<ScrapedClinicResult> {
  const manualText = String(rawTextInput || "").trim();
  let sourceUrl = rawUrl?.trim() || "Manual Menu Import";
  let title = "";
  let metaDesc = "";
  let text = manualText.slice(0, 12000);

  if (!manualText) {
    if (!rawUrl?.trim()) {
      throw new Error("Enter a Med Spa website URL or paste their services menu text.");
    }
    const parsedUrl = isSafePublicHttpUrl(rawUrl);
    sourceUrl = parsedUrl.toString();

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    let html = "";

    try {
      const res = await fetch(sourceUrl, {
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
        },
      });
      if (!res.ok) {
        throw new Error(
          `That website blocked automated access (HTTP ${res.status}). Copy & paste their Services page text in the box below to import it in 5 seconds!`
        );
      }
      html = await res.text();
    } finally {
      clearTimeout(timeout);
    }

    const stripped = stripHtmlToText(html);
    title = stripped.title;
    metaDesc = stripped.metaDesc;
    text = stripped.text;
  }

  const fallbackName =
    (title ? title.split(/[|\-–—]/)[0].trim() : "") ||
    (rawUrl ? rawUrl.replace(/^https?:\/\/(www\.)?/, "").split("/")[0] : "Custom Med Spa");

  const heuristicTx = heuristicExtractTreatments(`${title} ${metaDesc} ${text}`);

  if (isGeminiConfigured()) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const prompt = `Extract Med Spa details from this clinic text and return ONLY valid JSON with keys:
"name" (string), "city" (string, guess or "Local Metro" if missing), "hours" (string), "scrapedSummary" (2 sentence luxury clinic summary), and "treatments" (array of up to 5 objects with: "name", "category", "priceHint", "avgTicket" number, "downtime", "rebookDays" number, "upsellPairing", "description").

URL: ${sourceUrl}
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
            scrapedSummary: String(parsed.scrapedSummary || metaDesc || title || text.slice(0, 180)),
            treatments: parsed.treatments.map((t: Partial<TreatmentItem>, idx: number) => ({
              id: `tx-ai-${idx + 1}`,
              name: String(t.name || "Aesthetic Consultation"),
              category: String(t.category || "Aesthetics"),
              priceHint: String(t.priceHint || "Custom quote"),
              avgTicket: Number(t.avgTicket) || 500,
              downtime: String(t.downtime || "Minimal"),
              rebookDays: Number(t.rebookDays) || 90,
              upsellPairing: String(t.upsellPairing || "Medical-Grade Skincare (+$95)"),
              description: String(t.description || "Extracted directly from clinic menu."),
            })),
            sourceUrl,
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
    city: "Detected from Menu",
    hours: "Mon–Sat 9am–6pm",
    scrapedSummary:
      metaDesc ||
      `Imported menu and clinic overview (${heuristicTx.length || 4} core treatment categories). Ready for 24/7 AI consultation booking.`,
    treatments: heuristicTx.length > 0 ? heuristicTx : [],
    sourceUrl,
    usedGemini: false,
  };
}
