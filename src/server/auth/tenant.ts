import type { PoolClient } from 'pg';

import {
  AuthenticationError,
  type AccessTokenPayload
} from './jwt';

export async function verifyUserTenant(
  client: PoolClient,
  identity: AccessTokenPayload
): Promise<void> {
  const result = await client.query<{ tenant_id: string }>(
    `
      SELECT tenant_id
      FROM public.users
      WHERE id = $1
      LIMIT 1
    `,
    [identity.userId]
  );

  if (
    result.rows.length !== 1 ||
    result.rows[0].tenant_id !== identity.tenantId
  ) {
    throw new AuthenticationError();
  }
}
