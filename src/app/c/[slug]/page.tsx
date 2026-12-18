import PublicClinicFunnel from "@/components/PublicClinicFunnel";
import { DEFAULT_CLINIC } from "@/lib/demo-data";
import { getSupabaseServerClient } from "@/lib/supabase";
import { ClinicProfile, ThemeKey } from "@/lib/types";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    clinic?: string;
    city?: string;
    hours?: string;
    theme?: string;
    utm_campaign?: string;
    embed?: string;
  }>;
}

export default async function PublicClinicPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const query = await searchParams;

  let clinic: ClinicProfile = {
    ...DEFAULT_CLINIC,
    slug,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data: row } = await supabase
      .from("clinics")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (row) {
      const { data: txRows } = await supabase
        .from("treatments")
        .select("*")
        .eq("clinic_id", row.id);

      clinic = {
        ...clinic,
        id: row.id,
        name: row.name,
        city: row.city,
        hours: row.hours,
        consultFee: row.consult_fee,
        theme: (row.theme as ThemeKey) || "gold",
        scrapedSummary: row.scraped_summary || clinic.scrapedSummary,
        providers: row.providers || clinic.providers,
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
            : clinic.treatments,
      };
    }
  }

  if (query.clinic) clinic.name = query.clinic;
  if (query.city) clinic.city = query.city;
  if (query.hours) clinic.hours = query.hours;
  if (
    query.theme === "gold" ||
    query.theme === "rose" ||
    query.theme === "sage" ||
    query.theme === "onyx"
  ) {
    clinic.theme = query.theme;
  }

  return (
    <PublicClinicFunnel
      initialClinic={clinic}
      utmCampaign={query.utm_campaign || "ig-bio-concierge"}
      embedMode={query.embed === "1"}
    />
  );
}
