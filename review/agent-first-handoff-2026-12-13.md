# Agent-first refactor | December 13, 2026

Baseline: the original TTP-Consulting-GitHub-Source.zip retrieved from the TTP Consulting Drive folder, file ID 1OVNQAOfqTk0S40y3oFy3HlcqJfykkecs. Read AGENTS.md, existing handoff, project docs, and latest Notion HQ. GitHub repository WGLewis0721/TTP-Consulting-Website currently public, README-only, main only. No changes pushed. No client ownership transfer, Cloudflare resource or DNS change performed. Do not import until private visibility and authorized ownership are verified.

- Home, About, Services, contact details and photo metadata moved into five separate JSON files; existing content values carried forward. Unverified contact details remain empty; optional footer fields render only once populated. Existing approved photos unchanged. Original service IDs, recommendation definitions, calendar, confirmation card and Node booking files retained. Headshot alt text now editable; hero alt text comes from original stored metadata. All 28 checked critical asset/code/lock files byte-identical. Original CSS retained except new optional contact footer styles. No new framework/dependency.
- New content policy, guard, seven tests, trusted-base CI template, developer instructions and plain-language client guide. GitHub protection/independent required workflow must be configured, and client edit access must be restricted; CI alone is not a security boundary.
- Cloudflare demo-only Fetch handler and two tests. It forces demo even if live env is present. Production Calendly/Resend adapter work documented (durable conflict/idempotency handling, server binding and API mapping). No live appointment or email created.

## Checks executed

- Content validation: pass, 5 content files and 4 original referenced images; image dimensions matched actual asset dimensions.
- Content guard: 7/7 tests pass, including temporary fixture service edit, photo replacement, restoration and rejection of protected changes.
- Existing Node booking adapter: 5/5 tests pass (original unchanged).
- Cloudflare staging handler: 2/2 tests pass against mocked assets, including explicit demo and noindex headers.
- npm ci: blocked by registry.npmjs.org DNS resolution (EAI_AGAIN). No dependency versions changed. npm run build attempted: missing Node/Vite type definitions because install could not finish. npm test attempted: correct local Playwright CLI absent because dependencies not installed. Browser install/full tests unavailable. The original handoff's previous 12 passing browser tests are historical, not current results. `scripts/check-content-build.mjs` is prepared for CI, not executed against a successful build here. Actual browser visual parity and sample build verification remain pending.

## Import

Make existing repo private and establish client ownership; use a branch to import this archive without deleting unrelated existing work. Install exact lockfile dependencies. Run `npm run validate:content`, `npm run build`, `npx playwright install chromium`, `npm test`, `npm run test:content`, `node --test deploy/godaddy/booking.test.mjs`, `node --test deploy/cloudflare/staging.test.mjs`, and `node scripts/check-content-build.mjs`. Use draft PR, reviewer checks, client-owned staging Worker and access-controlled previews. Establish a trusted staging base before routine content checks. Follow docs/cloudflare-staging.md. Do not attach a production domain or credentials until authorized.
