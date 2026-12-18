"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  ExternalLink,
  Flame,
  Globe,
  Kanban,
  MessageSquare,
  Repeat,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import PipelineBoard from "@/components/PipelineBoard";
import UnifiedInbox from "@/components/UnifiedInbox";
import AdAttributionView from "@/components/AdAttributionView";
import FunnelBuilderView from "@/components/FunnelBuilderView";
import RebookingReviewsView from "@/components/RebookingReviewsView";
import OutreachSuperpowerView from "@/components/OutreachSuperpowerView";
import {
  DEFAULT_CLINIC,
  INITIAL_CAMPAIGNS,
  INITIAL_LEADS,
  INITIAL_REVIEWS,
} from "@/lib/demo-data";
import {
  CampaignItem,
  ClinicProfile,
  LeadItem,
  ReviewItem,
} from "@/lib/types";

type TabId = "pipeline" | "inbox" | "attribution" | "funnel" | "rebooking" | "superpower";

const STORAGE_KEY = "aesthetiq_os_workspace_v1";

export default function ClinicWorkspacePage() {
  const [activeTab, setActiveTab] = useState<TabId>("pipeline");
  const [simpleMode, setSimpleMode] = useState(false);
  const [clinic, setClinic] = useState<ClinicProfile>(DEFAULT_CLINIC);
  const [leads, setLeads] = useState<LeadItem[]>(INITIAL_LEADS);
  const [campaigns, setCampaigns] = useState<CampaignItem[]>(INITIAL_CAMPAIGNS);
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [cloudMode, setCloudMode] = useState<string>("instant-sandbox");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.clinic) setClinic(parsed.clinic);
        if (Array.isArray(parsed.leads)) setLeads(parsed.leads);
        if (Array.isArray(parsed.campaigns)) setCampaigns(parsed.campaigns);
        if (Array.isArray(parsed.reviews)) setReviews(parsed.reviews);
      }
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);

    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => {
        if (d?.mode) setCloudMode(d.mode);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ clinic, leads, campaigns, reviews })
      );
    } catch {
      // Ignore storage errors
    }
  }, [clinic, leads, campaigns, reviews, hydrated]);

  function handleUpdateLead(id: string, patch: Partial<LeadItem>) {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    fetch("/api/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    }).catch(() => {});
  }

  function handleAddLead(newLead: LeadItem) {
    setLeads((prev) => [newLead, ...prev]);
    fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newLead),
    }).catch(() => {});
  }

  function handleAppendMessage(
    leadId: string,
    sender: "staff" | "ai",
    body: string
  ) {
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              messages: [
                ...l.messages,
                {
                  id: `m-${Date.now()}`,
                  sender,
                  channel: l.channel,
                  body,
                  timestamp: "Just now",
                },
              ],
            }
          : l
      )
    );
  }

  function handleSaveClinic(next: ClinicProfile) {
    setClinic(next);
    fetch("/api/clinics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    }).catch(() => {});
  }

  function handleAddCampaign(c: CampaignItem) {
    setCampaigns((prev) => [c, ...prev]);
    fetch("/api/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(c),
    }).catch(() => {});
  }

  function handleTriggerRebook(leadId: string) {
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              followups: [
                {
                  id: `fu-${Date.now()}`,
                  stepType: "90-Day VIP Rebook Nudge",
                  scheduledFor: "Sent just now",
                  status: "Sent",
                  messagePreview: `Hi ${l.name}! Time for your touch-up with ${l.assignedProvider}. Tap to reserve!`,
                },
                ...l.followups,
              ],
            }
          : l
      )
    );
  }

  function handleToggleReviewIg(reviewId: string) {
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, postedToIg: !r.postedToIg } : r))
    );
  }

  function resetDemo() {
    setClinic(DEFAULT_CLINIC);
    setLeads(INITIAL_LEADS);
    setCampaigns(INITIAL_CAMPAIGNS);
    setReviews(INITIAL_REVIEWS);
  }

  const navItems: { id: TabId; label: string; icon: typeof Kanban; essential?: boolean }[] = [
    { id: "pipeline", label: "Patients & Bookings", icon: Kanban, essential: true },
    { id: "inbox", label: "AI Chat Inbox", icon: MessageSquare },
    { id: "attribution", label: "Ad & Reel ROI", icon: BarChart3 },
    { id: "funnel", label: "Clinic Menu & Bio-Link", icon: Globe },
    { id: "rebooking", label: "Retention & Memberships", icon: Repeat },
    { id: "superpower", label: "Client #1 Superpower", icon: Flame, essential: true },
  ];

  const visibleNavItems = simpleMode
    ? navItems.filter((item) => item.essential)
    : navItems;

  return (
    <div className="min-h-screen bg-[#faf7f2] text-stone-900">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#b68d65] ring-4 ring-[#f4ebe1]" />
              <span className="font-serif text-lg font-semibold">AesthetIQ OS</span>
            </Link>
            <span className="hidden h-4 w-px bg-stone-200 sm:inline-block" />
            <span className="hidden text-xs font-semibold text-stone-600 sm:inline-block">
              {clinic.name}
            </span>
          </div>

          <nav className="flex flex-wrap gap-1 rounded-2xl bg-stone-100 p-1">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    activeTab === item.id
                      ? "bg-white text-stone-900 shadow-sm"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !simpleMode;
                setSimpleMode(next);
                if (next && activeTab !== "pipeline" && activeTab !== "superpower") {
                  setActiveTab("superpower");
                }
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                simpleMode
                  ? "border-[#b68d65] bg-[#f4ebe1] text-[#8c6642]"
                  : "border-stone-300 bg-white text-stone-700 hover:border-[#b68d65]"
              }`}
              title="Toggle between focused 2-tab outreach view and full Med Spa OS"
            >
              {simpleMode ? "Simple Mode ✓" : "Full OS"}
            </button>
            <span
              className={`hidden items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold md:inline-flex ${
                cloudMode === "live-cloud"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-[#f4ebe1] text-[#8c6642]"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {cloudMode === "live-cloud"
                ? "Live Cloud (Supabase + Gemini)"
                : cloudMode === "hybrid-ai"
                ? "Live Gemini AI + Sandbox DB"
                : "Instant Sandbox Mode"}
            </span>
            <Link
              href={`/c/${clinic.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1 rounded-xl bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800"
            >
              Live Funnel <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={resetDemo}
              title="Reset sample workspace data"
              className="rounded-xl border border-stone-300 bg-white p-1.5 text-stone-600 hover:border-[#b68d65]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
        {activeTab === "pipeline" && (
          <PipelineBoard
            clinic={clinic}
            leads={leads}
            onUpdateLead={handleUpdateLead}
            onAddLead={handleAddLead}
          />
        )}
        {activeTab === "inbox" && (
          <UnifiedInbox
            clinic={clinic}
            leads={leads}
            onAppendMessage={handleAppendMessage}
          />
        )}
        {activeTab === "attribution" && (
          <AdAttributionView
            clinic={clinic}
            campaigns={campaigns}
            leads={leads}
            onAddCampaign={handleAddCampaign}
          />
        )}
        {activeTab === "funnel" && (
          <FunnelBuilderView clinic={clinic} onSaveClinic={handleSaveClinic} />
        )}
        {activeTab === "rebooking" && (
          <RebookingReviewsView
            clinic={clinic}
            leads={leads}
            reviews={reviews}
            onTriggerRebook={handleTriggerRebook}
            onToggleReviewIg={handleToggleReviewIg}
          />
        )}
        {activeTab === "superpower" && (
          <OutreachSuperpowerView
            clinic={clinic}
            onLoadProspectIntoClinic={(prospect) => {
              const nextSlug =
                prospect.name
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-|-$/g, "") || clinic.slug;
              handleSaveClinic({
                ...clinic,
                name: prospect.name,
                slug: nextSlug,
                city: prospect.city,
                websiteUrl: prospect.websiteUrl || clinic.websiteUrl,
                theme: prospect.theme,
              });
            }}
          />
        )}
      </main>
    </div>
  );
}
