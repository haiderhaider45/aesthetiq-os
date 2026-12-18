import { NextRequest, NextResponse } from "next/server";
import { INITIAL_LEADS } from "@/lib/demo-data";
import { getSupabaseServerClient } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const clinicId = req.nextUrl.searchParams.get("clinicId");
  const supabase = getSupabaseServerClient();

  if (!supabase || !clinicId) {
    return NextResponse.json({ leads: INITIAL_LEADS, source: "sandbox" });
  }

  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .eq("clinic_id", clinicId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ leads: data || [], source: "supabase" });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const supabase = getSupabaseServerClient();

  const leadRecord = {
    id: `lead-${Date.now()}`,
    name: String(body?.name || "").trim(),
    phone: String(body?.phone || "").trim(),
    email: String(body?.email || "").trim(),
    treatment: String(body?.treatment || "Aesthetic Consultation"),
    stage: body?.stage || "Consult Booked",
    channel: body?.channel || "IG Bio Link",
    utmCampaign: body?.utmCampaign || "ig-bio-concierge",
    assignedProvider: body?.assignedProvider || "Maya Lin (NP-C)",
    requestedSlot: body?.requestedSlot || "Tomorrow · 11:00 AM",
    firstVisit: body?.firstVisit !== false,
    estValue: Number(body?.estValue) || 500,
    actualValue: Number(body?.actualValue) || 0,
    concernNotes: String(body?.concernNotes || ""),
    photoArea: body?.photoArea || "Not attached",
    afterHours: Boolean(body?.afterHours),
    rebookDueDate: body?.rebookDueDate || "90 days post-visit",
    createdAt: "Just now",
  };

  if (!leadRecord.name || !leadRecord.phone) {
    return NextResponse.json(
      { error: "Name and phone are required." },
      { status: 400 }
    );
  }

  if (!supabase || !body?.clinicId) {
    return NextResponse.json({ ok: true, persisted: "sandbox", lead: leadRecord });
  }

  const { data, error } = await supabase
    .from("leads")
    .insert({
      clinic_id: body.clinicId,
      name: leadRecord.name,
      phone: leadRecord.phone,
      email: leadRecord.email,
      treatment: leadRecord.treatment,
      stage: leadRecord.stage,
      channel: leadRecord.channel,
      utm_campaign: leadRecord.utmCampaign,
      assigned_provider: leadRecord.assignedProvider,
      requested_slot: leadRecord.requestedSlot,
      first_visit: leadRecord.firstVisit,
      est_value: leadRecord.estValue,
      concern_notes: leadRecord.concernNotes,
      after_hours: leadRecord.afterHours,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, persisted: "supabase", lead: data });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const supabase = getSupabaseServerClient();

  if (!supabase || !body?.id) {
    return NextResponse.json({ ok: true, persisted: "sandbox", updated: body });
  }

  const { data, error } = await supabase
    .from("leads")
    .update({
      stage: body.stage,
      assigned_provider: body.assignedProvider,
      actual_value: body.actualValue,
    })
    .eq("id", body.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, persisted: "supabase", updated: data });
}
