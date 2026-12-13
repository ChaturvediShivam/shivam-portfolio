-- Follow-up to 20261213090000. That migration revoked EXECUTE from `anon`, but
-- search_inquiries and the two trigger functions had never had it revoked from
-- PUBLIC, so `anon` still inherited access through PUBLIC. They are SECURITY
-- INVOKER and RLS-protected, so this was not exploitable; this closes it anyway.
--
-- search_inquiries is called by the admin session client, so `authenticated`
-- keeps it. The trigger functions need no caller grant: a trigger fires without
-- the writing role holding EXECUTE.
revoke execute on function
  public.search_inquiries(text, timestamptz, timestamptz),
  public.set_updated_at(),
  public.reject_append_only_mutation()
from public;

grant execute on function public.search_inquiries(text, timestamptz, timestamptz)
  to authenticated, service_role;
