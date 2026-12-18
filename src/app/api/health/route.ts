import { NextResponse } from "next/server";
import { isGeminiConfigured, isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  return NextResponse.json({
    ok: true,
    supabaseConnected: isSupabaseConfigured(),
    geminiConnected: isGeminiConfigured(),
    mode:
      isSupabaseConfigured() && isGeminiConfigured()
        ? "live-cloud"
        : isGeminiConfigured()
        ? "hybrid-ai"
        : "instant-sandbox",
  });
}
