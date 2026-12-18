"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const supabase = getSupabaseBrowserClient();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [clinicName, setClinicName] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);

    if (!supabase) {
      setStatus(
        "Supabase cloud keys are not added to .env.local yet—entering Instant Sandbox Workspace!"
      );
      setTimeout(() => router.push("/app"), 900);
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { clinic_name: clinicName } },
        });
        if (error) throw error;
        setStatus("Account created! Check your email to confirm, or enter the workspace.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.push("/app");
      }
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#faf7f2] px-4 py-12">
      <Link href="/" className="mb-6 flex items-center gap-2">
        <span className="h-3 w-3 rounded-full bg-[#b68d65] ring-4 ring-[#f4ebe1]" />
        <span className="font-serif text-2xl font-semibold">AesthetIQ OS</span>
      </Link>

      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-7 shadow-sm">
        <div className="mb-5 flex rounded-xl bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold ${
              mode === "signin" ? "bg-white text-stone-900 shadow-sm" : "text-stone-500"
            }`}
          >
            Clinic Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold ${
              mode === "signup" ? "bg-white text-stone-900 shadow-sm" : "text-stone-500"
            }`}
          >
            Create Clinic Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Med Spa Name
              </label>
              <input
                type="text"
                required
                value={clinicName}
                onChange={(e) => setClinicName(e.target.value)}
                placeholder="Aura Med Spa & Aesthetics"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#b68d65]"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              Work Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@yourmedspa.com"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#b68d65]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#b68d65]"
            />
          </div>

          {status && (
            <div className="rounded-xl bg-[#f4ebe1] px-3.5 py-2.5 text-xs font-medium text-stone-800">
              {status}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 py-3 text-sm font-semibold text-white hover:bg-stone-800 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading
              ? "Connecting..."
              : mode === "signin"
              ? "Sign In to Clinic OS"
              : "Create Multi-Tenant Workspace"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-stone-200" />
          <span className="text-[11px] font-medium text-stone-400">OR</span>
          <div className="h-px flex-1 bg-stone-200" />
        </div>

        <Link
          href="/app"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#b68d65] bg-[#faf7f2] py-2.5 text-xs font-semibold text-[#8c6642] hover:bg-[#f4ebe1]"
        >
          <Sparkles className="h-4 w-4" /> Enter Instant Sandbox Workspace <ArrowRight className="h-3.5 w-3.5" />
        </Link>

        {!supabase && (
          <p className="mt-3 text-center text-[11px] text-stone-500">
            Cloud Auth activates automatically once <code>NEXT_PUBLIC_SUPABASE_URL</code> is set.
          </p>
        )}
      </div>
    </div>
  );
}
