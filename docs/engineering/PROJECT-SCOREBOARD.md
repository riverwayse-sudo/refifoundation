# REFI Foundation engineering scoreboard

**Snapshot date:** 28 December 2026 (updated after request-body overlap, operations-handover reconciliation and contact UTF-8 regression expansion)  
**Baseline:** `main` at `12eb22224572e48dd62fb7486728f34c1640c93a`  
**Purpose:** Initial witness-state register. Refresh this file from live repository, CI, provider and deployment evidence before making merge or release decisions.

## 1. Current baseline

| Control | Observed state | Evidence / qualification |
|---|---|---|
| Repository | Accessible; default branch `main` | `riverwayse-sudo/refifoundation` |
| Production baseline | `12eb222` | Main commit inspected |
| Production deployment | Historical Vercel deployment status reported success on the baseline commit; current active runtime not independently verified | Baseline commit status does not establish the current deployment target, environment bindings or operational integrations |
| CI workflow | `verify` runs on pull requests and pushes to `main` | `.github/workflows/ci.yml` |
| Branch protection | Documented as not enabled | Owner action; available GitHub credentials previously lacked administration permission |
| Preview lane | Repository records identify `staging` as the controlled preview lane; current provider configuration not independently rechecked | Confirm active preview deployment and access controls before browser acceptance |
| Cost policy | Free-tier and open-source operation | Do not enable paid services or provider upgrades without owner approval |
| Data boundary | Dedicated REFI Supabase only | Never use Valoria's Supabase project |

## 2. Open pull request register

CI status below is based on the latest observed check-run state for each PR head commit. A passing CI run does not by itself approve merge, staging, production or external-provider readiness.

| PR | Work | CI at snapshot | Outstanding acceptance / dependency | Priority |
|---|---|---|---|---|
| [#63](https://github.com/riverwayse-sudo/refifoundation/pull/63) | Reject malformed UTF-8 in contact requests; test malformed byte sequences and valid Unicode | Passed on `9f647b2` (CI + Cloudflare compatibility) | Code checks pass; contact endpoint remains inactive until mail provider is provisioned and endpoint acceptance is completed | Security hygiene |
| [#62](https://github.com/riverwayse-sudo/refifoundation/pull/62) | Bound game-session request bodies | Passed | Duplicate of the bounded reader and game-session route protection already present in #58; retain one implementation path and do not merge independently | Superseded / duplicate |
| [#61](https://github.com/riverwayse-sudo/refifoundation/pull/61) | Bound fundraiser request bodies | Passed | Duplicate of the bounded reader and fundraiser route protection already present in #58; retain one implementation path and do not merge independently | Superseded / duplicate |
| [#60](https://github.com/riverwayse-sudo/refifoundation/pull/60) | Engineering Constitution | Passed on `efdc6ce` (exact PR head; CI) | Review the hosting-evidence qualification; merge only after checks pass and explicit owner approval | Critical path |
| [#59](https://github.com/riverwayse-sudo/refifoundation/pull/59) | ESPN Match Centre feed | Passed | Confirm applicable reuse terms; independently verify Nigerian league endpoint availability; test partial-provider failure and stale states | Risk control |
| [#58](https://github.com/riverwayse-sudo/refifoundation/pull/58) | NGN/USD donations and fundraisers; verified USD webhook persistence/replay, campaign-currency mismatch, and malformed signed webhook-shape coverage | Passed on `0b2f441` (CI + Cloudflare compatibility) | Confirm Paystack approval and USD settlement eligibility; owner applies migration `0005`; complete provider-backed acceptance before enabling live USD. #61/#62 overlap with request-body protections in this PR and must be reconciled before merge | Mission and funding path |
| [#57](https://github.com/riverwayse-sudo/refifoundation/pull/57) | Design engineering framework | Passed | Complete browser-based visual acceptance at documented responsive widths | Mission and funding path |
| [#56](https://github.com/riverwayse-sudo/refifoundation/pull/56) | Play for Impact artwork and previews | Passed | Review actual rendered artwork, alt text and feature panels in the controlled preview | Mission and funding path |
| [#55](https://github.com/riverwayse-sudo/refifoundation/pull/55) | Operations handover reconciliation | Passed | Its provisioning-checklist change is superseded by the newer NGN/USD and migration guidance in #58; the separate owner-handover annotation still needs a current-evidence review before reuse | Documentation reconciliation |
| [#54](https://github.com/riverwayse-sudo/refifoundation/pull/54) | Match Centre mobile controls | Passed | Browser acceptance at narrow mobile widths | Critical path |
| [#53](https://github.com/riverwayse-sudo/refifoundation/pull/53) | Operations handover verification | Passed | Older completion-checklist snapshot is superseded by #58; owner-handover text must be rechecked against current provider and deployment evidence before it is treated as authoritative | Documentation reconciliation |
| [#52](https://github.com/riverwayse-sudo/refifoundation/pull/52) | Game session token race fix | Cloudflare compatibility passed on `b007b84`; CI reached the game-regression stage after lint, type check, CMS/contact tests, build, sitemap, live-feed and donation-integrity checks passed; final game-regression result pending | New tests cover abort during response-body parsing, signal propagation, primitive responses and non-2xx responses. End-to-end browser acceptance remains NOT VERIFIED | Risk control |
| [#21](https://github.com/riverwayse-sudo/refifoundation/pull/21) | Official logo integration | Not certified in this snapshot | Draft PR; obtain visual approval or original asset before merge | Deferred |

## 3. Verified CI scope

The current `verify` workflow includes:

- Dependency installation from the committed lockfile.
- Lint and TypeScript checks.
- CMS unit tests and PostgreSQL row-level security tests.
- Contact endpoint, navigation and dropdown checks.
- Production build and sitemap verification.
- Mock-based live-feed safeguards.
- Donation integrity verification.
- Game verification.

The workflow is useful evidence of automated checks. It does not replace browser acceptance, live-provider approval, owner-side provisioning or production verification.

## 4. Known release controls and risks

1. Do not merge a PR solely because its CI checks pass.
2. Do not apply Supabase migrations without confirming the dedicated REFI project, migration order, backup and recovery plan.
3. Do not activate USD donations until Paystack confirms the Foundation's eligibility and settlement setup.
4. Do not treat ESPN endpoint reachability as a service-level guarantee or proof of reuse permission.
5. Do not persist or rank client-submitted game scores without a valid server-issued session.
6. Do not report donation or fundraiser totals from unavailable storage as zero.
7. Do not publish unverified impact figures.
8. Do not deploy to production without explicit owner approval.
9. Branch protection remains an owner action until repository settings confirm it is enabled.

## 5. Next execution order

1. PR #60 exact-head CI passed on `efdc6ce`; complete the documentation review and obtain explicit owner approval before any merge.
2. Keep #61 and #62 out of the merge path: their bounded-reader protections are already implemented and tested in #58. Do not merge duplicate changes independently. PR #58 also has regression coverage for signed JSON `null` and array webhook bodies.
3. Complete CI verification for PR #63's malformed UTF-8 and valid Unicode regression cases; keep contact service activation separate from code readiness.
4. Keep #53/#55 out of the release path until their overlapping checklists and historical owner-handover statements are reconciled against the current #58 provisioning record; do not treat either historical snapshot as current evidence.
5. PR #52 adds regression coverage for cancellation before response, cancellation during response-body parsing, abort-signal propagation, valid current-session acceptance, malformed/primitive response rejection and non-2xx responses. Await CI on `b007b84`, then complete browser acceptance against current `main`, including delayed session response followed by restart; separately verify #54 at narrow mobile widths.
6. Complete browser acceptance for the design and Play for Impact work (#57 and #56).
7. Resolve the external provider and owner prerequisites for donations (#58) and Match Centre (#59).
8. Refresh this scoreboard with exact commit, CI, preview, provider and owner-approval evidence before each merge or release decision.

## 6. Evidence discipline

This is a point-in-time repository and CI snapshot. It is not a production certification, a payment certification, a provider contract review or a confirmation that every feature is operational. Update each row when new evidence is available. If evidence is missing, record **NOT VERIFIED** rather than assuming success.
