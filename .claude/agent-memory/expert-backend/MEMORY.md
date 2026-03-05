# Expert Backend - Project Memory

## Project: 발주잇 (Baljuit)

### Stack
- Next.js 15 App Router + TypeScript + React 19
- Drizzle ORM + PostgreSQL (Neon) - neon-http driver
- Auth.js v5 (NextAuth) - not yet integrated (TODO)
- Vitest for unit testing

### Key Paths
- DB schema: `/Users/ohlollyday/Documents/dev/orders/src/lib/db/schema.ts`
- Inthemarket integration: `/Users/ohlollyday/Documents/dev/orders/src/lib/integrations/inthemarket/`
- Crypto utils: `/Users/ohlollyday/Documents/dev/orders/src/lib/crypto/credentials.ts`
- API routes: `/Users/ohlollyday/Documents/dev/orders/src/app/api/`

### Architecture Decisions
- AES-256-GCM used for credential encryption (CREDENTIAL_ENCRYPTION_KEY = 64-char hex)
- `invalidateSession` returns `void` (not Promise<void>) - synchronous Map deletion
- Auth is TODO: currently using `x-user-id` header as placeholder
- Inthemarket product upsert uses placeholder UUID `00000000-0000-0000-0000-000000000000` for productId (requires manual mapping)
- Cron job at `/api/cron/inthemarket-sync` uses Vercel cron (every 30 min)

### Env Vars Required
- `DATABASE_URL` - Neon PostgreSQL connection string
- `CREDENTIAL_ENCRYPTION_KEY` - 64-char hex (32 bytes)
- `CRON_SECRET` - Bearer token for cron auth
- `AUTH_SECRET` / `AUTH_URL` - Auth.js (not yet wired)
