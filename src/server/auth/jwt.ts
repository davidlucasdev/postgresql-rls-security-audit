const ISSUER = 'rls-audit-demo';
const AUDIENCE = 'rls-api';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface AccessTokenPayload {
  userId: string;
  tenantId: string;
}

export class AuthenticationError extends Error {
  constructor() {
    super('Invalid access token');
    this.name = 'AuthenticationError';
  }
}

export async function verifyAccessToken(
  token: string
): Promise<AccessTokenPayload> {
  if (
    typeof token !== 'string' ||
    token.length === 0 ||
    token.length > 8192
  ) {
    throw new AuthenticationError();
  }

  const secret = process.env.JWT_SECRET;

  if (!secret || new TextEncoder().encode(secret).length < 32) {
    throw new Error('JWT_SECRET precisa ter pelo menos 32 bytes');
  }

  try {
    const { jwtVerify } = await import('jose');

    const secretKey = new TextEncoder().encode(secret);

    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ['HS256'],
      issuer: ISSUER,
      audience: AUDIENCE,
      clockTolerance: 5
    });

    if (
      typeof payload.sub !== 'string' ||
      !UUID_REGEX.test(payload.sub) ||
      typeof payload.tenant_id !== 'string' ||
      !UUID_REGEX.test(payload.tenant_id)
    ) {
      throw new AuthenticationError();
    }

    return {
      userId: payload.sub,
      tenantId: payload.tenant_id
    };
  } catch {
    throw new AuthenticationError();
  }
}
