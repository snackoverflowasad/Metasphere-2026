-- Table privileges make the Data API reachable; existing RLS policies still
-- determine which rows each role can read or mutate.
GRANT SELECT ON TABLE
  public.conference_editions,
  public.site_settings,
  public.deadlines,
  public.tracks,
  public.people,
  public.speakers,
  public.committees,
  public.committee_members,
  public.sponsors,
  public.program_sessions,
  public.resources,
  public.conference_links,
  public.registration_fees
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON TABLE
  public.conference_editions,
  public.site_settings,
  public.deadlines,
  public.tracks,
  public.people,
  public.speakers,
  public.committees,
  public.committee_members,
  public.sponsors,
  public.program_sessions,
  public.resources,
  public.conference_links,
  public.registration_fees
TO authenticated;

-- Admin mutations append immutable audit and version records under RLS.
GRANT SELECT, INSERT ON TABLE
  public.audit_logs,
  public.content_versions
TO authenticated;

-- The server-only admin client provisions roles and writes audit entries.
GRANT SELECT, INSERT, UPDATE ON TABLE public.admin_roles TO service_role;
GRANT INSERT ON TABLE public.audit_logs TO service_role;