BEGIN;

-- INSERT: o usuário só pode criar pedidos
-- vinculados à própria identidade e empresa.
CREATE POLICY orders_insert
ON public.orders
FOR INSERT
TO rls_app
WITH CHECK (
  user_id = auth.uid()
  AND EXISTS (
    SELECT 1
    FROM public.users AS u
    WHERE u.id = auth.uid()
      AND u.tenant_id = orders.tenant_id
  )
);

-- UPDATE: só pode alterar pedidos da própria empresa
-- e não pode transferir o pedido para outra identidade.
CREATE POLICY orders_update
ON public.orders
FOR UPDATE
TO rls_app
USING (
  EXISTS (
    SELECT 1
    FROM public.users AS u
    WHERE u.id = auth.uid()
      AND u.tenant_id = orders.tenant_id
  )
)
WITH CHECK (
  user_id = auth.uid()
  AND EXISTS (
    SELECT 1
    FROM public.users AS u
    WHERE u.id = auth.uid()
      AND u.tenant_id = orders.tenant_id
  )
);

-- DELETE: só pode excluir pedidos da própria empresa.
CREATE POLICY orders_delete
ON public.orders
FOR DELETE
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
