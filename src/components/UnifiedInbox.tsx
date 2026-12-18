"use client";

import { useState } from "react";
import { Bot, Send, Sparkles, User } from "lucide-react";
import { ClinicProfile, LeadItem } from "@/lib/types";

interface UnifiedInboxProps {
  clinic: ClinicProfile;
  leads: LeadItem[];
  onAppendMessage: (
    leadId: string,
    sender: "staff" | "ai",
    body: string
  ) => void;
}

export default function UnifiedInbox({
  clinic,
  leads,
  onAppendMessage,
}: UnifiedInboxProps) {
  const [activeId, setActiveId] = useState(leads[0]?.id || "");
  const [draft, setDraft] = useState("");
  const [draftingAi, setDraftingAi] = useState(false);

  const activeLead = leads.find((l) => l.id === activeId) || leads[0] || null;

  async function handleDraftWithAi() {
    if (!activeLead) return;
    setDraftingAi(true);
    try {
      const lastPatientMsg =
        [...activeLead.messages].reverse().find((m) => m.sender === "patient")
          ?.body ||
        `Patient ${activeLead.name} is interested in ${activeLead.treatment}.`;
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: lastPatientMsg,
          clinic,
        }),
      });
      const data = await res.json();
      if (data?.reply) {
        setDraft(data.reply);
      }
    } finally {
      setDraftingAi(false);
    }
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!activeLead || !draft.trim()) return;
    onAppendMessage(activeLead.id, "staff", draft.trim());
    setDraft("");
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      {/* Thread List */}
      <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-sm">
        <div className="border-b border-stone-200 px-4 py-3">
          <h2 className="font-serif text-base font-semibold">
            Unified Patient Inbox
          </h2>
          <p className="text-[11px] text-stone-500">
            IG Bio Link · IG DMs · Website Widget · Meta Ads
          </p>
        </div>
        <div className="max-h-[540px] divide-y divide-stone-100 overflow-y-auto">
          {leads.map((l) => {
            const last = l.messages[l.messages.length - 1];
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => setActiveId(l.id)}
                className={`w-full px-4 py-3 text-left transition ${
                  activeLead?.id === l.id ? "bg-[#f4ebe1]/70" : "hover:bg-stone-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-900">{l.name}</span>
                  <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold text-stone-600">
                    {l.channel}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-[#8c6642]">
                  {l.treatment}
                </div>
                <p className="mt-1 truncate text-[11px] text-stone-500">
                  {last?.body || l.concernNotes}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Conversation */}
      <div className="flex flex-col rounded-2xl border border-stone-200 bg-white shadow-sm overflow-hidden min-h-[520px]">
        {activeLead ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50/70 px-5 py-3.5">
              <div>
                <h3 className="font-serif text-lg font-semibold text-stone-900">
                  {activeLead.name}
                </h3>
                <p className="text-xs text-stone-500">
                  {activeLead.treatment} · Assigned: {activeLead.assignedProvider} · Slot:{" "}
                  {activeLead.requestedSlot}
                </p>
              </div>
              <span className="rounded-full bg-[#f4ebe1] px-3 py-1 text-xs font-bold text-[#8c6642]">
                {activeLead.stage}
              </span>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto bg-[#fffdfb] p-5 max-h-[380px]">
              {activeLead.messages.map((m) => {
                const isPatient = m.sender === "patient";
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      isPatient ? "items-start" : "items-end"
                    }`}
                  >
                    <div className="mb-1 flex items-center gap-1 text-[10px] font-semibold text-stone-400">
                      {m.sender === "ai" && <Bot className="h-3 w-3 text-[#b68d65]" />}
                      {m.sender === "patient" && <User className="h-3 w-3" />}
                      {m.sender === "ai"
                        ? "AesthetIQ AI"
                        : m.sender === "staff"
                        ? "Clinic Staff"
                        : activeLead.name}{" "}
                      · {m.timestamp}
                    </div>
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                        isPatient
                          ? "rounded-bl-sm bg-stone-100 text-stone-800"
                          : "rounded-br-sm bg-stone-900 text-white"
                      }`}
                    >
                      {m.body}
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleSend}
              className="border-t border-stone-200 bg-white p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-stone-500">
                  Replying via {activeLead.channel}
                </span>
                <button
                  type="button"
                  onClick={handleDraftWithAi}
                  disabled={draftingAi}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#b68d65] bg-[#faf7f2] px-3 py-1 text-[11px] font-semibold text-[#8c6642] hover:bg-[#f4ebe1]"
                >
                  <Sparkles className="h-3 w-3" />
                  {draftingAi ? "Drafting..." : "Draft AI Reply"}
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a reply or click 'Draft AI Reply'..."
                  className="flex-1 rounded-xl border border-stone-300 px-3.5 py-2.5 text-xs outline-none focus:border-[#b68d65]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#b68d65] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#99724d]"
                >
                  <Send className="h-3.5 w-3.5" /> Send
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="p-8 text-center text-xs text-stone-500">
            No conversations yet.
          </div>
        )}
      </div>
    </div>
  );
}
