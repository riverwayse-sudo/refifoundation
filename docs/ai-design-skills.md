# REFI Foundation — AI Design Review Skills

Reusable instructions for AI-assisted implementation and review. These are review lenses, not permission to redesign the brand or alter product behaviour.

## visual-design-audit
Inspect hierarchy, type scale, line length, spacing rhythm, contrast, alignment, grid consistency, image treatment and component density. Report the three highest-impact defects first. For each, cite the affected component/selector and propose a measurable correction. Do not add decoration to disguise structural problems.

## grid-system-engineer
Use the REFI 1180px container and responsive 12/6/2-column grid utilities. Check that section headings, body copy, imagery, cards and calls to action share consistent alignment edges. Identify overflow, uneven gutters, accidental nested grids and laptop-width compression. Preserve semantic DOM order when changing visual spans. Never force a content pattern into a grid if it harms reading order.

## usability-auditor
Walk the user journey from entry to completion. Check wayfinding, labels, affordances, feedback, keyboard operation, touch targets, form validation, empty/loading/error states and recovery. State what the user expects, what the interface communicates, and where those differ. Do not change backend contracts or data integrity rules as part of a UX-only fix.

## interaction-designer
Add interaction only where it communicates state, response or continuity. Prefer short, restrained transitions using shared motion tokens. Respect reduced-motion preferences and avoid layout shifts, scroll traps, autoplay, excessive parallax and motion-only information.

## design-critic
Review the page as a rigorous product design review. Ask what the user is trying to do, what is essential, what is redundant, what evidence is missing, what causes hesitation and what should be removed. Separate objective usability/accessibility defects from subjective visual preferences. Prioritise by user impact and implementation risk.

## responsive-design-auditor
Review at 1440px, 1280px, 1024px, 800px, 390px and 320px widths. Check horizontal overflow, header/navigation behaviour, heading wraps, card density, media crops, form widths, touch target size and content order. Do not assume that a page that fits at 1440px also works on a laptop.

## design-regression-checker
Compare proposed changes with approved page behaviour and existing test contracts. Verify navigation, links, CMS content, match-feed unavailable states, Paystack verification flow, game integrity, metadata and accessibility. Identify any change that alters a backend/API/security contract. Never remove a feature or change a canonical route without explicit product approval.

## Review output format
For each finding include severity (blocker/high/medium/low), page and component, user impact and evidence, recommended change, and acceptance test. End with items that must not change. Never claim a test, browser check or deployment passed unless it was actually run.
