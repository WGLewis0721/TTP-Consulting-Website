# TTP Consulting

**[Open website preview](https://wglewis0721.github.io/TTP-Consulting-Website/)** · [Preview deployment status](https://github.com/WGLewis0721/TTP-Consulting-Website/actions/workflows/pages-preview.yml)

This is a GitHub Pages demo preview, not the production site. The link activates once GitHub Pages is enabled and the deployment workflow succeeds. Booking is simulated, no real appointments or emails are created, and the pages use noindex. Production hosting remains Cloudflare, pending approval.

The React, TypeScript, and Vite website runs at [http://localhost:5173/](http://localhost:5173/). Run `npm ci` and `npm run dev` to restart it. Run `npm run build` to check types and generate `dist/`. Run `npx playwright install chromium` once, then `npm test` for browser checks.

The consultation uses simulated Central Time availability and accepts sample details only. Answers are held in the current page’s memory. The preview has no live booking, messaging, or analytics connection.

- `src/content/{home,about,services,business,images}.json` holds routine editable content; `src/content/site.ts` maps the protected service identifiers.
- `src/content/scheduling.ts` holds availability settings and intake options. `src/calendar.ts` implements the demo calendar.
- `src/components.tsx` and `src/styles.css` define the shared presentation.
- `public/brand/` and `public/images/` hold web-ready assets that ship with the preview.
- `branding/`, `design/editable-mockup-kit/`, `design/original-drive-references/`, and `design/source-photography/` hold source references outside the site build.
- `review/screenshots/` holds captured desktop and mobile routes and the consultation screens.
- [Build and testing report](review/build-and-test-report.md)
- [GoDaddy deployment and editing assessment](review/godaddy-assessment.md)

The review build pre-renders each page and retains noindex. See the [launch staging guide](review/launch-staging.md) for the public SEO build and client account setup.

Run `npm run package:godaddy` with PowerShell 7 available to build the site and produce a ready-to-upload Node.js ZIP in `review/`. See the [code-first GoDaddy workflow](review/launch-staging.md#code-first-godaddy-deployment) for ZIP, GitHub, and terminal deployment options.


## Agent-first handoff
Read `AGENTS.md`, `docs/client-editing.md` and `docs/cloudflare-staging.md`. Existing React/Vite implementation preserved; five JSON files contain routine editable content. `npm run validate:content` and `npm run test:content` check content changes. The Cloudflare staging handler is demo-only; production integration and deployment require separate approval. This repository contains the agent-ready source. Review the GitHub Actions results before relying on the preview. Move the repository to client-owned private hosting before production handoff.
