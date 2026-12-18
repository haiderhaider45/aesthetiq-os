import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_CLINIC } from "@/lib/demo-data";
import { getSupabaseServerClient } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug") || DEFAULT_CLINIC.slug;
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    return NextResponse.json({ clinic: DEFAULT_CLINIC, source: "sandbox" });
  }

  const { data: clinicRow, error } = await supabase
    .from("clinics")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !clinicRow) {
    return NextResponse.json({ clinic: DEFAULT_CLINIC, source: "fallback" });
  }

  const { data: txRows } = await supabase
    .from("treatments")
    .select("*")
    .eq("clinic_id", clinicRow.id);

  return NextResponse.json({
    source: "supabase",
    clinic: {
      id: clinicRow.id,
      slug: clinicRow.slug,
      name: clinicRow.name,
      websiteUrl: clinicRow.website_url || "",
      city: clinicRow.city,
      hours: clinicRow.hours,
      consultFee: clinicRow.consult_fee,
      theme: clinicRow.theme || "gold",
      googleRating: Number(clinicRow.google_rating) || 4.9,
      reviewCount: clinicRow.review_count || 200,
      scrapedSummary: clinicRow.scraped_summary || "",
      providers: clinicRow.providers || DEFAULT_CLINIC.providers,
      treatments:
        txRows && txRows.length > 0
          ? txRows.map((t) => ({
              id: t.id,
              name: t.name,
              category: t.category,
              priceHint: t.price_hint,
              avgTicket: t.avg_ticket,
              downtime: t.downtime,
              rebookDays: t.rebook_days,
              upsellPairing: t.upsell_pairing || "",
              description: t.description || "",
            }))
          : DEFAULT_CLINIC.treatments,
    },
  });
}

export async function POST(req: NextRequest) {
  const supabase = getSupabaseServerClient();
  const body = await req.json();

  if (!supabase) {
    return NextResponse.json({ ok: true, persisted: "browser-sandbox", clinic: body });
  }

  const { data, error } = await supabase
    .from("clinics")
    .upsert(
      {
        slug: body.slug,
        name: body.name,
        website_url: body.websiteUrl || null,
        city: body.city,
        hours: body.hours,
        consult_fee: body.consultFee,
        theme: body.theme || "gold",
        scraped_summary: body.scrapedSummary || null,
        providers: body.providers || DEFAULT_CLINIC.providers,
      },
      { onConflict: "slug" }
    )
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, persisted: "supabase", clinic: data });
}
