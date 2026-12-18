"use client";

import { useState } from "react";
import {
  Calculator,
  Check,
  Copy,
  ExternalLink,
  Flame,
  PhoneCall,
  Plus,
  Send,
} from "lucide-react";
import { ClinicProfile, ThemeKey } from "@/lib/types";

interface OutreachSuperpowerViewProps {
  clinic: ClinicProfile;
  onLoadProspectIntoClinic: (prospect: {
    name: string;
    city: string;
    websiteUrl: string;
    theme: ThemeKey;
  }) => void;
}

interface ProspectRow {
  id: string;
  name: string;
  city: string;
  website: string;
  igHandle: string;
  theme: ThemeKey;
  status: "To Contact" | "DM / Called" | "Replied" | "Pilot Live" | "Paid";
}

const INITIAL_PROSPECTS: ProspectRow[] = [
  { id: "p1", name: "Sisu Clinic", city: "Brickell, Miami FL", website: "https://sisuclinic.com", igHandle: "@sisuclinic", theme: "gold", status: "To Contact" },
  { id: "p2", name: "Plump Cosmetics & Injectables", city: "Brickell, Miami FL", website: "https://getplump.com", igHandle: "@getplump", theme: "rose", status: "To Contact" },
  { id: "p3", name: "Solea Brickell Spa", city: "Brickell, Miami FL", website: "https://soleabrickellspa.com", igHandle: "@soleabrickellspa", theme: "gold", status: "To Contact" },
  { id: "p4", name: "Brickell Cosmetic Center", city: "Brickell, Miami FL", website: "https://brickellcosmetic.com", igHandle: "@brickellcosmeticcenter", theme: "sage", status: "To Contact" },
  { id: "p5", name: "Dermacare Brickell", city: "Brickell, Miami FL", website: "https://dermacarebrickell.com", igHandle: "@dermacarebrickell", theme: "onyx", status: "To Contact" },
  { id: "p6", name: "Rejuvia Wellness & Medical Spa", city: "Uptown Dallas, TX", website: "https://rejuviawellness.com", igHandle: "Website Contact", theme: "sage", status: "To Contact" },
  { id: "p7", name: "Blush 'N Beauty", city: "Dallas, TX", website: "https://blushnbeautyspa.com", igHandle: "Website Contact", theme: "rose", status: "To Contact" },
  { id: "p8", name: "CULT Aesthetics Dallas", city: "Dallas, TX", website: "https://cultaesthetics.com", igHandle: "Website Contact", theme: "onyx", status: "To Contact" },
  { id: "p9", name: "Zona Med Spa", city: "Scottsdale, AZ", website: "https://zonamedspa.com", igHandle: "Website Contact", theme: "gold", status: "To Contact" },
  { id: "p10", name: "Moderne Medical Aesthetics", city: "Scottsdale, AZ", website: "https://www.modernemedical.com", igHandle: "Website Contact", theme: "sage", status: "To Contact" },
  { id: "p11", name: "Skin Savvy Aesthetics", city: "Scottsdale, AZ", website: "https://skinsavvyscottsdale.com", igHandle: "Website Contact", theme: "rose", status: "To Contact" },
  { id: "p12", name: "MDSkin Lounge", city: "Scottsdale, AZ", website: "https://www.mdskinlounge.com", igHandle: "Website Contact", theme: "gold", status: "To Contact" },
];

export default function OutreachSuperpowerView({
  clinic,
  onLoadProspectIntoClinic,
}: OutreachSuperpowerViewProps) {
  const [prospects, setProspects] = useState<ProspectRow[]>(INITIAL_PROSPECTS);
  const [selectedId, setSelectedId] = useState<string>("p1");
  const [scriptTab, setScriptTab] = useState<"ig" | "phone" | "email" | "followup">("ig");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Lost Revenue Calculator
  const [avgTicket, setAvgTicket] = useState(550);
  const [missedPerWeek, setMissedPerWeek] = useState(6);
  const [closeRate, setCloseRate] = useState(35);

  // Add Prospect inline
  const [newClinic, setNewClinic] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newIg, setNewIg] = useState("");

  const active = prospects.find((p) => p.id === selectedId) || prospects[0];

  const monthlyLost = Math.round(
    missedPerWeek * 4.3 * (closeRate / 100) * avgTicket
  );

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://your-app.vercel.app";

  const slug = active.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const customDemoUrl = `${origin}/c/${encodeURIComponent(
    slug
  )}?clinic=${encodeURIComponent(active.name)}&city=${encodeURIComponent(
    active.city
  )}&theme=${active.theme}&utm_campaign=cold-outreach`;

  const scripts: Record<"ig" | "phone" | "email" | "followup", string> = {
    ig: `Hey ${active.name} team! Love your results in ${active.city}. Quick heads-up—I checked your bio link after hours and noticed visitors don't have an instant way to ask Botox/filler pricing questions and lock in a consult. Even 5–6 missed after-hours inquiries/week is roughly $${monthlyLost.toLocaleString()}/mo in lost treatments. I built a custom 24/7 AI Concierge preview specifically for ${active.name}—mind if I send the live link so you can test it on your phone?`,
    phone: `"Hi, is the clinic manager or owner available for 30 seconds? ... Hey [Name], I'm calling locally because I built a quick 24/7 AI Front Desk preview specifically for ${active.name} in ${active.city}. Right now when someone clicks your Instagram or website at 9 PM with a Botox or filler question, nobody is there to book them—that usually costs clinics around $${monthlyLost.toLocaleString()}/month. I'm offering 5 clinics a free 14-day pilot on your Instagram bio link—if it doesn't book you extra consultations, you pay $0. What's the best email or cell to text your custom preview link right now?"`,
    email: `Subject: Built a 24/7 AI Front Desk preview for ${active.name}\n\nHi ${active.name} team,\n\nI noticed visitors clicking your site/Instagram after 6 PM don't have an instant way to get Botox, filler, or laser answers and reserve a consultation slot on the spot. For a clinic in ${active.city}, even a handful of missed after-hours inquiries adds up to ~$${monthlyLost.toLocaleString()}/mo.\n\nI already set up a custom mobile preview branded for ${active.name} here:\n${customDemoUrl}\n\nTry asking it a Botox question or booking a test slot. If you'd like to test it live on your Instagram bio or website free for 14 days (no risk—only $79/mo if it books you patients), just reply "YES" and I'll connect it for you today.`,
    followup: `Follow-up (48h later): "Hey ${active.name} team—just bumping this in case Instagram buried my message! Here is the custom 24/7 AI Concierge link I made for your clinic (${customDemoUrl}). Takes 20 seconds to test on your phone. Want me to activate a free 14-day pilot for you this week?"`,
  };

  function copy(text: string, key: string) {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }

  function updateStatus(id: string, status: ProspectRow["status"]) {
    setProspects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status } : p))
    );
  }

  function addProspect(e: React.FormEvent) {
    e.preventDefault();
    if (!newClinic.trim()) return;
    const item: ProspectRow = {
      id: `p-${Date.now()}`,
      name: newClinic.trim(),
      city: newCity.trim() || clinic.city,
      website: "",
      igHandle: newIg.trim() || "@medspa",
      theme: "gold",
      status: "To Contact",
    };
    setProspects((prev) => [item, ...prev]);
    setSelectedId(item.id);
    setNewClinic("");
    setNewCity("");
    setNewIg("");
  }

  const contactedCount = prospects.filter((p) => p.status !== "To Contact").length;

  return (
    <div className="space-y-5">
      {/* Top Banner: Today's Client #1 Superpower */}
      <div className="rounded-2xl border border-[#b68d65] bg-gradient-to-r from-[#1c1917] to-[#3a2d24] p-5 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#f1d3b0]">
              <Flame className="h-3.5 w-3.5" /> CLIENT #1 SUPERPOWER ENGINE
            </div>
            <h2 className="mt-2 font-serif text-2xl font-semibold">
              The &ldquo;After-Hours Leak Audit + Live Preview&rdquo; Closer
            </h2>
            <p className="mt-1 max-w-2xl text-xs text-stone-300">
              Don&apos;t pitch software. Show each Med Spa how much monthly revenue they lose after 6 PM, hand them a link already branded with their clinic name, and offer a zero-risk 14-day pilot.
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 px-5 py-3 text-center">
            <div className="text-[11px] uppercase tracking-wider text-[#f1d3b0]">
              Today&apos;s Outreach Progress
            </div>
            <div className="text-2xl font-bold">
              {contactedCount} / {prospects.length}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        {/* Left: Sprint Prospect Queue */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg font-semibold">
                Ready-to-Pitch Med Spa List ({prospects.length})
              </h3>
              <p className="text-xs text-stone-500">
                Click any clinic to generate its custom demo link, audit math, and scripts.
              </p>
            </div>
          </div>

          <form onSubmit={addProspect} className="grid gap-2 sm:grid-cols-4">
            <input
              type="text"
              placeholder="Add Med Spa Name *"
              value={newClinic}
              onChange={(e) => setNewClinic(e.target.value)}
              className="sm:col-span-2 rounded-xl border border-stone-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="City (e.g. Austin, TX)"
              value={newCity}
              onChange={(e) => setNewCity(e.target.value)}
              className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-stone-900 px-3 py-2 text-xs font-semibold text-white hover:bg-stone-800"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>

          <div className="max-h-[420px] divide-y divide-stone-100 overflow-y-auto rounded-xl border border-stone-200">
            {prospects.map((p) => (
              <div
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 cursor-pointer transition ${
                  active.id === p.id ? "bg-[#f4ebe1]/70" : "hover:bg-stone-50"
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-stone-900">{p.name}</div>
                  <div className="text-[11px] text-stone-500">
                    {p.city} · {p.igHandle}
                  </div>
                </div>
                <div
                  className="flex items-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <select
                    value={p.status}
                    onChange={(e) =>
                      updateStatus(p.id, e.target.value as ProspectRow["status"])
                    }
                    className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-[11px] font-semibold"
                  >
                    <option value="To Contact">To Contact</option>
                    <option value="DM / Called">DM / Called</option>
                    <option value="Replied">Replied</option>
                    <option value="Pilot Live">Pilot Live</option>
                    <option value="Paid">Paid ($79–$299/mo)</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Lost-Revenue Calculator + Instant Customizer + 4 Scripts */}
        <section className="space-y-4">
          {/* Calculator */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-semibold flex items-center gap-1.5">
                <Calculator className="h-4 w-4 text-[#b68d65]" />
                After-Hours Leak Calculator: {active.name}
              </h3>
              <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800">
                ~${monthlyLost.toLocaleString()}/mo Lost
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-stone-500">
                  Avg Ticket ($)
                </label>
                <input
                  type="number"
                  value={avgTicket}
                  onChange={(e) => setAvgTicket(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 font-semibold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-stone-500">
                  Missed Leads / Wk
                </label>
                <input
                  type="number"
                  value={missedPerWeek}
                  onChange={(e) => setMissedPerWeek(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 font-semibold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-stone-500">
                  Consult Close (%)
                </label>
                <input
                  type="number"
                  value={closeRate}
                  onChange={(e) => setCloseRate(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 font-semibold"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  onLoadProspectIntoClinic({
                    name: active.name,
                    city: active.city,
                    websiteUrl: active.website,
                    theme: active.theme,
                  })
                }
                className="rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-stone-800"
              >
                Load into Live OS
              </button>
              <a
                href={customDemoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-xl bg-[#b68d65] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#99724d]"
              >
                Open Custom Demo <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => copy(customDemoUrl, "url")}
                className="inline-flex items-center gap-1 rounded-xl border border-stone-300 px-3 py-2 text-xs font-semibold hover:border-[#b68d65]"
              >
                {copiedKey === "url" ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedKey === "url" ? "Copied!" : "Copy Link"}
              </button>
            </div>
          </div>

          {/* Scripts */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
            <div className="flex flex-wrap gap-1 rounded-xl bg-stone-100 p-1">
              {[
                { id: "ig", label: "IG DM", icon: Send },
                { id: "phone", label: "Fastest Call Script", icon: PhoneCall },
                { id: "email", label: "Email Pitch", icon: Send },
                { id: "followup", label: "48h Follow-Up", icon: Send },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setScriptTab(t.id as typeof scriptTab)}
                  className={`flex-1 rounded-lg py-1.5 px-2 text-[11px] font-semibold transition ${
                    scriptTab === t.id
                      ? "bg-white text-stone-900 shadow-sm"
                      : "text-stone-600"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <textarea
              readOnly
              rows={7}
              value={scripts[scriptTab]}
              className="w-full rounded-xl border border-stone-200 bg-[#faf7f2] p-3 text-xs leading-relaxed text-stone-800 outline-none"
            />

            <button
              type="button"
              onClick={() => copy(scripts[scriptTab], "script")}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-stone-900 py-2.5 text-xs font-semibold text-white hover:bg-stone-800"
            >
              {copiedKey === "script" ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" /> Copied Personalized Script!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" /> Copy Personalized Pitch for {active.name}
                </>
              )}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
