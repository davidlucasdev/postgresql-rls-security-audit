BEGIN;

-- Remover a política vulnerável
DROP POLICY IF EXISTS orders_vulnerable
ON public.orders;

-- Criar política segura
CREATE POLICY orders_secure
ON public.orders
FOR SELECT
TO rls_app
USING (
  EXISTS (
    SELECT 1
    FROM public.users AS u
    WHERE u.id = auth.uid()
      AND u.tenant_id = orders.tenant_id
  )
);

COMMIT;
