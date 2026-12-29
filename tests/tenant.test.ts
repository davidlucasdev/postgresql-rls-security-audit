import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { Pool } from 'pg';

import {
  verifyUserTenant
} from '../src/server/auth/tenant';

import {
  AuthenticationError
} from '../src/server/auth/jwt';

const pool = new Pool({
  database: 'rlsdemo',
  user: process.env.RLS_DB_USER || process.env.PGUSER || process.env.USER,
  host: process.env.PGHOST ||
    '/data/data/com.termux/files/usr/tmp'
});

const alice = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const tenantA = '11111111-1111-4111-8111-111111111111';
const tenantB = '22222222-2222-4222-8222-222222222222';

async function verificar(
  userId: string,
  tenantId: string
) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query('SET LOCAL ROLE rls_backend');

    await client.query(
      `SELECT set_config('request.jwt.claim.sub', $1, true)`,
      [userId]
    );

    await verifyUserTenant(client, {
      userId,
      tenantId
    });
  } finally {
    try {
      await client.query('ROLLBACK');
    } finally {
      client.release();
    }
  }
}

test('Aceita Alice vinculada à Empresa A', async () => {
  await assert.doesNotReject(
    verificar(alice, tenantA)
  );
});

test('Rejeita Alice com tenant diferente do banco', async () => {
  await assert.rejects(
    verificar(alice, tenantB),
    AuthenticationError
  );
});

test('Rejeita usuário inexistente', async () => {
  await assert.rejects(
    verificar(
      'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
      tenantA
    ),
    AuthenticationError
  );
});

after(async () => {
  await pool.end();
});
