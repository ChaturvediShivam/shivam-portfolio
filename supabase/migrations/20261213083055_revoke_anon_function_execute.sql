-- ----------------------------------------------------------------------------
-- Security: stop anonymous callers executing public-schema functions.
--
-- Found in the 2026-12-13 audit (Supabase advisor lints 0028/0029, confirmed with
-- has_function_privilege): `anon` could call enqueue_job, ai_reserve_budget and
-- ai_commit_budget through /rest/v1/rpc/* using only the public anon key. All
-- three are SECURITY DEFINER and check nothing about the caller, so an anonymous
-- request could enqueue arbitrary jobs, or spend a known owner's token budget.
--
-- Root cause: the earlier migrations ran `revoke all ... from public`, but
-- Supabase also grants EXECUTE to `anon` and `authenticated` directly (default
-- privileges), and revoking from PUBLIC does not touch those grants.
--
-- What each role still needs (traced through every caller in the app):
--   service_role   everything (job runner, demo, webhooks).
--   authenticated  enqueue_job, ai_reserve_budget, ai_commit_budget — admin
--                  Server Actions run these through the user-session client —
--                  and search_inquiries. Nothing else.
--   anon           nothing.
--
-- claim_jobs is only ever called by the job runner, which uses the service-role
-- client, so it is revoked from `authenticated` as well.
-- ----------------------------------------------------------------------------

-- anon: no function in public is meant to be callable without a session.
revoke execute on function
  public.enqueue_job(text, jsonb, timestamptz, integer, text, smallint, uuid),
  public.ai_reserve_budget(uuid, integer, integer),
  public.ai_commit_budget(uuid, integer, integer, bigint),
  public.claim_jobs(integer, integer),
  public.search_inquiries(text, timestamptz, timestamptz),
  public.set_updated_at(),
  public.reject_append_only_mutation()
from anon;

-- authenticated: claim_jobs is service-role only. Trigger functions are invoked
-- by the trigger machinery, which does not need the caller to hold EXECUTE.
revoke execute on function
  public.claim_jobs(integer, integer),
  public.set_updated_at(),
  public.reject_append_only_mutation()
from authenticated;

-- Pin search_path on the four functions the advisor flagged as mutable
-- (lint 0011). The three SECURITY DEFINER functions already pin theirs.
alter function public.claim_jobs(integer, integer)                           set search_path = public, pg_temp;
alter function public.set_updated_at()                                       set search_path = public, pg_temp;
alter function public.reject_append_only_mutation()                          set search_path = public, pg_temp;
alter function public.search_inquiries(text, timestamptz, timestamptz)       set search_path = public, pg_temp;

-- Future functions created by migrations should not be anon-callable by default.
alter default privileges for role postgres in schema public revoke execute on functions from anon;
