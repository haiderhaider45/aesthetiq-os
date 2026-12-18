"use client";

import { useState } from "react";
import { CalendarClock, CheckCircle2, Instagram, Repeat, Star } from "lucide-react";
import { ClinicProfile, LeadItem, ReviewItem } from "@/lib/types";

interface RebookingReviewsViewProps {
  clinic: ClinicProfile;
  leads: LeadItem[];
  reviews: ReviewItem[];
  onTriggerRebook: (leadId: string) => void;
  onToggleReviewIg: (reviewId: string) => void;
}

export default function RebookingReviewsView({
  clinic,
  leads,
  reviews,
  onTriggerRebook,
  onToggleReviewIg,
}: RebookingReviewsViewProps) {
  const [selectedReviewId, setSelectedReviewId] = useState(reviews[0]?.id || "");
  const [sentIds, setSentIds] = useState<Record<string, boolean>>({});

  const rebookCandidates = leads.filter(
    (l) =>
      l.stage === "90-Day Rebook Due" ||
      l.stage === "Package Sold" ||
      !l.firstVisit
  );

  const activeReview =
    reviews.find((r) => r.id === selectedReviewId) || reviews[0] || null;

  function sendRebook(leadId: string) {
    onTriggerRebook(leadId);
    setSentIds((prev) => ({ ...prev, [leadId]: true }));
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* 90-Day Rebooking Autopilot */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-serif text-lg font-semibold flex items-center gap-2">
              <Repeat className="h-5 w-5 text-[#b68d65]" />
              90-Day Botox &amp; Retention Autopilot
            </h2>
            <p className="text-xs text-stone-500">
              Automatically win back returning patients before they book elsewhere.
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

      {/* Google Review-to-Instagram Booster */}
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

          {/* Live IG Story Graphic Preview */}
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
  );
}
