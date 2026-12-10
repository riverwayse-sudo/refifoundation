# Completion checklist

This page records the state of each area of the REFI platform. It separates two
things that are easy to confuse:

- **Deployed**: the code is on production and answers requests.
- **Operational**: a real user or donor can complete the task against the live
  service, and the result was verified.

An area can be deployed and not operational. That is the normal state while a
credential or a migration is missing. The route answers with a refusal, and the
refusal is correct.

Last updated: 2026-12-10. Update the date when you change a row.

## State of each area

| Area | State | Evidence | What is missing |
| --- | --- | --- | --- |
| Public pages and navigation | **Operational** | Every route returns 200 with the correct canonical host; mobile navigation works below 800px | None |
| Stories, projects, events, impact | **Operational** | Rendered from committed JSON; listing and detail pages work | None |
| Scheduled publishing from JSON | **Operational** | A story dated in the future is absent from the listing and from `sitemap.xml` | None |
| SEO, canonicals, sitemap | **Operational** | `npm run verify:sitemap` passes; 20 URLs; non-canonical hosts are noindexed | None |
| Contact form | **Deployed, inactive** | `POST /api/contact` answers 503 and names the fallback mailbox | `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `REFI_CONTACT_EMAIL`, `BREVO_SENDER_NAME` |
| CMS (Supabase) | **Deployed, inactive** | `/admin` loads; `/api/cms/content` answers 401; sign-in reports that Supabase is not provisioned | Supabase project, `0003_cms_schema.sql`, `SUPABASE_*` values, one editor account |
| Donations (Paystack) | **Deployed, inactive** | NGN/USD initialization, amount/currency verification, webhook signature checks and idempotent recording are covered by automated tests; live payment acceptance has not been exercised | `PAYSTACK_SECRET_KEY`, migrations `0001_donations.sql` and `0005_fundraiser_currency.sql`, provider approval for the Foundation's fundraising model and USD charging |
| Fundraise campaigns | **Deployed, inactive** | NGN/USD campaign currency is validated and enforced at checkout; totals and leaderboards remain separated by currency | `0004_fundraisers.sql`, `0005_fundraiser_currency.sql`, the confirmed Supabase project and Paystack test acceptance |
| Game scores and leaderboard | **Deployed, inactive** | `/api/games/session` answers 503 `configured:false`; `/api/scores` validates and refuses to store; `/leaderboard` states that rankings are not enabled | `SCORE_SESSION_SECRET` (32+ chars), `0002_game_scores.sql` |
| Match Centre | **Deployed, inactive** | `/api/matches/live` answers 503 `configured:false`; `/matches` shows the unavailable message | `API_FOOTBALL_KEY`, `LIVE_SCORE_DAILY_BUDGET` |
| CI (`verify`) | **Operational** | Install from the lockfile, lint, type check, build, sitemap, live feed, donations, games and contact checks pass on every PR | Branch protection is not enabled; this is an owner action |
| Accessibility | **Operational (tested, not certified)** | One `h1` per page, `lang="en"`, every image has `alt`, labelled form fields, visible focus | No formal WCAG 2.2 AA audit has been done. Do not claim compliance |
| Performance | **Operational** | Pages are static or ISR; no client component on a content page; page weight is under 50 KB of HTML | None |

## Owner actions, in order

1. Confirm the dedicated REFI Supabase project with the owner. Apply migrations
   `0001` through `0005` in order. Confirm the `media` bucket and create one editor account.
2. Set `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` in
   the confirmed deployment runtime's Production and Preview environments. Keep
   the service-role key server-only.
3. Set `SCORE_SESSION_SECRET` to at least 32 random characters.
4. Set the four Brevo values. Send one test enquiry and confirm it arrives.
5. Obtain written Paystack approval for the Foundation's nonprofit and campaign
   fundraising model, including international and USD charging. Set the test key
   in the approved Preview environment and run the NGN and USD acceptance tests
   in `docs/operations/provisioning-checklist.md`.
6. Set the **live** Paystack key in Production only after provider approval, both
   currency acceptance tests, and the required USD settlement arrangement are confirmed.
7. Set `API_FOOTBALL_KEY` and `LIVE_SCORE_DAILY_BUDGET` to the plan values.
8. Confirm the scheduled-task runtime and configure `CRON_SECRET` only where
   the deployed scheduler invokes the protected cron routes. Do not assume a
   Vercel cron configuration is active on Cloudflare.
9. Enable branch protection or a repository ruleset on `main`, requiring the
   `verify` CI job before merge. The Cloudflare compatibility workflow is
   path-filtered and must be checked on application/runtime changes; it should
   not be a required check on documentation-only changes unless its trigger is
   changed to run on every pull request. This needs
   repository administration permission.
10. Approve or reject the logo in PR #21. Do not recreate the mark.

## What this programme changed

| Change | Why | PR |
| --- | --- | --- |
| `docs/operations/provisioning-checklist.md` | A checklist that turns each refusal into a working integration | #45 |
| Server-issued game sessions, persistent scores, real leaderboard | A score from a browser is a claim; a signed session and a server-measured duration bound the claim, and the store accepts each round once | #46 |
| Play for Impact campaigns with donation attribution | Fundraising needs a campaign total that is a sum of confirmed payments, not a figure typed by anyone | #47 |
| NGN/USD donation and campaign support | Supports currency-specific amounts, verification, campaign goals and isolated totals; requires migration 0005 and provider approval before live use | #58 |
| This checklist and the AGENTS.md update | Records deployed versus operational so "merged" is not read as "working" | #48 |

## Remaining risks

| Risk | Level | Note |
| --- | --- | --- |
| No production credentials, so no integration has been exercised live | **High** | Every acceptance row above is unverified against the real provider until the owner completes the actions |
| Campaign creation is open to the public | **High** | The in-memory rate limiter is per serverless instance and resets on cold starts. It is not a distributed abuse boundary. There is no moderation queue; the owner hides a campaign with `status = 'hidden'`. Add an edge-level rate limit and decide whether campaign approval is required before live fundraising. |
| Game scores bound a claim, not honesty | **Medium** | The server knows when a round started and which game it was. A determined client can still submit a score inside the bounds |
| Donation totals depend on webhook delivery | **Medium** | A missed webhook leaves a paid donation unrecorded until Paystack resends. Reconcile references in the Paystack dashboard |
| No branch protection | **High** | A direct push to `main` would skip `verify`; repository administration is required to enforce the gate |
| Contact form has no CAPTCHA | **Low** | Rate limited server-side; the recipient mailbox is the backstop |
