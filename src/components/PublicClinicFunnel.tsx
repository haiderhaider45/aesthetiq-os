"use client";

import { useState } from "react";
import { Calculator, CalendarCheck, Camera, Send, Sparkles, Star } from "lucide-react";
import { ClinicProfile, LeadItem, ThemeKey } from "@/lib/types";

interface PublicClinicFunnelProps {
  initialClinic: ClinicProfile;
  utmCampaign?: string;
  embedMode?: boolean;
}

const THEME_ACCENT: Record<ThemeKey, { bg: string; soft: string; text: string }> = {
  gold: { bg: "bg-[#b68d65] hover:bg-[#99724d]", soft: "bg-[#f4ebe1]", text: "text-[#8c6642]" },
  rose: { bg: "bg-[#b96b7c] hover:bg-[#944b5b]", soft: "bg-[#f9ecef]", text: "text-[#944b5b]" },
  sage: { bg: "bg-[#4c7c68] hover:bg-[#38604f]", soft: "bg-[#eaf3ef]", text: "text-[#38604f]" },
  onyx: { bg: "bg-stone-900 hover:bg-stone-800", soft: "bg-stone-100", text: "text-stone-800" },
};

const ESTIMATOR_PRESETS = [
  {
    id: "forehead",
    label: "Forehead & 11s",
    treatment: "Botox / Dysport",
    dose: "24–36 units",
    range: "$310–$470",
    combo: "Add HydraFacial Glow & save $50",
    downtime: "Zero downtime · 15-min visit",
  },
  {
    id: "lips",
    label: "Natural Lip Plump",
    treatment: "Lip & Facial Balancing Filler",
    dose: "0.5–1 syringe",
    range: "$450–$750",
    combo: "Pair w/ 6-unit Lip Flip (+$85)",
    downtime: "2–4 days mild swelling",
  },
  {
    id: "jawline",
    label: "Cheek / Chin Contour",
    treatment: "Lip & Facial Balancing Filler",
    dose: "2–3 syringes",
    range: "$1,300–$1,950",
    combo: "Includes $50 consult credit",
    downtime: "2–4 days minimal swelling",
  },
  {
    id: "laser",
    label: "Smooth Laser Hair",
    treatment: "Laser Hair Removal (6-Pack)",
    dose: "6-session bundle",
    range: "$599–$1,200",
    combo: "Add Underarms bundle & save 20%",
    downtime: "Zero downtime · Avoid sun 24h",
  },
];

interface ChatMsg {
  role: "bot" | "user" | "confirm";
  text: string;
}

export default function PublicClinicFunnel({
  initialClinic,
  utmCampaign = "ig-bio-concierge",
  embedMode = false,
}: PublicClinicFunnelProps) {
  const palette = THEME_ACCENT[initialClinic.theme] || THEME_ACCENT.gold;

  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "bot",
      text: `Welcome to ${initialClinic.name} ✨ Ask about treatments, units/syringes, pre-care rules, or tap below to reserve your consultation.`,
    },
  ]);
  const [quickReplies, setQuickReplies] = useState<string[]>([
    "Book a Consultation",
    initialClinic.treatments[0]?.name || "Botox / Dysport",
    "How many units or syringes?",
    "Pre & Post-Care Rules",
  ]);
  const [input, setInput] = useState("");
  const [loadingReply, setLoadingReply] = useState(false);

  const [showEstimator, setShowEstimator] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState("forehead");
  const activeGoal =
    ESTIMATOR_PRESETS.find((g) => g.id === selectedGoalId) || ESTIMATOR_PRESETS[0];

  const [showBooking, setShowBooking] = useState(false);
  const [treatment, setTreatment] = useState(
    initialClinic.treatments[0]?.name || "Botox / Dysport"
  );
  const [provider, setProvider] = useState(
    initialClinic.providers[0] || "Maya Lin (NP-C)"
  );
  const [slot, setSlot] = useState("Tomorrow · 11:00 AM");
  const [photoArea, setPhotoArea] = useState("Forehead / Upper Face");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [submittingBooking, setSubmittingBooking] = useState(false);

  async function sendChat(text: string) {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { role: "user", text: clean }]);
    setLoadingReply(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: clean, clinic: initialClinic }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: data.reply || "Happy to help you book a consultation!" },
      ]);
      if (Array.isArray(data.quickReplies) && data.quickReplies.length > 0) {
        setQuickReplies(data.quickReplies);
      }
      if (data.suggestedTreatment) {
        setTreatment(data.suggestedTreatment);
      }
      if (data.suggestedAction === "open_booking") {
        setShowBooking(true);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: `We'd love to welcome you to ${initialClinic.name}! Tap "Book a Consultation" to reserve your preferred time.`,
        },
      ]);
    } finally {
      setLoadingReply(false);
    }
  }

  function persistLeadToSandboxWorkspace(newLead: LeadItem) {
    try {
      const raw = localStorage.getItem("aesthetiq_os_workspace_v1");
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.leads)) {
        parsed.leads = [newLead, ...parsed.leads];
        localStorage.setItem("aesthetiq_os_workspace_v1", JSON.stringify(parsed));
      }
    } catch {
      // Ignore storage failures
    }
  }

  async function submitBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmittingBooking(true);
    const matched = initialClinic.treatments.find((t) => t.name === treatment);
    const hourNow = new Date().getHours();
    const isAfterHours = hourNow >= 18 || hourNow < 9;

    const sandboxLead: LeadItem = {
      id: `lead-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || "patient@example.com",
      treatment,
      stage: "Consult Booked",
      channel: embedMode ? "Website Widget" : "IG Bio Link",
      utmCampaign,
      assignedProvider: provider,
      requestedSlot: slot,
      firstVisit: true,
      estValue: matched?.avgTicket || 500,
      actualValue: 0,
      concernNotes: `Booked via live Med Spa funnel (${utmCampaign}). Focus area: ${photoArea}.`,
      photoArea,
      afterHours: isAfterHours,
      rebookDueDate: "90 days post-visit",
      createdAt: "Just now",
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: "patient",
          channel: embedMode ? "Website Widget" : "IG Bio Link",
          body: `Requested ${treatment} consultation (${photoArea}) for ${slot}.`,
          timestamp: "Just now",
        },
      ],
      followups: [
        {
          id: `f-${Date.now()}`,
          stepType: "Instant Confirmation + Pre-Care Guide",
          scheduledFor: "Sent immediately",
          status: "Sent",
          messagePreview: `Confirmed for ${slot} with ${provider}. Avoid blood thinners/alcohol 24h before injectables.`,
        },
      ],
    };

    persistLeadToSandboxWorkspace(sandboxLead);

    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          treatment,
          stage: "Consult Booked",
          channel: sandboxLead.channel,
          utmCampaign,
          assignedProvider: provider,
          requestedSlot: slot,
          estValue: sandboxLead.estValue,
          photoArea,
          concernNotes: sandboxLead.concernNotes,
          afterHours: isAfterHours,
        }),
      });
    } finally {
      setSubmittingBooking(false);
      setShowBooking(false);
      setMessages((prev) => [
        ...prev,
        {
          role: "confirm",
          text: `✅ Confirmed, ${name}! Your ${treatment} consult with ${provider} is requested for ${slot} (Focus: ${photoArea}). Confirmation & pre-care checklist sent to ${phone}.`,
        },
      ]);
    }
  }

  return (
    <div
      className={
        embedMode
          ? "min-h-screen bg-[#faf7f2]"
          : "min-h-screen bg-stone-100 py-6 px-3 flex justify-center items-start"
      }
    >
      <div
        className={`w-full ${
          embedMode ? "" : "max-w-[440px] rounded-[34px] border-[8px] border-stone-900 shadow-2xl"
        } overflow-hidden bg-[#faf7f2]`}
      >
        {/* Header */}
        <div className={`${palette.soft} border-b border-stone-200 px-5 pt-6 pb-5`}>
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 border border-stone-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              24/7 AI Concierge
            </span>
            <span className="inline-flex items-center gap-1 text-stone-600">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {initialClinic.googleRating} ({initialClinic.reviewCount}+ Reviews)
            </span>
          </div>
          <h1 className="mt-3 font-serif text-2xl font-semibold text-stone-900">
            {initialClinic.name}
          </h1>
          <p className={`mt-1 text-xs font-semibold ${palette.text}`}>
            📍 {initialClinic.city} · {initialClinic.hours}
          </p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setShowBooking(true)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold text-white ${palette.bg}`}
            >
              <CalendarCheck className="h-4 w-4" /> Book Consultation
            </button>
            <button
              type="button"
              onClick={() => setShowEstimator((v) => !v)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-stone-800 hover:border-stone-400"
            >
              <Calculator className="h-4 w-4" />
              {showEstimator ? "Hide Estimator" : "Price Estimator"}
            </button>
          </div>
        </div>

        {/* Interactive Unit / Syringe & Budget Estimator */}
        {showEstimator && (
          <div className="mx-4 mt-4 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-900">
                20-Second Treatment &amp; Unit Estimator
              </span>
              <span className="text-[10px] font-semibold text-stone-500">
                Tap your goal
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ESTIMATOR_PRESETS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGoalId(g.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold border ${
                    selectedGoalId === g.id
                      ? `${palette.bg} text-white border-transparent`
                      : "bg-stone-50 text-stone-700 border-stone-200"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
            <div className={`rounded-xl ${palette.soft} p-3 text-xs space-y-1`}>
              <div className="flex items-center justify-between font-bold text-stone-900">
                <span>Typical Plan: {activeGoal.dose}</span>
                <span className={palette.text}>{activeGoal.range}</span>
              </div>
              <div className="text-[11px] text-stone-700">
                ✨ <strong>Package Perk:</strong> {activeGoal.combo}
              </div>
              <div className="text-[11px] text-stone-500">
                ⏱ {activeGoal.downtime}
              </div>
              <button
                type="button"
                onClick={() => {
                  setTreatment(activeGoal.treatment);
                  setPhotoArea(activeGoal.label);
                  setShowEstimator(false);
                  setShowBooking(true);
                }}
                className={`mt-2 w-full rounded-lg py-2 text-[11px] font-semibold text-white ${palette.bg}`}
              >
                Lock In This Estimate → Book Consult
              </button>
            </div>
          </div>
        )}

        {/* Treatment Quick Menu */}
        <div className="px-4 pt-4">
          <div className="grid grid-cols-2 gap-2">
            {initialClinic.treatments.slice(0, 4).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTreatment(t.name);
                  sendChat(`Tell me about ${t.name} pricing and downtime`);
                }}
                className="rounded-xl border border-stone-200 bg-white p-2.5 text-left hover:border-[#b68d65]"
              >
                <div className="text-[11px] font-bold text-stone-900 line-clamp-1">
                  {t.name}
                </div>
                <div className="text-[10px] text-stone-500">{t.priceHint}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Thread */}
        <div className="m-4 rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-sm">
          <div className="flex items-center gap-2 border-b border-stone-100 bg-stone-50 px-3.5 py-2.5">
            <Sparkles className={`h-4 w-4 ${palette.text}`} />
            <span className="text-xs font-bold text-stone-800">
              {initialClinic.name} Concierge
            </span>
          </div>

          <div className="max-h-[290px] space-y-2.5 overflow-y-auto p-3.5">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  m.role === "user"
                    ? `ml-auto text-white rounded-br-sm ${palette.bg}`
                    : m.role === "confirm"
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                    : "bg-stone-100 text-stone-800 rounded-bl-sm"
                }`}
              >
                {m.text}
              </div>
            ))}
            {loadingReply && (
              <div className="max-w-[60%] rounded-2xl bg-stone-100 px-3.5 py-2 text-xs text-stone-500">
                Typing...
              </div>
            )}
          </div>

          {/* Quick Chips */}
          <div className="flex flex-wrap gap-1.5 border-t border-stone-100 px-3 py-2">
            {quickReplies.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() =>
                  qr.toLowerCase().includes("book")
                    ? setShowBooking(true)
                    : sendChat(qr)
                }
                className="rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700 hover:bg-stone-50"
              >
                {qr}
              </button>
            ))}
          </div>

          {/* Inline Booking Panel */}
          {showBooking && (
            <form
              onSubmit={submitBooking}
              className={`border-t border-stone-200 ${palette.soft} p-3.5 space-y-2`}
            >
              <div className="text-xs font-bold text-stone-900">
                ✨ Reserve Consultation ({initialClinic.consultFee})
              </div>
              <select
                value={treatment}
                onChange={(e) => setTreatment(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
              >
                {initialClinic.treatments.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name} ({t.priceHint})
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  className="rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-[11px]"
                >
                  {initialClinic.providers.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <select
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-[11px]"
                >
                  <option>Tomorrow · 11:00 AM</option>
                  <option>Tomorrow · 3:30 PM</option>
                  <option>Thu · 1:00 PM</option>
                  <option>Fri · 10:30 AM</option>
                </select>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5">
                <Camera className="h-3.5 w-3.5 text-stone-400" />
                <select
                  value={photoArea}
                  onChange={(e) => setPhotoArea(e.target.value)}
                  className="w-full bg-transparent text-[11px] outline-none"
                >
                  <option>Forehead / Upper Face</option>
                  <option>Lips / Lower Face</option>
                  <option>Midface / Cheeks &amp; Jawline</option>
                  <option>Body / Laser Area</option>
                  <option>Full Skin Glow Assessment</option>
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="Your Full Name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="tel"
                  required
                  placeholder="Mobile Phone *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={submittingBooking}
                  className={`flex-1 rounded-lg py-2 text-xs font-semibold text-white ${palette.bg}`}
                >
                  {submittingBooking ? "Booking..." : "Confirm Spot"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowBooking(false)}
                  className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-[11px] font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const val = input;
              setInput("");
              sendChat(val);
            }}
            className="flex gap-2 border-t border-stone-200 p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Botox, fillers, prep rules, pricing..."
              className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs outline-none focus:border-[#b68d65]"
            />
            <button
              type="submit"
              className={`rounded-xl px-3.5 text-white ${palette.bg}`}
              aria-label="Send message"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        <div className="pb-4 text-center text-[10px] text-stone-500">
          Powered by <strong>AesthetIQ OS</strong> · HIPAA-Mindful Patient Intake
        </div>
      </div>
    </div>
  );
}
