You are taking over the TTP Consulting website. Use the attached TTP-Consulting-GitHub-Source.zip or the existing editable source in my authorized GitHub repo. The site is already built in React, TypeScript, and Vite. Carry that source forward. Read AGENTS.md, the project docs, and the latest decision in the Notion handoff before editing. Use the attachment as the baseline if the repo only contains an Airo deployment ZIP or generated dist/ files.

Project handoff
https://app.notion.com/p/42c06d5325758186b42ddcad70ff7016

Outcome
Set up a clean, private, client-owned GitHub repository for TTP Consulting, ready for Cloudflare staging and for Brittany Lee to request routine site updates in ChatGPT using Codex. She should be able to request a plain-language copy or photo edit, see a preview, and approve the change without calling me.

Keep the existing site
- Preserve the TTP branding, current copy, approved photos, responsive layout, and all five routes: Home, Services, About, Book a Consultation, and Privacy.
- Preserve the six services, the December 6 Services removals, the eight-step consultation flow, and the downloadable branded confirmation card.
- Keep demo booking enabled in staging. Preserve the existing Calendly and Resend integration code. Adapt the server handlers for Cloudflare or document a specific adapter step if the environment cannot verify it. Keep credentials in protected environment settings.

Make routine edits simple
- Separate client-editable homepage copy, service descriptions, bio, contact details, image references, and alt text into clearly named files. Keep service IDs, recommendation logic, booking endpoints, and deployment config outside those files.
- Create or update AGENTS.md with exact editable paths and examples, and add docs/client-editing.md with instructions for requesting an edit, reviewing a preview, approving it, and undoing it. Use repo checks to validate content and image references.
- Add GitHub CI for the build and browser tests. Prepare Cloudflare preview deployment from pull requests and production from an approved merge, using demo/noindex previews. Use the client’s domain only after launch approval.

Execution
Inspect the source and check for any existing repo work before changing files. Run npm ci, npm run build, npx playwright install chromium if required, and npm test. Also run node --test deploy/godaddy/booking.test.mjs for the existing booking adapter. Verify that one service description and one photo can be changed through the documented content files and show up in the build. Use sample changes for that test and keep the original copy and photo in the deliverable.

If you have write access to the intended private repo, work on a branch and open a draft pull request with the checks and remaining setup. If this chat only has the read-only GitHub connection, prepare the repo files and continue through Codex or return the ready-to-import files. Keep the site in review mode until I approve production deployment and DNS changes. End with the repo or branch link, a preview link if available, test results, and the exact steps Brittany will use for her first edit.
