import { NextRequest, NextResponse } from "next/server";
import { scrapeMedSpaWebsite } from "@/lib/scraper";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const url = String(body?.url || "").trim();
    const rawText = String(body?.rawText || "").trim();

    if (!url && !rawText) {
      return NextResponse.json(
        { error: "Please enter a Med Spa website URL or paste their services menu." },
        { status: 400 }
      );
    }

    const result = await scrapeMedSpaWebsite(url, rawText);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not scrape that website URL.",
      },
      { status: 400 }
    );
  }
}
