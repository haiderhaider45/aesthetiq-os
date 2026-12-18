import { NextRequest, NextResponse } from "next/server";
import { runAiConcierge } from "@/lib/ai-concierge";
import { DEFAULT_CLINIC } from "@/lib/demo-data";
import { ClinicProfile } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = String(body?.message || "").trim();
    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    const clinic: ClinicProfile = body?.clinic?.name ? body.clinic : DEFAULT_CLINIC;
    const result = await runAiConcierge(message, clinic);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Chat failed." },
      { status: 500 }
    );
  }
}
