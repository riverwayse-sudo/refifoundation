# Provisioning checklist

This page lists what must exist before each integration becomes operational. The
application is built to run without these values. When a value is missing, the
affected route answers with an honest refusal instead of a fabricated success.
That behaviour is deliberate: do not replace it with a placeholder.

Read the whole page before you start. Some checks must pass before you enter the
next value.

## 1. Order of work

1. Confirm the owner-approved REFI Supabase project and apply the migrations.
2. Set the Supabase values in the confirmed deployment runtime.
3. Create the editor account.
4. Set the Brevo values and send a test enquiry.
5. Confirm Paystack has approved the Foundation's nonprofit donation/fundraising model and enabled international payments and USD charging. Nonprofits receive additional review; Paystack lists crowdfunding businesses among categories that cannot accept international payments. Do not assume campaign fundraising is automatically eligible.
6. Set the Paystack **test** values and run both NGN and USD payment acceptance tests.
7. Set the API-Football value and confirm the live feed.
8. Replace test payment values with live values only after both currency tests pass and the live deployment runtime is confirmed.

Do not set a live payment key before both NGN and USD test-mode acceptance tests pass and Paystack has approved the account for the intended transaction type.

## 2. Environment variables

Set these in the confirmed production runtime. For Cloudflare Workers, use the Worker environment variables and encrypted secrets for the matching environment. Use separate Preview and Production bindings where the deployment supports them. Do not assume the Vercel scopes below are active merely because `vercel.json` exists.

| Variable | Scope | Needed by | Notes |
| --- | --- | --- | --- |
| `SUPABASE_URL` | Production, Preview | CMS, donations, scores | `https://<project-ref>.supabase.co` |
| `SUPABASE_ANON_KEY` | Production, Preview, Build | Public content reads | Shipped to the browser. Row level security limits what it can read |
| `SUPABASE_SERVICE_ROLE_KEY` | Production, Preview | CMS writes, donations, scores | Server only. Never add a `NEXT_PUBLIC_` prefix |
| `PAYSTACK_SECRET_KEY` | Production, Preview | Donations | `sk_live_…` in Production, `sk_test_…` in Preview. Server only. USD charging must be enabled on the Paystack account |
| `PAYSTACK_API_BASE` | Optional | Donations | Test hook for a mock provider. Leave unset in Production |
| `SCORE_SESSION_SECRET` | Production, Preview | Game scores | At least 32 random bytes, base64 or hex. Server only. Without it, scores stay local to the device |
| `BREVO_API_KEY` | Production | Contact form | Server only |
| `BREVO_SENDER_EMAIL` | Production | Contact form | Must be a verified sender in Brevo |
| `BREVO_SENDER_NAME` | Production | Contact form | Display name on the email |
| `REFI_CONTACT_EMAIL` | Production | Contact form | Where enquiries are delivered |
| `API_FOOTBALL_KEY` | Production | Match Centre | Free plan. Server only |
| `LIVE_SCORE_DAILY_BUDGET` | Production | Match Centre | Requests per day the plan allows. Set it to the plan value, not a guess |
| `FOOTBALL_REFRESH_SECONDS` | Optional | Match Centre | Cache lifetime. Defaults to 120 |
| `FOOTBALL_API_BASE` | Optional | Match Centre | Test hook for a mock provider. Leave unset in Production |
| `CRON_SECRET` | Production | CMS keep-alive, games sweep | The configured scheduler must send `Authorization: Bearer <CRON_SECRET>`; `vercel.json` alone does not prove a Vercel cron is active |

`NEXT_PUBLIC_SITE_URL` is not read. Canonical URLs come from a constant in
`src/lib/site.ts`. Do not add it back: a deployment alias once leaked into the
canonical tag and into `X-Robots-Tag`.

The repository's Cloudflare workflow runs `vinext check`; it does not deploy the
application or provision Worker bindings. The presence of `vercel.json` is also
not proof that Vercel is the current production runtime. Verify the live
production deployment and its secret bindings before recording operational status.

## 3. Keep test and production apart

| Concern | Test | Production |
| --- | --- | --- |
| Supabase | Owner-approved Preview project, if configured | Owner-confirmed REFI production project |
| Paystack | `sk_test_…` in the Preview scope | `sk_live_…` in the Production scope |
| API-Football | Same key, lower `LIVE_SCORE_DAILY_BUDGET` | Same key, plan budget |
| Brevo | Same key, `REFI_CONTACT_EMAIL` set to an internal inbox | The public inbox |

Do not create, delete, merge or repurpose Supabase projects without the owner's
explicit approval. Confirm which existing project is the dedicated REFI
production database and which project, if any, is approved for Preview. A test
donation must never reach the production donations table. Existing fundraisers
default to NGN. New fundraisers can select NGN or USD; campaign totals include
only confirmed donations in the campaign currency. NGN and USD are never
combined or converted using an estimated exchange rate.

For Nigeria-based businesses, Paystack documents NGN and USD charging. USD payouts
require an approved Zenith Bank USD domiciliary account. Without USD settlement
configured, international customers may still pay in NGN using their card issuer's
currency conversion. Confirm the Foundation's nonprofit and campaign-fundraising
model is approved by Paystack before enabling live international payments.

## 4. Supabase

1. Confirm the existing REFI project reference and owner approval. Do not create,
   delete or repurpose a project as part of this checklist. Confirm its region.
2. Apply the migrations in order in the SQL editor:

   1. `supabase/migrations/0001_donations.sql`
   2. `supabase/migrations/0002_game_scores.sql`
   3. `supabase/migrations/0003_cms_schema.sql`
   4. `supabase/migrations/0004_fundraisers.sql`
   5. `supabase/migrations/0005_fundraiser_currency.sql`

3. Verify that the `media` storage bucket exists and is public for reads. Migration
   `0003_cms_schema.sql` creates it; do not create a duplicate. Uploads go through
   the service role.
4. Create the editor account in **Authentication → Users**. Do not enable public
   sign-up: the CMS has no registration route on purpose.
5. Confirm row level security is on for every table:

```sql
select relname, relrowsecurity from pg_class
where relnamespace = 'public'::regnamespace and relkind = 'r';
```

Every row must show `t`. The donations, scores and fundraiser tables must have no
policy; only the service role reaches them. Confirm the intended database project
before running any migration.

## 5. Verification commands

Run these after you set the values. Replace the host with the deployment you are
testing. Production is `https://www.refifoundation.com`.

```bash
# CMS session route must refuse an anonymous read.
curl -s -o /dev/null -w '%{http_code}\n' \
  'https://www.refifoundation.com/api/cms/content?collection=stories'
# Expect: 401

# Contact form must accept a real enquiry, then deliver it.
curl -s -X POST https://www.refifoundation.com/api/contact \
  -H 'content-type: application/json' \
  -d '{"name":"Provisioning check","email":"you@example.com","message":"Provisioning test 1."}'
# Expect: 200 with {"ok":true}. Check the inbox. A 503 means Brevo is unset.

# Live feed must return data, not the not-configured message.
curl -s 'https://www.refifoundation.com/api/matches/live' | head -c 200
# Expect: "configured":true

# NGN payment initialization (amount is in kobo).
curl -s -X POST https://www.refifoundation.com/api/paystack/initialize \
  -H 'content-type: application/json' \
  -d '{"email":"you@example.com","amount":500000,"currency":"NGN"}'
# Expect in test mode: authorizationUrl and currency NGN.

# USD payment initialization (amount is in cents; requires USD enabled on Paystack).
curl -s -X POST https://www.refifoundation.com/api/paystack/initialize \
  -H 'content-type: application/json' \
  -d '{"email":"you@example.com","amount":500,"currency":"USD"}'
# Expect in test mode: authorizationUrl and currency USD when the account is enabled.
# With no key: 503 {"error":"Payments are not configured yet."}

# Score sessions must be issued when the secret is set.
curl -s -X POST https://www.refifoundation.com/api/games/session \
  -H 'content-type: application/json' -d '{"game":"memory-match"}'
# Expect: {"configured":true,"token":"...","expiresAt":"..."}
```

## 6. Acceptance tests that must pass before launch

| Test | Pass condition |
| --- | --- |
| CMS create, publish, unpublish | A published story shows on `/stories`; an unpublished one returns 404 |
| CMS scheduled story | A story dated tomorrow is absent from `/stories` and from `sitemap.xml` |
| Contact delivery | The inbox receives the message; the API reports success only when Brevo accepted it |
| Donation, NGN test mode | Paystack test card completes; the webhook records one NGN row; the NGN total rises by the paid amount |
| Donation, USD test mode | Paystack test card completes when USD is enabled; the webhook records one USD row; the USD total rises by the paid amount |
| Duplicate webhook | Replaying the same event leaves the total unchanged |
| Wrong amount | A verified payment whose amount differs from the expected amount is refused |
| Fundraiser attribution | A donation made from a fundraiser page credits that fundraiser only and uses its configured currency |
| Currency isolation | NGN donations never change USD campaign totals, and USD donations never change NGN campaign totals |
| Score submission | A round started from `/play` appears on `/leaderboard`; a replayed submission does not create a second row |
| Match Centre | A live fixture shows live; a finished fixture does not show as live |

Record the result of each test with the date and the deployment URL. Do not mark
an integration operational until its row passes.

## 7. Rollback

Every integration fails closed. To withdraw one, remove or disable its secret
in the confirmed deployment runtime and redeploy through the approved release
pipeline. The site keeps serving from committed JSON content. It reports the
withdrawn integration as unavailable. Do not delete the Supabase tables while
they hold donation records.
