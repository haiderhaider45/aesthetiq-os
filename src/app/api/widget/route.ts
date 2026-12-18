import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_CLINIC } from "@/lib/demo-data";

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("clinic") || DEFAULT_CLINIC.slug;
  const name = req.nextUrl.searchParams.get("name") || DEFAULT_CLINIC.name;
  const theme = req.nextUrl.searchParams.get("theme") || DEFAULT_CLINIC.theme;

  return NextResponse.json(
    {
      slug,
      name,
      theme,
      badgeText: "24/7 AI Concierge · Book Consult",
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
      },
    }
  );
}
