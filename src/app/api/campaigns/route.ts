import { NextRequest, NextResponse } from "next/server";
import { INITIAL_CAMPAIGNS } from "@/lib/demo-data";
import { getSupabaseServerClient } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const clinicId = req.nextUrl.searchParams.get("clinicId");
  const supabase = getSupabaseServerClient();

  if (!supabase || !clinicId) {
    return NextResponse.json({ campaigns: INITIAL_CAMPAIGNS, source: "sandbox" });
  }

  const { data, error } = await supabase
    .from("campaigns")
    .select("*")
    .eq("clinic_id", clinicId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ campaigns: data || [], source: "supabase" });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const supabase = getSupabaseServerClient();

  if (!supabase || !body?.clinicId) {
    return NextResponse.json({
      ok: true,
      persisted: "sandbox",
      campaign: { id: `cmp-${Date.now()}`, ...body },
    });
  }

  const { data, error } = await supabase
    .from("campaigns")
    .insert({
      clinic_id: body.clinicId,
      name: body.name,
      channel: body.channel || "Instagram Ads",
      utm_campaign: body.utmCampaign,
      ad_spend: Number(body.adSpend) || 0,
      clicks: Number(body.clicks) || 0,
      status: body.status || "Active",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, persisted: "supabase", campaign: data });
}
