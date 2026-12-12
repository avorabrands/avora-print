-- Turn on row-level security for every application table.
-- The app connects as the table owner, which bypasses RLS, so nothing changes for it.
-- On hosts that expose the public schema over an HTTP API (e.g. Supabase's Data API),
-- this blocks anonymous access to orders, customers and sessions. No policies are added.
DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;
END $$;
