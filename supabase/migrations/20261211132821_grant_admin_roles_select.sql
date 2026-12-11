-- Authenticated SSR requests need table-level SELECT; RLS still filters rows.
GRANT SELECT ON TABLE public.admin_roles TO authenticated;