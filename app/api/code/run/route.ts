import { after, NextResponse } from "next/server";
import { getServiceClient, requireUser } from "@/lib/supabase/service";
import { readJsonBounded } from "@/lib/security/body";
import { logSecurityEvent, redactForLog } from "@/lib/security/log";
import { MAX_CODE_CHARS } from "@/lib/codeCheck";
import { runInSandbox } from "@/lib/codeSandbox";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

/** Runs a day for one person, and for the whole site: the free plan has 5,000 a month. */
const PER_PERSON = 40;
const PER_SITE = 160;

/**
 * POST /api/code/run {lang, code}
 *
 * Runs a learner's C++ or Java program and returns what it printed. Python runs
 * in the browser and never comes here. The browser compares the output with the
 * lesson's answer: nothing is earned for being right, so there is nothing to
 * protect by checking it here.
 */
export async function POST(request: Request) {
  const supabase = getServiceClient();
  if (!supabase) return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
  const auth = await requireUser(request, "/api/code/run");
  if (auth.response) return auth.response;

  const parsed = await readJsonBounded<Record<string, unknown>>(request);
  if (!parsed.ok) return NextResponse.json({ error: "That program is too long to run here." }, { status: 413 });
  const { lang, code } = (parsed.value ?? {}) as Record<string, unknown>;
  if ((lang !== "cpp" && lang !== "java") || typeof code !== "string" || !code.trim() || code.includes("\0")) {
    return NextResponse.json({ error: "Send a C++ or Java program." }, { status: 400 });
  }
  if (code.length > MAX_CODE_CHARS) return NextResponse.json({ error: "That program is too long to run here." }, { status: 413 });

  const { data: verdict, error } = await supabase.rpc("take_code_run", { p_user: auth.user.id, p_person: PER_PERSON, p_site: PER_SITE });
  if (error) {
    console.error("[code/run] limit check failed:", redactForLog({ message: error.message }));
    return NextResponse.json({ error: "Couldn't run it just now. Try again in a minute." }, { status: 503 });
  }
  if (verdict !== "ok") {
    logSecurityEvent("rate_limit.exceeded", { route: "/api/code/run", actor_id: auth.user.id, scope: verdict });
    return NextResponse.json(
      {
        error: `${verdict === "site" ? "Today's runs for C++ and Java are used up for everyone." : `You've used today's ${PER_PERSON} runs for C++ and Java.`} They come back tomorrow. Python has no limit.`,
      },
      { status: 429 }
    );
  }

  try {
    const { run, stop } = await runInSandbox(lang, code);
    after(() => stop().catch(() => {}));
    return NextResponse.json(run);
  } catch (e) {
    // Includes the month's free runs being used up: Vercel refuses new ones.
    console.error("[code/run] sandbox failed:", redactForLog({ message: e instanceof Error ? e.message : String(e) }));
    return NextResponse.json({ error: "C++ and Java can't run here right now. Python still can, or use the Programiz website and compare what it prints." }, { status: 503 });
  }
}
