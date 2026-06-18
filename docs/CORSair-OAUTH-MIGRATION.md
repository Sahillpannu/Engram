# Google OAuth Migration: Manual Exchange → Corsair OAuth

## Problem

The previous flow manually built Google OAuth URLs, exchanged authorization codes
with `oauth2.googleapis.com/token`, and attempted to inject tokens into Corsair
via undocumented credential APIs. That pattern is incompatible with Corsair's
hosted multi-tenant OAuth model.

## Solution

Use Corsair's hosted OAuth API (`plugins.oauth.authorizeUrl`). Corsair:

1. Generates the provider authorization URL
2. Handles the OAuth callback on Corsair infrastructure
3. Exchanges the code and stores encrypted credentials per tenant
4. Handles token refresh automatically

The app only persists Neon `user_integrations` **after** Corsair confirms the
tenant is connected.

## Architecture (after migration)

```
User clicks Connect
       ↓
POST /api/integrations/gmail/connect  (JWT auth → tenantId from email)
       ↓
corsairInstance.tenant(tenantId).plugins.oauth.authorizeUrl(plugin, returnTo)
       ↓
Browser → Google consent → Corsair (token exchange + storage)
       ↓
GET /api/integrations/google/callback  (returnTo handler, no manual token exchange)
       ↓
Verify Corsair probes (gmail + googlecalendar)
       ↓
persistGoogleIntegrations() → Neon user_integrations + users.corsair_tenant_id
       ↓
Redirect to /onboarding?connected=google
```

## Files changed

| File | Change |
|------|--------|
| `lib/corsair-oauth.ts` | **New** — `generateOAuthUrl`, verification, Neon finalize |
| `app/api/integrations/gmail/connect/route.ts` | Rewritten — Corsair `authorizeUrl` |
| `app/api/integrations/google/callback/route.ts` | Rewritten — return handler only (no token exchange) |
| `app/api/integrations/[id]/connect/route.ts` | Gmail/Calendar delegate to Corsair OAuth |
| `lib/user-persistence.ts` | Unchanged — Neon writes after Corsair success |
| `lib/corsair.ts` | Unchanged — tenant provisioning + Neon sync |

## Removed

- Manual `fetch("https://oauth2.googleapis.com/token")`
- Manual `access_token` / `refresh_token` injection
- Corsair credential storage strategy attempts (`credentials.set`, `keys.set_*`)
- Direct Google OAuth URL construction with `GOOGLE_CLIENT_ID` scopes

## Preserved

- Neon `users` table (JWT auth, demo user UUID)
- Neon `tenants` table (`syncNeonTenantForUser` on login)
- `users.corsair_tenant_id` mapping
- JWT authentication (`requirePremiumAccess`)
- Multi-tenant isolation via `getTenantIdFromPayload(email)`

## Environment variables

**Still required:**

- `CORSAIR_DEV_KEY`
- `CORSAIR_INSTANCE_ID`
- `NEXT_PUBLIC_APP_URL` (used for OAuth returnTo URL)
- `NEON_URL`, `JWT_SECRET`

**No longer required for integration connect:**

- `GOOGLE_CLIENT_SECRET` (Corsair holds OAuth app credentials)
- `GOOGLE_CLIENT_ID` / `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (for integration flow)

> `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is still used for **login** via `@react-oauth/google`.

## Corsair instance setup

Ensure Gmail and Google Calendar plugins are installed on your Corsair instance:

```bash
npx tsx scripts/corsair-setup.ts
```

Or via dashboard: plugins `gmail` and `googlecalendar` with `authType: oauth_2`.

Configure OAuth app credentials in Corsair (integration-level):

```typescript
await corsairInstance.plugins.credentials.setRoot("gmail", "client_id", "...")
await corsairInstance.plugins.credentials.setRoot("gmail", "client_secret", "...")
await corsairInstance.plugins.credentials.setRoot("googlecalendar", "client_id", "...")
await corsairInstance.plugins.credentials.setRoot("googlecalendar", "client_secret", "...")
```

Alternatively use `useManaged: true` when upserting plugins if Corsair managed OAuth is enabled.

## Google Cloud Console

Remove the old redirect URI if it pointed directly to your app for manual exchange:

- ~~`https://your-app.com/api/integrations/google/callback`~~ (Google → your app)

Hosted Corsair OAuth uses Corsair's `oauthCallbackUrl` for the Google redirect.
Your app's `/api/integrations/google/callback` is only the **post-OAuth returnTo**
landing page, not a Google OAuth redirect URI.

## Testing checklist

1. Log in (Google or credentials)
2. Open `/onboarding` → Connect Google Account
3. Complete Google consent via Corsair
4. Verify redirect to `?connected=google` (not `?error=...`)
5. Drizzle Studio: `user_integrations` has 2 rows; `users.corsair_tenant_id` set
6. Dashboard Gmail inbox loads via `/api/corsair/gmail`

## Hosted vs self-hosted API mapping

| Self-hosted (`corsair/oauth`) | Hosted (`@corsair-dev/app`) |
|-------------------------------|-----------------------------|
| `generateOAuthUrl(corsair, plugin, { tenantId, redirectUri })` | `tenant(tenantId).plugins.oauth.authorizeUrl(plugin, returnTo)` |
| `processOAuthCallback(corsair, { code, state, redirectUri })` | Handled by Corsair server before `returnTo` redirect |
| Neon `user_integrations` write | `finalizeGoogleWorkspaceConnection()` in app callback |
