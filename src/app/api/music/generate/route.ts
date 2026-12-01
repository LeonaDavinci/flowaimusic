import { NextResponse } from "next/server";
import { sessionFromRequest } from "@/lib/auth/session";
import {
  buildMusicRequest,
  getMusicModel,
  hasSeeApiKey,
  normalizeUpstreamError,
  parseMusicTask,
  submitMusicGeneration,
} from "@/lib/seeapiMusic";
import { getUsage, consumeGeneration, refreshAllowance, ledgerMode } from "@/lib/usage";
import { getPlanById } from "@/lib/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { headers: { "Cache-Control": "no-store" } };

/* ----------------------------------------------------------- entitlements */
const PAID_PLANS = new Set(["creator", "pro", "studio"]);

function isPaid(plan: string | undefined | null): boolean {
  return PAID_PLANS.has(String(plan || "").toLowerCase());
}

function subscriptionRequired() {
  return NextResponse.json(
    {
      error: "A paid plan is required to generate music. Subscribe to continue.",
      code: "SUBSCRIPTION_REQUIRED",
      subscribe: true,
    },
    { status: 402, ...NO_STORE },
  );
}

/* ---------------------------------------------------------------- rate limit
   In-memory per-account limiter (per server instance) as a second guard
   behind the ledger: 8 generations per rolling hour, 24 per day. */
const RATE_HITS = new Map<string, number[]>();
const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_MAX_HOURLY = 8;
const RATE_MAX_DAILY = 24;
const DAY_MS = 24 * RATE_WINDOW_MS;

function rateLimit(key: string): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  const hits = (RATE_HITS.get(key) || []).filter((t) => now - t < DAY_MS);
  const hourly = hits.filter((t) => now - t < RATE_WINDOW_MS);
  if (hourly.length >= RATE_MAX_HOURLY || hits.length >= RATE_MAX_DAILY) {
    const oldest = hits[0] || hourly[0];
    RATE_HITS.set(key, hits);
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((oldest + DAY_MS - now) / 1000)) };
  }
  hits.push(now);
  RATE_HITS.set(key, hits);
  if (RATE_HITS.size > 5000) {
    for (const [k, v] of RATE_HITS) {
      if (v.every((t) => now - t >= DAY_MS)) RATE_HITS.delete(k);
    }
  }
  return { ok: true, retryAfterSec: 0 };
}

/* Submit a text-to-music generation to SeeAPI.
   Access rules (server-side ledger in Turso):
   - Google sign-in and an active paid plan are required for EVERY generation.
   - Paid plans draw down their monthly credits per generation
     (24-35 credits per song, by model: M1 24, M2 29, M3 35); the allowance
     refills at the start of each billing month.
   - There is no free or local generation path. */
export async function POST(request: Request) {
  const session = sessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { error: "Sign in with Google to generate AI music.", code: "NOT_SIGNED_IN" },
      { status: 401, ...NO_STORE },
    );
  }

  const ledgerReady = ledgerMode() !== "missing";
  if (!ledgerReady) {
    return NextResponse.json(
      {
        error: "Usage accounting is temporarily unavailable. Please try again soon.",
        code: "LEDGER_OFFLINE",
      },
      { status: 503, ...NO_STORE },
    );
  }

  /* The signed session is the primary entitlement; the ledger is the
     fallback so a webhook-granted plan still works with a stale cookie. */
  let account = await getUsage(session.email);
  const activePlanId = isPaid(session.plan)
    ? session.plan
    : isPaid(account?.plan)
      ? account!.plan
      : null;
  if (!activePlanId) return subscriptionRequired();
  const plan = getPlanById(activePlanId);
  if (!plan) return subscriptionRequired();
  const paid = true;

  let body: {
    prompt?: string;
    style?: string;
    model?: string;
    instrumental?: boolean;
  } = {};
  try {
    body = await request.json();
  } catch {
    /* handled below */
  }
  const prompt = String(body?.prompt || "").trim();
  if (!prompt) {
    return NextResponse.json(
      { error: "Describe the song you want first.", code: "EMPTY_PROMPT" },
      { status: 400, ...NO_STORE },
    );
  }
  if (prompt.length > 3000) {
    return NextResponse.json(
      { error: "Prompt is limited to 3,000 characters.", code: "PROMPT_TOO_LONG" },
      { status: 400, ...NO_STORE },
    );
  }

  if (!hasSeeApiKey()) {
    return NextResponse.json(
      { error: "AI music generation is not open yet. Please try again soon.", code: "NO_API_KEY" },
      { status: 503, ...NO_STORE },
    );
  }

  const model = getMusicModel(body?.model);
  if (!model) {
    return NextResponse.json(
      { error: "Unknown music model.", code: "BAD_MODEL" },
      { status: 400, ...NO_STORE },
    );
  }

  const limit = rateLimit(`u:${session.email}`);
  if (!limit.ok) {
    return NextResponse.json(
      {
        error: `Generation limit reached — try again in about ${Math.ceil(limit.retryAfterSec / 60)} minutes.`,
        code: "RATE_LIMITED",
      },
      { status: 429, ...NO_STORE },
    );
  }

  /* Ledger pre-check: fail fast before calling SeeAPI. */
  account = await refreshAllowance(session.email, plan.id, plan.creditsValue, plan.downloadsValue);
  if ((account?.credits ?? 0) < model.credits) {
    return NextResponse.json(
      {
        error: "You are out of credits for this month. Subscribe to a higher plan or wait for your next billing cycle.",
        code: "CREDITS_EXHAUSTED",
        subscribe: true,
      },
      { status: 402, ...NO_STORE },
    );
  }

  const payload = buildMusicRequest({
    model,
    prompt,
    style: String(body?.style || ""),
    instrumental: body?.instrumental === true,
  });

  try {
    const { res, json, text } = await submitMusicGeneration(payload);
    if (!res.ok) {
      const upstream = normalizeUpstreamError(res.status, json, text);
      return NextResponse.json(
        { error: upstream.message, code: upstream.code },
        { status: 502, ...NO_STORE },
      );
    }
    const task = parseMusicTask(json);
    if (!task.id) {
      return NextResponse.json(
        { error: "SeeAPI accepted the request but returned no generation id.", code: "NO_TASK_ID" },
        { status: 502, ...NO_STORE },
      );
    }

    /* Bookkeeping happens only after SeeAPI accepted the task, so a failed
       submission never burns credits. */
    const consumed = await consumeGeneration(session.email, {
      paid,
      cost: model.credits,
      modelId: model.id,
    });
    if (!consumed.ok) {
      if (consumed.reason === "free_used") return subscriptionRequired();
      /* Concurrent requests raced past the pre-check and drained the balance. */
      return NextResponse.json(
        {
          error: "You are out of credits for this month. Subscribe to a higher plan or wait for your next billing cycle.",
          code: "CREDITS_EXHAUSTED",
          subscribe: true,
        },
        { status: 402, ...NO_STORE },
      );
    }

    const response = NextResponse.json(
      {
        id: task.id,
        status: task.status,
        stage: task.stage,
        model: model.id,
        modelLabel: model.label,
        creditsRemaining: consumed.account.credits,
        statusUrl: `/api/music/status?id=${encodeURIComponent(task.id)}`,
      },
      { status: 202, ...NO_STORE },
    );
    return response;
  } catch (e) {
    return NextResponse.json(
      { error: `Could not reach SeeAPI: ${e instanceof Error ? e.message : "unknown error"}`, code: "NETWORK" },
      { status: 502, ...NO_STORE },
    );
  }
}
