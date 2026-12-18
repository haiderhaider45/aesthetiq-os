"use client";

import { useState } from "react";
import { Code2, Copy, ExternalLink, Globe, Sparkles } from "lucide-react";
import { ClinicProfile, ThemeKey } from "@/lib/types";

interface FunnelBuilderViewProps {
  clinic: ClinicProfile;
  onSaveClinic: (next: ClinicProfile) => void;
}

export default function FunnelBuilderView({
  clinic,
  onSaveClinic,
}: FunnelBuilderViewProps) {
  const [scrapeUrl, setScrapeUrl] = useState(clinic.websiteUrl || "");
  const [rawMenuText, setRawMenuText] = useState("");
  const [scraping, setScraping] = useState(false);
  const [scrapeNote, setScrapeNote] = useState<string | null>(null);
  const [draft, setDraft] = useState<ClinicProfile>(clinic);
  const [copiedType, setCopiedType] = useState<"bio" | "script" | null>(null);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://app.aesthetiq.io";

  const customBioUrl = `${origin}/c/${encodeURIComponent(
    draft.slug
  )}?clinic=${encodeURIComponent(draft.name)}&city=${encodeURIComponent(
    draft.city
  )}&theme=${encodeURIComponent(draft.theme)}`;

  const embedSnippet = `<script src="${origin}/widget.js" data-clinic="${draft.slug}" defer></script>`;

  async function handleScrape() {
    if (!scrapeUrl.trim() && !rawMenuText.trim()) return;
    setScraping(true);
    setScrapeNote(null);
    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: scrapeUrl, rawText: rawMenuText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Scrape failed");

      const updated: ClinicProfile = {
        ...draft,
        name: data.name || draft.name,
        slug:
          (data.name || draft.name)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "") || draft.slug,
        websiteUrl: data.sourceUrl !== "Manual Menu Import" ? data.sourceUrl : draft.websiteUrl,
        city:
          data.city && data.city !== "Detected from Menu"
            ? data.city
            : draft.city,
        hours: data.hours || draft.hours,
        scrapedSummary: data.scrapedSummary || draft.scrapedSummary,
        treatments:
          data.treatments && data.treatments.length > 0
            ? data.treatments
            : draft.treatments,
      };
      setDraft(updated);
      onSaveClinic(updated);
      setScrapeNote(
        `Imported "${updated.name}" (${
          data.usedGemini ? "Gemini AI menu extraction" : "smart menu parser"
        }) and trained the AI Front Desk!`
      );
    } catch (err) {
      setScrapeNote(
        err instanceof Error ? err.message : "Could not reach that URL."
      );
    } finally {
      setScraping(false);
    }
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    onSaveClinic(draft);
    setScrapeNote("Clinic branding, AI knowledge base, and funnel saved!");
  }

  function copyText(text: string, type: "bio" | "script") {
    navigator.clipboard?.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  }

  return (
    <div className="space-y-5">
      {/* 1-Click Website Scraper + Paste Fallback */}
      <div className="rounded-2xl border border-[#b68d65] bg-gradient-to-r from-white to-[#faf7f2] p-5 shadow-sm space-y-3">
        <div>
          <h2 className="font-serif text-lg font-semibold flex items-center gap-2">
            <Globe className="h-5 w-5 text-[#b68d65]" />
            1-Click Med Spa Website Scraper &amp; Menu Importer
          </h2>
          <p className="text-xs text-stone-600">
            Paste any Med Spa website URL—or if a site blocks bots, paste text from their Services page below to train their AI Front Desk in seconds.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={scrapeUrl}
            onChange={(e) => setScrapeUrl(e.target.value)}
            placeholder="https://any-med-spa-website.com"
            className="flex-1 min-w-[240px] rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#b68d65]"
          />
          <button
            type="button"
            onClick={handleScrape}
            disabled={scraping}
            className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4 text-[#e7c59d]" />
            {scraping ? "Importing..." : "Scrape & Train AI"}
          </button>
        </div>

        <textarea
          rows={2}
          value={rawMenuText}
          onChange={(e) => setRawMenuText(e.target.value)}
          placeholder="Optional backup: Paste services/pricing text copied from the clinic's website (works 100% even if their website blocks scrapers)..."
          className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs outline-none focus:border-[#b68d65]"
        />

        {scrapeNote && (
          <div className="rounded-xl bg-[#f4ebe1] px-3.5 py-2 text-xs font-medium text-stone-800">
            {scrapeNote}
          </div>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3"
        >
          <h3 className="font-serif text-base font-semibold">
            Clinic Profile &amp; Funnel Branding
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                Clinic Name
              </label>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                City / Location
              </label>
              <input
                type="text"
                value={draft.city}
                onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                Hours
              </label>
              <input
                type="text"
                value={draft.hours}
                onChange={(e) => setDraft({ ...draft, hours: e.target.value })}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                Theme Palette
              </label>
              <select
                value={draft.theme}
                onChange={(e) =>
                  setDraft({ ...draft, theme: e.target.value as ThemeKey })
                }
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium"
              >
                <option value="gold">Champagne Gold</option>
                <option value="rose">Rose Blush</option>
                <option value="sage">Clinical Sage</option>
                <option value="onyx">Classic Onyx</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-stone-600">
              AI Knowledge Summary
            </label>
            <textarea
              rows={3}
              value={draft.scrapedSummary}
              onChange={(e) =>
                setDraft({ ...draft, scrapedSummary: e.target.value })
              }
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-[#b68d65] px-4 py-2 text-xs font-semibold text-white hover:bg-[#99724d]"
          >
            Save Clinic &amp; Update Live Funnel
          </button>
        </form>

        <div className="space-y-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
            <h3 className="font-serif text-base font-semibold">
              1. Public Instagram Bio-Link &amp; Ad Funnel URL
            </h3>
            <p className="text-xs text-stone-500">
              Send this mobile-optimized funnel to Med Spas or connect it to their Instagram bio &amp; Meta Ads.
            </p>
            <input
              type="text"
              readOnly
              value={customBioUrl}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-700"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => copyText(customBioUrl, "bio")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-3.5 py-2 text-xs font-semibold hover:border-[#b68d65]"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedType === "bio" ? "Copied Link!" : "Copy Funnel Link"}
              </button>
              <a
                href={customBioUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-stone-800"
              >
                Open Live Funnel <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
            <h3 className="font-serif text-base font-semibold flex items-center gap-1.5">
              <Code2 className="h-4 w-4 text-[#b68d65]" />
              2. Website Embed Script (WordPress / Wix / Shopify)
            </h3>
            <p className="text-xs text-stone-500">
              Clinics paste this single line before <code>&lt;/body&gt;</code> to add the floating 24/7 AI Front Desk bubble to their site.
            </p>
            <pre className="overflow-x-auto rounded-xl bg-stone-900 p-3 text-[11px] text-amber-100">
              {embedSnippet}
            </pre>
            <button
              type="button"
              onClick={() => copyText(embedSnippet, "script")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-3.5 py-2 text-xs font-semibold hover:border-[#b68d65]"
            >
              <Copy className="h-3.5 w-3.5" />
              {copiedType === "script" ? "Copied Embed Tag!" : "Copy Embed Script"}
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h3 className="font-serif text-base font-semibold mb-3">
          Active Treatment Menu &amp; AI Upsell Pairings ({draft.treatments.length})
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {draft.treatments.map((tx) => (
            <div
              key={tx.id}
              className="rounded-xl border border-stone-200 bg-[#faf7f2] p-3.5 text-xs space-y-1"
            >
              <div className="font-bold text-stone-900">{tx.name}</div>
              <div className="font-semibold text-[#8c6642]">
                {tx.priceHint} · Avg ${tx.avgTicket}
              </div>
              <div className="text-[11px] text-stone-600">
                Upsell: <strong>{tx.upsellPairing}</strong>
              </div>
              <div className="text-[11px] text-stone-500">
                Auto-Rebook: Every {tx.rebookDays} days
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
