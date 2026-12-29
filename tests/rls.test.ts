import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { Pool } from 'pg';

const pool = new Pool({
  database: 'rlsdemo',
  user: process.env.RLS_DB_USER || process.env.PGUSER || process.env.USER,
  host: process.env.PGHOST ||
    '/data/data/com.termux/files/usr/tmp',
});

const alice = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const bob = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

const tenantA = '11111111-1111-4111-8111-111111111111';
const tenantB = '22222222-2222-4222-8222-222222222222';

async function executarComo(
  userId: string,
  callback: (client: import('pg').PoolClient) => Promise<void>
) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query('SET LOCAL ROLE rls_backend');
    await client.query('SET LOCAL ROLE rls_app');

    await client.query(
      `SELECT set_config(
        'request.jwt.claim.sub', $1, true
      )`,
      [userId]
    );

    await callback(client);
  } finally {
    try {
      await client.query('ROLLBACK');
    } finally {
      client.release();
    }
  }
}

test('Alice visualiza somente pedidos da Empresa A', async () => {
  await executarComo(alice, async client => {
    const result = await client.query(
      'SELECT descricao FROM public.orders'
    );

    assert.equal(result.rows.length, 1);
    assert.equal(result.rows[0].descricao, 'Pedido da Empresa A');
  });
});

test('Bob visualiza somente pedidos da Empresa B', async () => {
  await executarComo(bob, async client => {
    const result = await client.query(
      'SELECT descricao FROM public.orders'
    );

    assert.equal(result.rows.length, 1);
    assert.equal(result.rows[0].descricao, 'Pedido da Empresa B');
  });
});

test('Usuário sem identidade não visualiza pedidos', async () => {
  await executarComo('', async client => {
    const result = await client.query(
      'SELECT id FROM public.orders'
    );

    assert.equal(result.rows.length, 0);
  });
});

test('Usuário desconhecido não visualiza pedidos', async () => {
  await executarComo(
    'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    async client => {
      const result = await client.query(
        'SELECT id FROM public.orders'
      );

      assert.equal(result.rows.length, 0);
    }
  );
});

test('Alice pode inserir pedido na Empresa A', async () => {
  await executarComo(alice, async client => {
    const result = await client.query(
      `INSERT INTO public.orders
       (id, tenant_id, user_id, descricao, valor)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        'aaaaaaaa-0002-4000-8000-000000000002',
        tenantA,
        alice,
        'Pedido temporário de Alice',
        25
      ]
    );

    assert.equal(result.rowCount, 1);
  });
});

test('Alice não pode inserir pedido na Empresa B', async () => {
  await executarComo(alice, async client => {
    await assert.rejects(
      client.query(
        `INSERT INTO public.orders
         (id, tenant_id, user_id, descricao, valor)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          'aaaaaaaa-0003-4000-8000-000000000003',
          tenantB,
          alice,
          'Tentativa de invasão',
          25
        ]
      ),
      /row-level security policy/
    );
  });
});

test('Alice não pode atualizar pedido de Bob', async () => {
  await executarComo(alice, async client => {
    const result = await client.query(
      `UPDATE public.orders
       SET descricao = 'Tentativa de alteração'
       WHERE id = $1`,
      ['bbbbbbbb-0001-4000-8000-000000000001']
    );

    assert.equal(result.rowCount, 0);
  });
});

test('Alice não pode excluir pedido de Bob', async () => {
  await executarComo(alice, async client => {
    const result = await client.query(
      `DELETE FROM public.orders
       WHERE id = $1`,
      ['bbbbbbbb-0001-4000-8000-000000000001']
    );

    assert.equal(result.rowCount, 0);
  });
});

after(async () => {
  await pool.end();
});
