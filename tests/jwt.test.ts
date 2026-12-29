import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  verifyAccessToken,
  AuthenticationError
} from '../src/server/auth/jwt';

const secret = 'demo-secret-with-at-least-32-bytes-123456';

const alice = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const tenantA = '11111111-1111-4111-8111-111111111111';

process.env.JWT_SECRET = secret;

async function criarToken(options: {
  key?: string;
  issuer?: string;
  audience?: string;
  userId?: string;
  tenantId?: string;
  expiration?: string | number;
} = {}) {
  const { SignJWT } = await import('jose');

  const key = new TextEncoder().encode(options.key ?? secret);

  return new SignJWT({
    tenant_id: options.tenantId ?? tenantA
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(options.userId ?? alice)
    .setIssuer(options.issuer ?? 'rls-audit-demo')
    .setAudience(options.audience ?? 'rls-api')
    .setIssuedAt()
    .setExpirationTime(options.expiration ?? '5m')
    .sign(key);
}

test('Aceita token válido', async () => {
  const token = await criarToken();

  const result = await verifyAccessToken(token);

  assert.deepEqual(result, {
    userId: alice,
    tenantId: tenantA
  });
});

test('Rejeita token com assinatura adulterada', async () => {
  const token = await criarToken({
    key: 'another-secret-with-at-least-32-bytes-123'
  });

  await assert.rejects(
    verifyAccessToken(token),
    AuthenticationError
  );
});

test('Rejeita token expirado', async () => {
  const token = await criarToken({
    expiration: Math.floor(Date.now() / 1000) - 10
  });

  await assert.rejects(
    verifyAccessToken(token),
    AuthenticationError
  );
});

test('Rejeita emissor incorreto', async () => {
  const token = await criarToken({
    issuer: 'unknown-issuer'
  });

  await assert.rejects(
    verifyAccessToken(token),
    AuthenticationError
  );
});

test('Rejeita destinatário incorreto', async () => {
  const token = await criarToken({
    audience: 'another-api'
  });

  await assert.rejects(
    verifyAccessToken(token),
    AuthenticationError
  );
});

test('Rejeita UUID inválido', async () => {
  const token = await criarToken({
    userId: 'not-a-valid-uuid'
  });

  await assert.rejects(
    verifyAccessToken(token),
    AuthenticationError
  );
});
