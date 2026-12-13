import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { demoIpSalt } from "@/lib/demo/config";
import { hashVisitor } from "@/lib/demo/visitorThrottle";

const WINDOW_MINUTES = 10;
const MAX_SUBMISSIONS_PER_WINDOW = 3;

/**
 * Per-email submission throttle, backed by the inquiries table itself —
 * no separate rate-limit store or external service needed at this scale.
 */
export async function isRateLimited(supabase: SupabaseClient, email: string): Promise<boolean> {
  const windowStart = new Date(Date.now() - WINDOW_MINUTES * 60 * 1000).toISOString();

  const { count, error } = await supabase
    .from("inquiries")
    .select("id", { count: "exact", head: true })
    .eq("email", email)
    .gte("created_at", windowStart);

  if (error) throw error;

  return (count ?? 0) >= MAX_SUBMISSIONS_PER_WINDOW;
}

/** Has this address written to us before? Used to send the acknowledgement once. */
export async function hasPriorInquiry(supabase: SupabaseClient, email: string): Promise<boolean> {
  const { count, error } = await supabase
    .from("inquiries")
    .select("id", { count: "exact", head: true })
    .eq("email", email);
  // Unknown counts as "seen before": the safe direction is sending no email.
  if (error) return true;
  return (count ?? 0) > 0;
}

const IP_WINDOW_MINUTES = 60;
const MAX_ATTEMPTS_PER_IP_WINDOW = 5;

/**
 * Per-address submission throttle.
 *
 * ponytail: reuses the `demo_usage` ledger (service-role only, RLS on) instead
 * of a new table. Rows are keyed by a salted hash of `contact:<ip>`, so they can
 * never collide with a demo visitor's hash. The demo's sweeper deletes rows
 * older than 60 minutes, which is why the window here must stay <= 60. Give it
 * its own table if contact traffic ever needs a longer window.
 *
 * Fails open (no address, no salt, or a query error): the Turnstile check and
 * the per-email limit still apply, and refusing would lose real leads.
 */
export async function isIpRateLimited(supabase: SupabaseClient, ip: string | null): Promise<boolean> {
  const salt = demoIpSalt();
  if (!ip || !salt) return false;

  const windowStart = new Date(Date.now() - IP_WINDOW_MINUTES * 60 * 1000).toISOString();
  const { count, error } = await supabase
    .from("demo_usage")
    .select("id", { count: "exact", head: true })
    .eq("visitor_hash", hashVisitor(`contact:${ip}`, salt))
    .gte("created_at", windowStart);

  if (error) return false;
  return (count ?? 0) >= MAX_ATTEMPTS_PER_IP_WINDOW;
}

export async function recordIpAttempt(supabase: SupabaseClient, ip: string | null): Promise<void> {
  const salt = demoIpSalt();
  if (!ip || !salt) return;
  await supabase.from("demo_usage").insert({ visitor_hash: hashVisitor(`contact:${ip}`, salt) });
}
