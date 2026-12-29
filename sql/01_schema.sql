BEGIN;

CREATE SCHEMA IF NOT EXISTS auth;

CREATE OR REPLACE FUNCTION auth.uid()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT NULLIF(
    current_setting('request.jwt.claim.sub', true),
    ''
  )::uuid;
$$;

CREATE TABLE public.tenants (
  id uuid PRIMARY KEY,
  nome text NOT NULL
);

CREATE TABLE public.users (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES public.tenants(id),
  nome text NOT NULL,
  UNIQUE (id, tenant_id)
);

CREATE TABLE public.orders (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES public.tenants(id),
  user_id uuid NOT NULL,
  descricao text NOT NULL,
  valor numeric(10,2) NOT NULL,

  FOREIGN KEY (user_id, tenant_id)
    REFERENCES public.users(id, tenant_id)
);

CREATE INDEX idx_orders_tenant
ON public.orders(tenant_id);

CREATE ROLE rls_app
  NOLOGIN
  NOSUPERUSER
  NOCREATEDB
  NOCREATEROLE
  NOINHERIT
  NOBYPASSRLS;

GRANT USAGE ON SCHEMA public, auth TO rls_app;
GRANT EXECUTE ON FUNCTION auth.uid() TO rls_app;
GRANT SELECT ON public.tenants, public.users, public.orders
TO rls_app;

INSERT INTO public.tenants (id, nome) VALUES
('11111111-1111-4111-8111-111111111111', 'Empresa A'),
('22222222-2222-4222-8222-222222222222', 'Empresa B');

INSERT INTO public.users (id, tenant_id, nome) VALUES
(
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  '11111111-1111-4111-8111-111111111111',
  'Alice'
),
(
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  '22222222-2222-4222-8222-222222222222',
  'Bob'
);

INSERT INTO public.orders
(id, tenant_id, user_id, descricao, valor)
VALUES
(
  'aaaaaaaa-0001-4000-8000-000000000001',
  '11111111-1111-4111-8111-111111111111',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  'Pedido da Empresa A',
  50.00
),
(
  'bbbbbbbb-0001-4000-8000-000000000001',
  '22222222-2222-4222-8222-222222222222',
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  'Pedido da Empresa B',
  80.00
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders FORCE ROW LEVEL SECURITY;

COMMIT;
