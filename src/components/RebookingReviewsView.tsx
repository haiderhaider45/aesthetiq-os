"use client";

import { useState } from "react";
import {
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Crown,
  Instagram,
  Repeat,
  Star,
} from "lucide-react";
import { ClinicProfile, LeadItem, ReviewItem } from "@/lib/types";

interface RebookingReviewsViewProps {
  clinic: ClinicProfile;
  leads: LeadItem[];
  reviews: ReviewItem[];
  onTriggerRebook: (leadId: string) => void;
  onToggleReviewIg: (reviewId: string) => void;
}

const CARE_PROTOCOLS: Record<string, { title: string; pre: string; post: string }> = {
  Botox: {
    title: "Botox / Dysport Care Card",
    pre: "Avoid alcohol & blood-thinning supplements (fish oil, ibuprofen, aspirin) 24h prior if approved by your physician.",
    post: "Stay upright for 4 hours, avoid rubbing/massaging the area, and skip intense workouts, saunas, or facials for 24 hours.",
  },
  Filler: {
    title: "Lip & Dermal Filler Care Card",
    pre: "Skip alcohol, aspirin, NSAIDs, and vitamin E 24–48h prior to minimize bruising. Arrive with clean skin.",
    post: "Apply a gentle ice wrap for 10 mins as needed. Mild swelling settles in 2–4 days; sleep slightly elevated the first night.",
  },
  Laser: {
    title: "Laser Hair Removal Care Card",
    pre: "Shave treatment area 24h prior (do not wax/tweeze for 4 weeks). Avoid direct sun or self-tanner for 14 days prior.",
    post: "Apply soothing aloe/SPF 30+, avoid hot tubs/saunas for 24–48h, and stay out of direct sun.",
  },
  HydraFacial: {
    title: "HydraFacial & Glow Care Card",
    pre: "Pause retinoids or strong exfoliating acids 48h prior.",
    post: "Zero downtime—enjoy immediate glow! Apply broad-spectrum SPF 30+ daily and skip heavy exfoliants for 48h.",
  },
};

export default function RebookingReviewsView({
  clinic,
  leads,
  reviews,
  onTriggerRebook,
  onToggleReviewIg,
}: RebookingReviewsViewProps) {
  const [selectedReviewId, setSelectedReviewId] = useState(reviews[0]?.id || "");
  const [sentIds, setSentIds] = useState<Record<string, boolean>>({});
  const [memberCount, setMemberCount] = useState(35);
  const [tierPrice, setTierPrice] = useState(149);
  const [careKey, setCareKey] = useState<keyof typeof CARE_PROTOCOLS>("Botox");
  const [copiedCare, setCopiedCare] = useState(false);

  const rebookCandidates = leads.filter(
    (l) =>
      l.stage === "90-Day Rebook Due" ||
      l.stage === "Package Sold" ||
      !l.firstVisit
  );

  const activeReview =
    reviews.find((r) => r.id === selectedReviewId) || reviews[0] || null;

  const monthlyRecurring = memberCount * tierPrice;
  const annualRecurring = monthlyRecurring * 12;

  function sendRebook(leadId: string) {
    onTriggerRebook(leadId);
    setSentIds((prev) => ({ ...prev, [leadId]: true }));
  }

  function copyCareCard() {
    const p = CARE_PROTOCOLS[careKey];
    const text = `${clinic.name} — ${p.title}\n\nBEFORE YOUR VISIT:\n${p.pre}\n\nAFTER YOUR VISIT:\n${p.post}`;
    navigator.clipboard?.writeText(text);
    setCopiedCare(true);
    setTimeout(() => setCopiedCare(false), 1800);
  }

  return (
    <div className="space-y-5">
      {/* Top Row: VIP Membership Calculator + Pre/Post-Care Protocols */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#b68d65] bg-gradient-to-br from-white to-[#faf7f2] p-5 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-serif text-lg font-semibold flex items-center gap-2">
                <Crown className="h-5 w-5 text-[#b68d65]" />
                VIP Membership Recurring Revenue Builder
              </h2>
              <p className="text-xs text-stone-600">
                Show Med Spa owners how turning one-time patients into monthly VIP members builds predictable wealth.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-semibold text-stone-600">
                VIP Members Enrolled
              </label>
              <input
                type="number"
                min={1}
                value={memberCount}
                onChange={(e) => setMemberCount(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-stone-600">
                Membership Plan
              </label>
              <select
                value={tierPrice}
                onChange={(e) => setTierPrice(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 font-semibold"
              >
                <option value={149}>Glow Facial Club ($149/mo)</option>
                <option value={249}>Tox + Laser VIP ($249/mo)</option>
                <option value={349}>Full Aesthetic Concierge ($349/mo)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl bg-stone-900 p-4 text-white">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-stone-400">
                Monthly Recurring (MRR)
              </div>
              <div className="text-2xl font-bold text-[#f1d3b0]">
                ${monthlyRecurring.toLocaleString()}/mo
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-stone-400">
                Annual Clinic Revenue
              </div>
              <div className="text-2xl font-bold text-emerald-400">
                ${annualRecurring.toLocaleString()}/yr
              </div>
            </div>
          </div>
        </section>

        {/* Pre-Care & Post-Care Protocol Templates */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-lg font-semibold flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-[#b68d65]" />
                Automated Pre-Care &amp; Post-Care Cards
              </h2>
              <p className="text-xs text-stone-500">
                Sent automatically after booking to cut no-shows and front-desk calls.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(CARE_PROTOCOLS) as Array<keyof typeof CARE_PROTOCOLS>).map(
              (key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCareKey(key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold border ${
                    careKey === key
                      ? "bg-stone-900 text-white border-stone-900"
                      : "bg-stone-50 text-stone-700 border-stone-200"
                  }`}
                >
                  {key}
                </button>
              )
            )}
          </div>

          <div className="rounded-xl bg-[#faf7f2] border border-stone-200 p-3.5 text-xs space-y-2">
            <div>
              <strong className="text-[#8c6642]">Before Visit:</strong>{" "}
              <span className="text-stone-700">{CARE_PROTOCOLS[careKey].pre}</span>
            </div>
            <div>
              <strong className="text-[#8c6642]">After Visit:</strong>{" "}
              <span className="text-stone-700">{CARE_PROTOCOLS[careKey].post}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={copyCareCard}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-3.5 py-2 text-xs font-semibold hover:border-[#b68d65]"
          >
            {copiedCare ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied Care Card!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" /> Copy {careKey} Care Instructions
              </>
            )}
          </button>
        </section>
      </div>

      {/* Bottom Row: 90-Day Rebooking + Google Review IG Card */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-serif text-lg font-semibold flex items-center gap-2">
                <Repeat className="h-5 w-5 text-[#b68d65]" />
                90-Day Botox &amp; Retention Autopilot
              </h2>
              <p className="text-xs text-stone-500">
                Win back returning patients before they book elsewhere.
              </p>
            </div>
            <span className="rounded-full bg-[#f4ebe1] px-3 py-1 text-[11px] font-bold text-[#8c6642]">
              {rebookCandidates.length} Due / Active
            </span>
          </div>

          <div className="space-y-3">
            {rebookCandidates.map((lead) => (
              <div
                key={lead.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-[#faf7f2] p-3.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="text-xs text-stone-900">{lead.name}</strong>
                    <span className="rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-stone-600">
                      {lead.treatment}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-stone-500">
                    <CalendarClock className="h-3.5 w-3.5 text-[#b68d65]" />
                    Due: {lead.rebookDueDate} · Provider: {lead.assignedProvider}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => sendRebook(lead.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    sentIds[lead.id]
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-stone-900 text-white hover:bg-stone-800"
                  }`}
                >
                  {sentIds[lead.id] ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Nudge Logged
                    </>
                  ) : (
                    "Send VIP Rebook Nudge"
                  )}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
          <div>
            <h2 className="font-serif text-lg font-semibold flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-500" />
              Google Review → Instagram Proof Card
            </h2>
            <p className="text-xs text-stone-500">
              Turn post-visit 5-star Google reviews into luxury Instagram Story graphics in 1 click.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              {reviews.map((rev) => (
                <button
                  key={rev.id}
                  type="button"
                  onClick={() => setSelectedReviewId(rev.id)}
                  className={`w-full rounded-xl border p-3 text-left text-xs transition ${
                    activeReview?.id === rev.id
                      ? "border-[#b68d65] bg-[#faf7f2]"
                      : "border-stone-200 hover:bg-stone-50"
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>{rev.patientName}</span>
                    <span className="text-amber-500">★★★★★</span>
                  </div>
                  <div className="text-[11px] font-medium text-[#8c6642]">
                    {rev.treatment}
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-stone-600">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                </button>
              ))}
            </div>

            {activeReview && (
              <div className="flex flex-col justify-between rounded-2xl border border-[#e8dfd4] bg-gradient-to-br from-[#1c1917] via-[#2b241f] to-[#4a392c] p-5 text-white shadow-md">
                <div>
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-[#e7c59d]">
                    <span>Verified Patient Love</span>
                    <span>★★★★★</span>
                  </div>
                  <p className="mt-4 font-serif text-base italic leading-relaxed text-stone-100">
                    &ldquo;{activeReview.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-5 border-t border-white/15 pt-3">
                  <div className="text-xs font-bold">
                    {activeReview.patientName} · {activeReview.treatment}
                  </div>
                  <div className="text-[11px] text-stone-300">{clinic.name}</div>
                  <button
                    type="button"
                    onClick={() => onToggleReviewIg(activeReview.id)}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#b68d65] py-2 text-xs font-semibold text-white hover:bg-[#99724d]"
                  >
                    <Instagram className="h-3.5 w-3.5" />
                    {activeReview.postedToIg
                      ? "Queued for IG Story ✓"
                      : "Queue for Instagram Story"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
