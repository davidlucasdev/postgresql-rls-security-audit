# Identity Spoofing - Security Finding

## Finding
The auth.uid() simulation trusts a PostgreSQL session setting.

## Evidence
The rls_app role successfully executed set_config()
on request.jwt.claim.sub and changed the identity
to Bob's UUID.

## Impact
If an untrusted actor can execute arbitrary SQL
under this role, they may impersonate another user
and bypass the intended identity-based RLS isolation.

## Root Cause
The local auth.uid() function reads a session
configuration value without independently verifying
the authenticity of the identity.

## Scope
This finding concerns the local demonstration.
It does not establish that Supabase JWT validation
can be bypassed.

## Recommendation
Use a trusted authentication boundary.
Do not expose database credentials or unrestricted
SQL execution to untrusted clients.
Validate JWT signatures and claims in a trusted
authentication layer.

## Status
Reproduced and documented.
Remediation pending.
