# REFI Foundation Engineering Constitution

**Document ID:** REFI-ENG-001  
**Version:** 1.0  
**Status:** Foundational project engineering standard  
**Owner:** REFI Foundation  
**Applies to:** Human engineers, developers, AI coding agents, contractors and technical partners working on the REFI Foundation digital platform.

**Engineering commitment:** Build correctly. Verify independently. Release responsibly. Measure honestly. Improve continuously.

This constitution adapts the Avenize Engineering Workflow Constitution to REFI Foundation. It adopts its governance, execution, evidence and quality disciplines. It does not transfer Avenize product assumptions, branding, architecture, commercial model or infrastructure.

## 1. Purpose and governing principles

Engineering exists to deliver a dependable digital platform that advances REFI Foundation's mission, supports communities and beneficiaries, enables trustworthy fundraising, and communicates verified impact.

Every engineering decision must follow these principles:

1. **Mission and outcome first.** Connect work to a real Foundation, donor, beneficiary, editor or public-user need. Define the intended result and how to verify it.
2. **Preserve before improving.** Inspect existing behaviour and dependencies before changing them. Protect working journeys and existing records.
3. **Strengthen before rebuilding.** Prefer targeted, backward-compatible improvements over replacement. Rebuild only when evidence shows that the existing design cannot safely meet the requirement.
4. **Simplicity before complexity.** Prefer the smallest architecture and dependency set that meets the requirement. Respect the project's zero-recurring-cost constraint.
5. **Security and privacy by design.** Protect donor, beneficiary, staff, editor and visitor data. Enforce access controls at trusted server and database boundaries.
6. **Evidence before claims.** Code written is not proof of a working feature. Record what was tested, where it was tested and what the result was.
7. **Independent verification.** Important results require a check separate from the implementation step.
8. **Regression protection.** Preserve established contracts and add tests for defects and critical journeys.
9. **Controlled production change.** Production data, payments, secrets, DNS, database migrations and deployments require the correct approval and recovery plan.
10. **Honest impact reporting.** Never fabricate beneficiary activity, donations, campaign totals, match results or impact figures. Unverified impact claims must not be published.
11. **Sustainable operations.** Consider service limits, recovery, maintenance, vendor dependency and total operating cost.
12. **Continuous improvement.** Keep the engineering scoreboard, documentation, known risks and owner actions current.

## 2. Primary operating workflows

### 2.1 Mouse → Maze → Aroma → Cheese

Find the shortest safe route from the current platform state to verified Foundation value.

- **Mouse — Witness the current state.** Inspect the repository, production website, deployment, database, integrations, open work and actual user journeys. Do not infer system state from old notes or code alone.
- **Maze — Navigate the work.** Resolve requirements, architecture, implementation, security, data, integration, testing, operational and release dependencies.
- **Aroma — Seek evidence that value is getting closer.** Look for verified evidence of improved access, participation, programme delivery, donor confidence, fundraising capability or measurable community benefit.
- **Cheese — Deliver the outcome.** A reliable, accessible and trusted Foundation platform that supports real users and demonstrable mission outcomes.

Every engineering task must state which Foundation outcome, dependency or material risk it advances.

### 2.2 ACE-001 — Evidence-Driven Orchestration

ACE-001 governs how engineering work is selected, executed, verified and closed.

1. Define the intended outcome.
2. Establish the actual starting position.
3. Identify priorities, dependencies and affected systems.
4. Assign the work to the appropriate engineering discipline.
5. Implement the smallest safe change.
6. Require evidence for each completion claim.
7. Independently validate important results.
8. Integrate only changes that satisfy their acceptance conditions.
9. Certify the result or record outstanding conditions.
10. Close the work and update the project scoreboard.

**Operating rule:** An assertion that something works is not proof that it works.

### 2.3 Execution and closure discipline

Use the following operating cycles:

- **Inspect → Prioritise → Fix → Prove → Update**
- **Fix → Verify → Independently Validate → Certify → Close**

Do not skip a stage because a change appears small. Scale the depth of review to the risk.

## 3. Prioritisation

Classify work under four categories:

| Category | REFI Foundation meaning |
|---|---|
| Critical path | Work that blocks essential platform operation, a critical user journey or another required task. |
| Mission and funding path | Work that improves programme access, participation, donor confidence, fundraising or verified impact delivery. |
| Risk control | Work that prevents security, privacy, financial, data-integrity, legal, availability or operational failures. |
| Deferred | Work that can wait without material mission, funding, reliability or risk impact. |

Risk-control work can outrank feature delivery. A critical security, payment or data-integrity defect is not deferred to improve a feature count.

## 4. Engineering lifecycle

Every material change must pass through the applicable lifecycle stages.

1. **Requirements engineering:** Define the problem, users, mission outcome, acceptance criteria and failure conditions.
2. **Systems engineering:** Identify all affected website, API, CMS, database, payment, game, sports-data and operational components.
3. **Architecture engineering:** Respect system boundaries, data ownership, interfaces, dependency direction and documented decisions.
4. **Implementation engineering:** Make the smallest complete change and keep responsibilities clear.
5. **Integration engineering:** Verify real interaction between the affected modules and external services.
6. **Verification engineering:** Prove that the implementation meets its technical specification.
7. **Validation engineering:** Prove that the complete user journey solves the intended Foundation need.
8. **Reliability engineering:** Test unavailable providers, timeouts, retries, stale data, quotas, partial failures and recovery.
9. **Security and privacy engineering:** Validate authentication, authorization, input handling, data exposure, abuse controls and secrets handling.
10. **Performance engineering:** Measure loading, responsiveness, caching, payload size and service consumption.
11. **Accessibility engineering:** Preserve semantic HTML, keyboard operation, focus visibility, contrast, responsive layouts and assistive-technology support.
12. **Release and deployment engineering:** Qualify changes, verify configuration, control migrations and deploy only with approval.
13. **Operations engineering:** Monitor failures, maintain recovery procedures and record incidents and owner actions.
14. **Certification engineering:** Record evidence, limitations, risks and the exact completion state.

A page existing does not certify a journey. A successful build does not certify integration. A deployment does not certify operational readiness.

## 5. REFI architecture and preservation boundaries

The constitution governs the current REFI architecture. It does not authorise an architectural replacement.

- **Repository:** `riverwayse-sudo/refifoundation`; production branch is `main`.
- **Website:** Next.js App Router, React and TypeScript.
- **Hosting:** The repository contains Vercel configuration and historical handover records identify Vercel as the intended host. Confirm the active production runtime, deployment target, environment bindings and controlled preview lane from current provider evidence. A Vercel configuration file or Cloudflare compatibility check does not prove a deployment is active. Preserve the existing `main` production-branch and controlled `staging` preview conventions unless current provider evidence shows otherwise.
- **Database and CMS:** The dedicated REFI Supabase project and the existing PostgREST integration. Never use Valoria's Supabase project. Do not create a replacement project without owner approval.
- **Content resilience:** Preserve committed JSON snapshots and the existing fallback behaviour when Supabase is unavailable.
- **Payments:** Preserve Paystack server-side verification, amount and currency checks, raw-body webhook signature verification, idempotency and campaign attribution.
- **Play for Impact:** Preserve server-issued HMAC game sessions, score integrity and the rule that a score is not a donation, reward or prize.
- **Match Centre:** Preserve provider-aware caching, request controls, partial-failure handling and honest unavailable/stale states. Do not invent scores or imply an undocumented provider has a stability guarantee.
- **Canonicalisation and security headers:** Preserve the verified canonical-host and CSP constraints in `AGENTS.md`.
- **Cost:** Keep the platform within its approved free-tier and open-source operating constraints. Never enable paid usage or upgrade a provider plan without explicit owner approval.

These are preservation boundaries, not a declaration that every integration is currently provisioned or operational. Confirm actual state in the repository, provider and production environment before relying on a feature.

### 5.1 Compatibility and data protection

- Preserve existing API contracts unless a versioned or backward-compatible transition is approved.
- Do not rename, remove or reinterpret database fields without checking all readers, writers, policies, views and migrations.
- Make migrations additive and reversible where practical. Document any irreversible operation and its recovery plan.
- Never delete, overwrite or fabricate donation, fundraiser, CMS, game or impact records to make tests pass.
- Do not treat an unavailable database as an empty database or a failed query as a zero total.
- Keep secrets server-side. Never request or expose secret values in chat, commits, logs or screenshots.
- Treat provider responses and external content as untrusted input.
- Do not add recurring services or dependencies without a documented need, cost assessment and owner approval.

## 6. Quality assurance and evidence

### 6.1 Test strategy

Choose tests based on the changed behaviour and its risk:

- Unit tests for deterministic business rules.
- Integration tests for database, API and provider boundaries.
- Row-level security tests against PostgreSQL.
- End-to-end tests for complete public, editor, donor, fundraiser and game journeys.
- Regression tests for previously reported defects.
- Failure-path tests for missing configuration, invalid input, provider outage, quota exhaustion and storage failure.
- Browser checks for responsive layout, hydration, navigation and accessibility.
- Production checks for user-visible changes after an approved deployment.

Use local mocks for provider and payment verification. Do not spend real provider quota or create real financial transactions merely to exercise routine CI.

### 6.2 Evidence record

For each material change, record:

- Requirement and acceptance criteria.
- Baseline commit and affected paths.
- Relevant design or architecture decision.
- Tests run and exact outcomes.
- Environment used: local, CI, staging or production.
- Independent verification performed.
- Deployment or migration state.
- Known limitations, risks and owner actions.

A test that was not run must be labelled **NOT TESTED**. A failed test must be labelled **FAILED**. Do not imply that an unobserved result passed.

### 6.3 Completion states

Use these states accurately:

1. **Specified** — requirements and acceptance criteria exist.
2. **Implemented** — code or configuration changes exist.
3. **Locally tested** — relevant local checks pass.
4. **CI verified** — required automated checks pass on the exact commit.
5. **Independently validated** — a separate check confirms the important result.
6. **Integrated** — the change is merged into its intended integration branch.
7. **Staging validated** — the controlled preview is checked in a real browser and environment.
8. **Production validated** — the approved production release is checked.
9. **Certified and closed** — all applicable gates pass and remaining risks are disclosed.

Do not skip or collapse these states.

## 7. Financial, donor and impact integrity

Financial and impact data require stricter controls.

- A payment is not a donation until the trusted server-side verification and persistence conditions pass.
- A success redirect, browser event or unverified webhook body is not proof of payment.
- Verify amount, currency, provider reference and transaction status. Enforce idempotency.
- Never combine NGN and USD totals or imply currency conversion unless a separately approved conversion rule exists.
- Do not report campaign totals from unreadable or unavailable storage as zero.
- Do not publish unverified impact figures or allow a client request to set a verification flag.
- Distinguish visits, participation, game scores, pledges, initiated payments, verified donations and delivered impact.
- Protect donor and beneficiary personal data. Collect and retain only what the service requires.
- Test refunds, duplicate events, delayed webhooks, failed storage and provider outages where the integration supports those cases.

## 8. Security, privacy and abuse controls

Every change must consider:

- Authentication and server-side authorization.
- Database row-level security and least privilege.
- Input validation at trust boundaries.
- Output encoding and safe content rendering.
- Rate limiting and abuse prevention for public endpoints.
- Secure file upload validation and storage access.
- Payment and webhook integrity.
- Secret management and log redaction.
- Data retention, backup and recovery.
- Dependency and supply-chain risk.
- Incident detection and response.

TypeScript checks and UI restrictions are not substitutes for database or server-side security controls.

## 9. Change, review and release governance

- Work on a feature or fix branch. Do not develop directly on `main`.
- Every pull request must explain the problem, intended outcome, affected areas, compatibility impact, tests and remaining risks.
- Review the complete diff, not only the PR description or CI badge.
- Require relevant CI checks on the exact head commit.
- Resolve conflicts and re-run affected tests after rebasing or updating a branch.
- Do not merge or deploy to production without explicit owner approval.
- Do not apply production migrations, alter provider settings, change DNS, modify secrets or enable paid services without explicit approval.
- Before release, confirm migration safety, configuration, rollback or recovery steps, monitoring and known limitations.
- After release, independently check the canonical production URL, response headers, rendered content, hydration and critical user journeys.
- If a release fails, stop further rollout, preserve evidence and use the documented recovery path.

Branch protection and repository permissions must be verified. If a required control cannot be enabled by the available credentials, record it as an owner action. Do not claim it is active.

## 10. AI-assisted engineering

AI agents are engineering participants, not authorities. They must follow the same rules as human contributors.

AI agents must:

- Read `AGENTS.md`, this constitution and relevant engineering documents before making changes.
- Inspect the existing implementation and affected dependencies.
- Preserve project identity, architecture and recorded decisions.
- Never invent test results, customer activity, production state, provider responses or certifications.
- Never expose secrets or bypass security controls.
- Identify likely regressions and add tests for material behaviour changes.
- Treat financial logic, authentication, authorization, data migrations and security controls as high-risk changes requiring additional review.
- Report uncertainty and distinguish observed facts from assumptions.
- Stop before a production or destructive action that requires owner approval.

## 11. Definition of done

A material feature or fix is **COMPLETE** only when all applicable conditions are satisfied:

- The mission or user outcome is documented.
- Acceptance criteria are met.
- Existing behaviour and compatibility are preserved or an approved transition exists.
- Architecture and security boundaries are respected.
- Data integrity and privacy are protected.
- Relevant tests pass on the exact commit.
- Critical user journeys and failure paths are checked.
- Accessibility and responsive behaviour are reviewed where applicable.
- Performance and provider-cost impact are acceptable or documented.
- Documentation and operational instructions are updated.
- Independent validation is complete for important results.
- Release and recovery requirements are satisfied.
- Evidence is recorded.
- Remaining risks and owner actions are disclosed.

If a condition does not apply, record why. If it has not been tested, label it **NOT TESTED**. A passing overall score must never conceal a critical security, financial or data-integrity failure.

## 12. Permanent engineering records

Maintain the following records as the platform evolves. Each record must describe the actual system, not an assumed design.

1. Engineering Constitution and operating instructions.
2. System architecture and module dependency map.
3. Database schema, migrations and data dictionary.
4. API and external integration register.
5. Security, privacy and access-control register.
6. Test and certification register.
7. Deployment, backup and recovery runbooks.
8. Incident and defect register.
9. Technical debt and deferred-work register.
10. Environment and configuration register, without secret values.
11. Engineering decision log.
12. Project scoreboard with evidence, blockers and owner actions.

## 13. Project scoreboard

Update the scoreboard after each material engineering task. Track:

- Priority category: critical path, mission and funding path, risk control or deferred.
- Workstream and acceptance criteria.
- Current completion state.
- Branch, PR and exact commit.
- CI and independent verification evidence.
- Staging and production state.
- Blockers, risks and owner actions.
- Next safe action.

The scoreboard must distinguish implementation from integration, verification and production readiness.

---

**REFI FOUNDATION ENGINEERING STANDARD**

*Build correctly. Verify independently. Release responsibly. Measure honestly. Improve continuously.*

The measure of engineering success is not the amount of code shipped. It is the reliability, safety and accessibility of the platform, the trust it earns, and the verified Foundation outcomes it enables.
