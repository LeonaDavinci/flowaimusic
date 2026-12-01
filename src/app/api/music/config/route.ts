import { NextResponse } from "next/server";
import { MUSIC_MODELS, hasSeeApiKey } from "@/lib/seeapiMusic";
import { sessionFromRequest } from "@/lib/auth/session";
import { getUsage, ledgerMode } from "@/lib/usage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { headers: { "Cache-Control": "no-store" } };
const PAID_PLANS = new Set(["creator", "pro", "studio"]);
const isPaid = (plan?: string | null) => PAID_PLANS.has(String(plan || "").toLowerCase());

/* Capability probe for the studio: which AI music models are enabled and
   whether the visitor can use them (generation requires sign-in + paid plan).
   Signed-in users also get their live ledger balances. */
export async function GET(request: Request) {
  const session = sessionFromRequest(request);
  let usage: {
    plan: string;
    creditsRemaining: number | null;
    downloadsRemaining: number | null;
    freeUsed: boolean;
  } | null = null;
  if (session && ledgerMode() !== "missing") {
    try {
      const account = await getUsage(session.email);
      if (account) {
        usage = {
          plan: account.plan,
          creditsRemaining: account.plan ? account.credits : null,
          downloadsRemaining: account.downloads,
          freeUsed: account.freeUsed,
        };
      }
    } catch (err) {
      console.error("[music/config] ledger read failed:", err);
    }
  }
  return NextResponse.json(
    {
      seeapiReady: hasSeeApiKey(),
      signedIn: Boolean(session),
      paid: Boolean(isPaid(session?.plan) || isPaid(usage?.plan)),
      models: MUSIC_MODELS,
      defaultModel: MUSIC_MODELS[0]?.id || null,
      usage,
    },
    NO_STORE,
  );
}
