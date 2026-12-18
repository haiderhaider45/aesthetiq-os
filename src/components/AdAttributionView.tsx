"use client";

import { useState } from "react";
import { Copy, Plus, TrendingUp } from "lucide-react";
import { CampaignItem, ClinicProfile, LeadItem } from "@/lib/types";

interface AdAttributionViewProps {
  clinic: ClinicProfile;
  campaigns: CampaignItem[];
  leads: LeadItem[];
  onAddCampaign: (c: CampaignItem) => void;
}

export default function AdAttributionView({
  clinic,
  campaigns,
  leads,
  onAddCampaign,
}: AdAttributionViewProps) {
  const [name, setName] = useState("");
  const [channel, setChannel] = useState<CampaignItem["channel"]>("Instagram Ads");
  const [adSpend, setAdSpend] = useState("450");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const enriched = campaigns.map((c) => {
    const matched = leads.filter((l) => l.utmCampaign === c.utmCampaign);
    const booked = matched.filter((l) =>
      ["Consult Booked", "Showed / Consulted", "Package Sold"].includes(l.stage)
    ).length;
    const revenue = matched.reduce(
      (s, l) => s + (l.actualValue > 0 ? l.actualValue : l.estValue),
      0
    );
    const costPerBooked =
      c.adSpend > 0 && booked > 0 ? Math.round(c.adSpend / booked) : 0;
    const roas = c.adSpend > 0 ? (revenue / c.adSpend).toFixed(1) : "Organic ∞";
    return { ...c, leadCount: matched.length, booked, revenue, costPerBooked, roas };
  });

  const totalSpend = enriched.reduce((s, c) => s + c.adSpend, 0);
  const totalAttributedRev = enriched.reduce((s, c) => s + c.revenue, 0);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const utm = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    onAddCampaign({
      id: `cmp-${Date.now()}`,
      name: name.trim(),
      channel,
      utmCampaign: utm || `cmp-${Date.now()}`,
      adSpend: Number(adSpend) || 0,
      clicks: 0,
      status: "Active",
    });
    setName("");
  }

  function copyUtmLink(utmCampaign: string) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://app.aesthetiq.io";
    const url = `${origin}/c/${clinic.slug}?utm_campaign=${encodeURIComponent(
      utmCampaign
    )}`;
    navigator.clipboard?.writeText(url);
    setCopiedSlug(utmCampaign);
    setTimeout(() => setCopiedSlug(null), 2000);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold text-stone-500">Tracked Ad Spend</div>
          <div className="mt-1 text-2xl font-bold">${totalSpend.toLocaleString()}</div>
          <div className="mt-1 text-[11px] text-stone-500">Meta, Instagram &amp; Google Local</div>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold text-stone-500">Attributed Patient Pipeline</div>
          <div className="mt-1 text-2xl font-bold">${totalAttributedRev.toLocaleString()}</div>
          <div className="mt-1 text-[11px] text-emerald-700 font-semibold">
            Every booking tied back to exact Reel / Ad
          </div>
        </div>
        <div className="rounded-2xl border border-[#b68d65] bg-[#faf7f2] p-5 shadow-sm">
          <div className="text-xs font-semibold text-[#8c6642]">Blended Campaign ROAS</div>
          <div className="mt-1 flex items-center gap-2 text-2xl font-bold">
            {totalSpend > 0 ? `${(totalAttributedRev / totalSpend).toFixed(1)}x` : "∞"}
            <TrendingUp className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="mt-1 text-[11px] text-stone-600">
            Proves clinic ROI so owners never churn
          </div>
        </div>
      </div>

      {/* Attribution Table */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="font-serif text-lg font-semibold mb-3">
          Campaign &amp; Bio-Link ROI Breakdown
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] uppercase text-stone-500">
                <th className="py-2.5 pr-3">Campaign</th>
                <th className="py-2.5 pr-3">Channel</th>
                <th className="py-2.5 pr-3">Spend</th>
                <th className="py-2.5 pr-3">Leads</th>
                <th className="py-2.5 pr-3">Booked</th>
                <th className="py-2.5 pr-3">Cost / Consult</th>
                <th className="py-2.5 pr-3">Pipeline / Rev</th>
                <th className="py-2.5 pr-3">ROAS</th>
                <th className="py-2.5">Trackable Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {enriched.map((c) => (
                <tr key={c.id} className="hover:bg-stone-50">
                  <td className="py-3 pr-3 font-semibold text-stone-900">{c.name}</td>
                  <td className="py-3 pr-3">
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold">
                      {c.channel}
                    </span>
                  </td>
                  <td className="py-3 pr-3">${c.adSpend.toLocaleString()}</td>
                  <td className="py-3 pr-3 font-semibold">{c.leadCount}</td>
                  <td className="py-3 pr-3 font-semibold text-emerald-700">{c.booked}</td>
                  <td className="py-3 pr-3">
                    {c.costPerBooked > 0 ? `$${c.costPerBooked}` : "Free"}
                  </td>
                  <td className="py-3 pr-3 font-bold">${c.revenue.toLocaleString()}</td>
                  <td className="py-3 pr-3 font-bold text-[#8c6642]">
                    {typeof c.roas === "string" ? c.roas : `${c.roas}x`}
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => copyUtmLink(c.utmCampaign)}
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1 text-[11px] font-semibold hover:border-[#b68d65]"
                    >
                      <Copy className="h-3 w-3" />
                      {copiedSlug === c.utmCampaign ? "Copied!" : "Copy UTM"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add UTM Campaign */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
      >
        <h3 className="font-serif text-base font-semibold mb-3">
          Generate New Trackable Ad / Reel Funnel Link
        </h3>
        <div className="grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Campaign name (e.g. Spring Botox Promo)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="sm:col-span-2 rounded-xl border border-stone-300 px-3.5 py-2 text-xs"
          />
          <select
            value={channel}
            onChange={(e) =>
              setChannel(e.target.value as CampaignItem["channel"])
            }
            className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium"
          >
            <option value="Instagram Ads">Instagram Ads</option>
            <option value="IG Bio Link">IG Bio Link</option>
            <option value="TikTok Organic">TikTok Organic</option>
            <option value="Google Local">Google Local</option>
          </select>
          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              placeholder="Ad Spend $"
              value={adSpend}
              onChange={(e) => setAdSpend(e.target.value)}
              className="w-24 rounded-xl border border-stone-300 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-stone-900 px-3 py-2 text-xs font-semibold text-white hover:bg-stone-800"
            >
              <Plus className="h-3.5 w-3.5" /> Create
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
