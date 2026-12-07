# REFI Foundation Design System

Version: 2.0  
Status: Canonical design engineering standard

## Experience principle
REFI should feel credible, human, transparent and action-oriented. Its experience formula is **clarity + dignity + evidence + action**. Every page should answer: where am I, why does this matter, what evidence supports it, and what can I do next?

## Brand system
The established REFI identity remains authoritative:
- White-first institutional canvas; white and soft neutral surfaces carry most content.
- Blue establishes institutional identity and structural hierarchy.
- Gold is a restrained accent for evidence, achievement, dividers and emphasis.
- Red is reserved for high-intent actions, urgency and selected programme states.
- Dark, readable editorial text; documentary photography that preserves dignity.
- Existing DM Sans and Playfair Display pairing remains in place.

Do not import Valoria's palette, typography or visual identity. Do not introduce arbitrary colours, gradients, shadows or decorative badges.

## Layout engineering
- Canonical content width: 1180px, controlled by `--refi-layout-max`.
- Desktop composition: 12-column grid with explicit spans and a fluid gutter.
- Tablet: 6-column adaptation.
- Narrow mobile: 2-column utility grid, with content spans collapsing to full width by default.
- Use `.refi-grid-12` with `.refi-col-1` through `.refi-col-12` for new complex compositions.
- Existing page-specific grids may remain where they express a clear content pattern; do not force every component into the utility grid.
- Align section headings, copy, media, cards and actions to the same container edges.
- Use `--refi-section-space`, `--refi-grid-gap` and semantic tokens rather than arbitrary per-page spacing.
- Text-heavy content should remain near 65–70 characters per line.

## Typography and hierarchy
1. Eyebrow/category: concise, uppercase only when it improves scanning.
2. Page/section heading: one dominant message; balanced line breaks.
3. Supporting copy: explain relevance and outcome in plain language.
4. Evidence: dates, locations, verified metrics, partner context and clear methodology.
5. Action: one clear primary next step per section where appropriate.

Use responsive `clamp()` sizing, comfortable line-height and readable measure. Avoid oversized headings that crowd laptop layouts or force awkward wraps.

## Component and interaction rules
- Prefer open layouts and whitespace before adding borders or cards.
- Repeated cards share alignment, image ratio, internal spacing and action placement.
- Buttons have a clear action label, minimum 48px height and visible focus state.
- Links and controls work with keyboard and touch.
- Motion communicates state, hierarchy or continuity; use shared motion tokens.
- Respect `prefers-reduced-motion`. Content remains visible if animation is unavailable.
- Forms require persistent labels, inline validation, preserved values after recoverable errors and clear success/failure explanations.
- Dynamic interfaces define loading, empty, success, recoverable error and unavailable states.

## Four design review lenses
1. **Visual design — Refactoring UI / On Web Typography:** hierarchy, spacing, contrast, alignment, responsive type and component consistency.
2. **Usability — Don't Make Me Think / The Design of Everyday Things / Apple HIG:** affordances, navigation, feedback, mental models, error prevention and accessibility.
3. **Distinctive experience — Microinteractions / Top Design:** meaningful feedback, restrained motion, editorial composition and craft after the core flow works.
4. **Evaluation — Lean UX / critical design review:** user outcome, evidence, hypotheses, prioritisation and removal of unnecessary elements.

Apply one or two lenses per review pass. Do not ask an AI reviewer to apply every framework simultaneously.

## Page-specific application
- Homepage: clear mission, verified proof, programme discovery, live match access, games, stories and fundraising.
- Match Centre: readable fixtures/results, clear live/stale/unavailable states, competition context and no fabricated scores.
- Game Centre: clear instructions, accessible controls, honest score handling and no implication that playing is a donation.
- Fundraising/donations: transparent purpose, currency and amount, clear Paystack handoff, pending/success/failure states and no unverified payment claims.
- Editorial pages: legible reading width, clear metadata, meaningful imagery and related next steps.
- CMS/admin: task-first hierarchy, understandable validation and safe destructive actions.

## Governance
New reusable patterns must be documented before repetition. All components consume semantic tokens. Existing routes, CMS publishing rules, payment verification, API quotas, canonical metadata and security headers must not be weakened for visual convenience.

A page is complete only after visual hierarchy, content hierarchy, responsive behaviour, accessibility, interaction states and performance have been reviewed. A design pass is not a substitute for functional or security testing.

## Grid rollout map

The 12-column utility is now applied to the homepage introduction, work cards, section headings, match/game centre feature cards, impact feature, story features and primary CTA. Shared editorial and CMS page templates use the same grid for point lists, feature layouts and page heroes. Data-driven story, programme and verified impact cards use consistent spans. The Match Centre intro and match cards, CMS editor fields, Play for Impact catalogue, donation form, fundraiser pages and leaderboard compositions use the same responsive column logic.

Responsive behaviour is intentionally content-aware: desktop uses 12 columns; tablet uses 6; narrow mobile uses 2 with content blocks spanning the full width. Card collections may retain two-up tablet layouts where text remains readable. Long-form editorial content remains a constrained reading measure rather than being stretched across all columns.

The admin editor uses two-column field groups for short inputs and full-width spans for long text, Markdown and media fields. This is a layout-only change; authentication, permissions, publishing and storage behaviour remain unchanged.
