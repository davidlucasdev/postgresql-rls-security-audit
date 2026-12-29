-- CENÁRIO VULNERÁVEL
-- Qualquer usuário com acesso SELECT pode visualizar todos os pedidos.

CREATE POLICY orders_vulnerable
ON public.orders
FOR SELECT
TO rls_app
USING (true);
