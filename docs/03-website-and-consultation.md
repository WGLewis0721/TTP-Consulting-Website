# Website architecture and consultation experience
## Public sitemap
- `/` Home: value proposition, all six capabilities, founder teaser, approach and booking CTA.
- `/services` Services: six client-supplied disciplines, intended outcomes, clear explanations, booking CTA.
- `/about` About: authentic headshot, founder bio, technical foundation, philosophy and values, booking CTA.
- `/book-a-consultation` Booking: one guided journey, tailored recommendation and live scheduling. All primary CTAs route here.
- `/privacy` Utility page for data collection disclosures; direct email route only once verified.

## Eight-screen vertical journey
1. Goal: what would you like to accomplish? Six goal categories plus “Not sure yet.”
2. Stage: exploring, planning, underway, nearing completion, not sure.
3. Need: show a short set of relevant outcomes based on the selected goal. Use plain language; do not require technical service knowledge.
4. Timing: now, within three months, three–six months, flexible; optional project note.
5. Recommended package: one preliminary recommendation, explanation of fit and intended outcomes; edit answers if needed.
6. Details: name, email, optional organization; privacy disclosure.
7. Calendar: real available dates and times, explicit timezone, no account creation.
8. Confirmation: only after booking succeeds; meeting details, next steps, add to calendar and reschedule if supported.

## Proposed recommendation mapping (client approval needed)
| Goal | Preliminary package | Intended outcomes |
|---|---|---|
| Deliver a project/program | Project Delivery Partnership | Roadmap, milestones, coordination |
| Define strategy | Strategic Alignment | Priorities, action plan, decision clarity |
| Pursue contract | Proposal & Contract Support | Requirements checklist, proposal plan, coordination |
| Plan event | Event & Initiative Delivery | Timeline, stakeholders, execution plan |
| Improve operations | Operations Improvement | Process map, workflow priorities, implementation plan |
| Coordinate technical initiative | Technical Coordination | Documentation, dependencies, alignment |
| Unsure | Discovery & Alignment | Clarify need and next steps |

Use stage, need and timing to refine outcomes, not to invent pricing or reject visitors. Final scope agreed in consultation; no automatic binding commitments. Keep one question at a time, progress indicators, editable summaries, persistent answers, accessible controls and clear back/next actions.

## Booking integrations
Use client-approved calendar provider, server-side availability verification, timezone-aware scheduling, duplicate prevention, error/retry states, branded confirmation and reminder emails, internal project summary and organized inquiry record. Collect minimum data, protect secrets, avoid logging sensitive notes, and test accessibility and mobile flow. No fake availability or confirmation in production.
