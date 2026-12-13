# Design Fidelity Protocol

Source: New Client Intake Process, response to “how to stay 100% faithful to the mockups when it's time to build,” 2026-12-04. The designs remain subject to client approval; do not treat concept files as approved baselines without that approval.

The approved high-fidelity mockups are the authoritative visual specification. Your role is implementation, not creative reinterpretation.

Before writing production code, inspect the approved PNGs, editable SVGs, design tokens, wireframes, component specifications and asset library.

- Preserve component placement, proportions, typography, colors, spacing, imagery, geometry and visual hierarchy.
- Reuse supplied assets directly. Do not regenerate, substitute or approximate existing assets.
- Do not introduce new layouts, sections, animations, colors, fonts or UI patterns without approval.
- Implement semantic, accessible, responsive HTML and CSS rather than using flattened screenshots as interfaces.
- Build reusable components from the approved design system.
- Capture browser screenshots using Playwright at each reference viewport.
- Compare screenshots against the immutable approved design references.
- Generate difference overlays and correct discrepancies before proceeding.
- Never modify visual baselines merely to pass tests.
- Document any unavoidable deviation and request approval.

A functional website that fails visual acceptance criteria is an incomplete implementation.

## Proposed visual acceptance criteria

- Color tokens, approved assets, content, section order and typography: exact match.
- Component dimensions and positions: within 2 CSS pixels at the reference viewport.
- Visual pixel difference: at most 1% under controlled conditions, excluding approved dynamic regions.
- Responsive overflow: zero. Functional requirements: all pass.
- Give each of the eight consultation screens an individual visual test, including selection states, recommendations, calendar availability, validation errors and confirmation.

Compare at matching viewport and controlled rendering conditions. Record deviations and obtain approval; never update a baseline merely to make a failed test pass. Exact cross-browser pixel identity is not assured. Measurements in the previous illustrative button example are not final specifications; derive them from approved designs.
