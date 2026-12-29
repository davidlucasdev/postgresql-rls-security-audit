BEGIN;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS users_self ON public.users;

CREATE POLICY users_self
ON public.users
FOR SELECT
TO rls_app
USING (
  id = auth.uid()
);

REVOKE SELECT ON public.tenants FROM rls_app;

COMMIT;
