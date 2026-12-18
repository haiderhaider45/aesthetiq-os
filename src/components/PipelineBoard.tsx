"use client";

import { useState } from "react";
import {
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Download,
  Moon,
  Plus,
  Search,
  UserCheck,
} from "lucide-react";
import {
  ClinicProfile,
  LeadItem,
  PIPELINE_STAGES,
  PipelineStage,
} from "@/lib/types";

interface PipelineBoardProps {
  clinic: ClinicProfile;
  leads: LeadItem[];
  onUpdateLead: (id: string, patch: Partial<LeadItem>) => void;
  onAddLead: (lead: LeadItem) => void;
}

const STAGE_BADGE: Record<PipelineStage, string> = {
  "New Inquiry": "bg-amber-100 text-amber-800",
  "AI Qualified": "bg-sky-100 text-sky-800",
  "Consult Booked": "bg-emerald-100 text-emerald-800",
  "Showed / Consulted": "bg-indigo-100 text-indigo-800",
  "Package Sold": "bg-purple-100 text-purple-800",
  "90-Day Rebook Due": "bg-rose-100 text-rose-800",
};

export default function PipelineBoard({
  clinic,
  leads,
  onUpdateLead,
  onAddLead,
}: PipelineBoardProps) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(leads[0]?.id || "");
  const [showAddModal, setShowAddModal] = useState(false);

  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newTx, setNewTx] = useState(clinic.treatments[0]?.name || "Botox / Dysport");
  const [newChannel, setNewChannel] = useState<LeadItem["channel"]>("Instagram DM");

  const filtered = leads.filter((l) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      l.name.toLowerCase().includes(q) ||
      l.treatment.toLowerCase().includes(q) ||
      l.utmCampaign.toLowerCase().includes(q)
    );
  });

  const selectedLead =
    leads.find((l) => l.id === selectedId) || filtered[0] || null;

  const totalPipeline = leads.reduce((sum, l) => sum + l.estValue, 0);
  const closedRevenue = leads.reduce((sum, l) => sum + (l.actualValue || 0), 0);
  const bookedOrBeyond = leads.filter((l) =>
    ["Consult Booked", "Showed / Consulted", "Package Sold"].includes(l.stage)
  ).length;
  const afterHours = leads.filter((l) => l.afterHours).length;

  function exportCsv() {
    const headers = [
      "Name",
      "Phone",
      "Email",
      "Treatment",
      "Stage",
      "Channel",
      "UTM Campaign",
      "Provider",
      "Est Value",
      "Actual Revenue",
    ];
    const rows = leads.map((l) => [
      l.name,
      l.phone,
      l.email,
      l.treatment,
      l.stage,
      l.channel,
      l.utmCampaign,
      l.assignedProvider,
      l.estValue,
      l.actualValue,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${clinic.slug}-pipeline.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleCreateLead(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    const tx = clinic.treatments.find((t) => t.name === newTx);
    const created: LeadItem = {
      id: `lead-${Date.now()}`,
      name: newName.trim(),
      phone: newPhone.trim(),
      email: newEmail.trim() || "patient@example.com",
      treatment: newTx,
      stage: "New Inquiry",
      channel: newChannel,
      utmCampaign: "manual-staff-entry",
      assignedProvider: clinic.providers[0] || "Dr. Elena Cruz (MD)",
      requestedSlot: "Needs scheduling",
      firstVisit: true,
      estValue: tx?.avgTicket || 500,
      actualValue: 0,
      concernNotes: "Added directly from Clinic CRM Pipeline.",
      photoArea: "Consultation intake pending",
      afterHours: false,
      rebookDueDate: "90 days post-visit",
      createdAt: "Just now",
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: "staff",
          channel: newChannel,
          body: `Lead logged for ${newTx}.`,
          timestamp: "Just now",
        },
      ],
      followups: [
        {
          id: `fu-${Date.now()}`,
          stepType: "Instant Intro & Booking Link",
          scheduledFor: "Scheduled",
          status: "Scheduled",
          messagePreview: `Hi ${newName.trim()}, tap here to lock in your ${newTx} consult at ${clinic.name}!`,
        },
      ],
    };
    onAddLead(created);
    setSelectedId(created.id);
    setShowAddModal(false);
    setNewName("");
    setNewPhone("");
    setNewEmail("");
  }

  return (
    <div className="space-y-5">
      {/* KPI Bar */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-stone-500">Active Pipeline Value</div>
          <div className="mt-1 text-2xl font-bold text-stone-900">
            ${totalPipeline.toLocaleString()}
          </div>
          <div className="mt-1 text-[11px] font-medium text-emerald-700">
            {leads.length} total active patient opportunities
          </div>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-stone-500">Consults Booked &amp; Won</div>
          <div className="mt-1 text-2xl font-bold text-stone-900">{bookedOrBeyond}</div>
          <div className="mt-1 text-[11px] text-stone-500">
            {leads.length > 0 ? Math.round((bookedOrBeyond / leads.length) * 100) : 0}% funnel booking rate
          </div>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-stone-500">After-Hours Leads Saved</div>
          <div className="mt-1 flex items-center gap-2 text-2xl font-bold text-stone-900">
            {afterHours} <Moon className="h-4 w-4 text-[#b68d65]" />
          </div>
          <div className="mt-1 text-[11px] text-stone-500">
            Captured 6pm–9am automatically
          </div>
        </div>
        <div className="rounded-2xl border border-[#b68d65] bg-gradient-to-br from-white to-[#f4ebe1] p-4 shadow-sm">
          <div className="text-xs font-semibold text-[#8c6642]">Closed Package Revenue</div>
          <div className="mt-1 text-2xl font-bold text-stone-900">
            ${closedRevenue.toLocaleString()}
          </div>
          <div className="mt-1 text-[11px] text-[#8c6642]">
            Verified treatments &amp; rebooks
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient, treatment, or UTM..."
            className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#b68d65]"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:border-[#b68d65]"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-stone-800"
          >
            <Plus className="h-3.5 w-3.5" /> Add Patient Lead
          </button>
        </div>
      </div>

      {/* Kanban + Drawer */}
      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[1040px] grid-cols-6 gap-3">
            {PIPELINE_STAGES.map((stage) => {
              const stageLeads = filtered.filter((l) => l.stage === stage);
              const stageSum = stageLeads.reduce((s, l) => s + l.estValue, 0);
              return (
                <div
                  key={stage}
                  className="flex min-h-[420px] flex-col rounded-2xl border border-stone-200 bg-stone-50/80 p-2.5"
                >
                  <div className="mb-2.5 border-b border-stone-200 pb-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-stone-700">
                        {stage}
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-stone-700 shadow-sm">
                        {stageLeads.length}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] font-semibold text-[#8c6642]">
                      ${stageSum.toLocaleString()}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {stageLeads.map((lead) => (
                      <button
                        key={lead.id}
                        type="button"
                        onClick={() => setSelectedId(lead.id)}
                        className={`w-full rounded-xl border p-3 text-left transition ${
                          selectedLead?.id === lead.id
                            ? "border-[#b68d65] bg-[#faf7f2] ring-2 ring-[#f4ebe1]"
                            : "border-stone-200 bg-white hover:border-[#b68d65]/60"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <span className="text-xs font-bold text-stone-900">
                            {lead.name}
                          </span>
                          {lead.afterHours && (
                            <span title="Captured after hours">🌙</span>
                          )}
                        </div>
                        <div className="mt-1 text-[11px] font-medium text-stone-600">
                          {lead.treatment}
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[10px] text-stone-500">
                          <span className="rounded bg-stone-100 px-1.5 py-0.5 font-semibold">
                            {lead.channel}
                          </span>
                          <span className="font-bold text-stone-800">
                            ${lead.estValue}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Patient File Drawer */}
        <aside className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          {selectedLead ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-3">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-stone-900">
                    {selectedLead.name}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {selectedLead.phone} · {selectedLead.email}
                  </p>
                </div>
                <span
                  className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    STAGE_BADGE[selectedLead.stage]
                  }`}
                >
                  {selectedLead.stage}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="mb-1 block text-[10px] font-bold uppercase text-stone-500">
                    Pipeline Stage
                  </label>
                  <select
                    value={selectedLead.stage}
                    onChange={(e) =>
                      onUpdateLead(selectedLead.id, {
                        stage: e.target.value as PipelineStage,
                      })
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-xs font-medium"
                  >
                    {PIPELINE_STAGES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-bold uppercase text-stone-500">
                    Assigned Provider
                  </label>
                  <select
                    value={selectedLead.assignedProvider}
                    onChange={(e) =>
                      onUpdateLead(selectedLead.id, {
                        assignedProvider: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-xs font-medium"
                  >
                    {clinic.providers.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-xl bg-[#faf7f2] p-3 text-xs space-y-1.5 border border-stone-200/70">
                <div className="flex items-center gap-1.5 font-semibold text-stone-800">
                  <Calendar className="h-3.5 w-3.5 text-[#b68d65]" />
                  {selectedLead.treatment} · {selectedLead.requestedSlot}
                </div>
                <div className="flex items-center gap-1.5 text-stone-600">
                  <Camera className="h-3.5 w-3.5 text-[#b68d65]" />
                  Photo / Concern Area: <strong>{selectedLead.photoArea || "General"}</strong>
                </div>
                <div className="flex items-center gap-1.5 text-stone-600">
                  <UserCheck className="h-3.5 w-3.5 text-[#b68d65]" />
                  UTM Source: <code className="rounded bg-white px-1">{selectedLead.utmCampaign}</code>
                </div>
                <p className="pt-1 text-stone-600">{selectedLead.concernNotes}</p>
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase text-stone-500">
                  Record Closed Package Sale ($)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={0}
                    value={selectedLead.actualValue}
                    onChange={(e) =>
                      onUpdateLead(selectedLead.id, {
                        actualValue: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateLead(selectedLead.id, {
                        stage: "Package Sold",
                        actualValue:
                          selectedLead.actualValue || selectedLead.estValue,
                      })
                    }
                    className="whitespace-nowrap rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Mark Sold
                  </button>
                </div>
              </div>

              <div>
                <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-500">
                  Automated Follow-Up Sequences
                </h4>
                <div className="space-y-2">
                  {selectedLead.followups.map((f) => (
                    <div
                      key={f.id}
                      className="rounded-xl border border-stone-200 p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between font-semibold text-stone-800">
                        <span className="inline-flex items-center gap-1">
                          {f.status === "Sent" ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Clock className="h-3.5 w-3.5 text-amber-600" />
                          )}
                          {f.stepType}
                        </span>
                        <span className="text-[10px] text-stone-500">
                          {f.scheduledFor}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-stone-600">
                        {f.messagePreview}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-stone-500">Select any patient card to inspect.</p>
          )}
        </aside>
      </div>

      {/* Add Lead Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleCreateLead}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-3"
          >
            <h3 className="font-serif text-xl font-semibold">Add Patient Inquiry</h3>
            <input
              type="text"
              required
              placeholder="Patient Full Name *"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
            <input
              type="tel"
              required
              placeholder="Phone Number *"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
            <input
              type="email"
              placeholder="Email Address"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newTx}
                onChange={(e) => setNewTx(e.target.value)}
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium"
              >
                {clinic.treatments.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
              <select
                value={newChannel}
                onChange={(e) =>
                  setNewChannel(e.target.value as LeadItem["channel"])
                }
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium"
              >
                <option value="Instagram DM">Instagram DM</option>
                <option value="IG Bio Link">IG Bio Link</option>
                <option value="Website Widget">Website Widget</option>
                <option value="Meta Lead Ad">Meta Lead Ad</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white"
              >
                Create Lead
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
