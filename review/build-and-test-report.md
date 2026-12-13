# TTP Consulting local build and testing report

December 6, 2026 · [Local review](http://localhost:5173/) · [Consultation demo](http://localhost:5173/book-a-consultation)

## Source and implementation

- Retrieved the [Notion project handoff](https://app.notion.com/p/42c06d5325758186b42ddcad70ff7016), [Client Information and December 6 feedback](https://app.notion.com/p/42c06d532575804ba04ad93abfdc31aa), and [Editable Mockup Kit](https://app.notion.com/p/42c06d53257581658767ea45e9ef805f). The downloaded kit matches the local ZIP by SHA-256. The seven Drive reference PNGs and two branding PDFs match their corresponding local copies by file size. [Drive assets](https://drive.google.com/drive/folders/1bORRiem4yWsKeiwUUQxECkDh4YyYwYBj)
- Implemented Home, Services, About, Book a Consultation, Privacy, and a not-found view with React, TypeScript, and Vite. The Home hero uses the requested headline, support statement, and a one-shot SVG pathway. The CTA remains visible while the path draws.
- The Services route retains the hero, booking CTA, and six service disciplines. December 6 feedback removed the lower promotional section and Home, Services, and About links from that route’s footer.
- Included Brittany Lee’s six biography paragraphs and founder quotation verbatim from Client Information. The headshot is a neutral brand placeholder. The site uses a monogram extracted from the original supplied logo presentation and a typeset wordmark for local review.
- Installed locally served DM Sans and Playfair Display. Downloaded the three Higgsfield originals and created optimized WebP derivatives. See the [asset register](asset-register.md).
- The consultation collects sample input in page memory, recommends one package using the selected goal, and offers editable answers, simulated Central Time availability, a recoverable error state, and confirmation. All data stays within the preview page.

## Verification

| Check | Result |
| --- | --- |
| TypeScript and optimized build | `npm run build` passed. The output contains an HTML entry for each route. |
| Local server and build smoke test | Development homepage returned HTTP 200 at localhost:5173. Each route returned HTTP 200 and rendered its intended heading from a local preview of `dist/`. |
| Playwright Chromium | 12 tests passed. Covered all routes at 390, 768, 1024, and 1440 px, all six service branches plus Not sure yet, navigation, back and edit, required fields, invalid email, schedule conflicts and retry, restart, and form submission without outgoing requests. |
| Accessibility | Automated axe scans passed across five desktop routes and the mobile invalid-contact state. Keyboard checks covered skip navigation, Escape from the mobile menu, native radio keys, focus on step change/error, and motion preferences. |
| Images and performance | Four WebP files total approximately 227 KB. The mobile hero derivative is approximately 25 KB. The shared JS bundle is approximately 75 KB gzip and the separately loaded consultation bundle is approximately 4 KB gzip. One cold-cache localhost Chromium run at 390 px measured about 243 KB of resource transfer and a 196 ms largest-contentful-paint observation for Home. Local measurements are implementation checks, with no field performance data. |
| Metadata | Verified page-specific titles and descriptions, semantic headlines, and preview indexing restrictions. Domain canonicals and the XML sitemap belong to the future release. |

## Visual comparison

In each comparison, the kit reference comes first and the browser implementation follows. The review compared composition, typography, spacing, imagery, layout and the booking controls. The kit predates the new Home headline and pathway, Services removals, full Notion biography, native eight-step progress, and clearly labeled demo calendar. Screens reflect those changes. This is a visual review with documented differences from the kit. There is no asserted pixel-difference score against the older references.

- [Desktop reference comparison](desktop-reference-comparison.jpg)
- [Mobile consultation reference comparison](consultation-reference-comparison.jpg)
- [Desktop Home](screenshots/home-1440.png) · [Mobile Home](screenshots/home-390.png)
- [Desktop Services](screenshots/services-1440.png) · [Mobile Services](screenshots/services-390.png)
- [Desktop About](screenshots/about-1440.png) · [Mobile About](screenshots/about-390.png)
- [Desktop Consultation](screenshots/consultation-1440.png) · [Mobile Consultation](screenshots/consultation-390.png)
- [Mobile recommendation](screenshots/step-05-recommendation-390.png) · [Calendar](screenshots/step-07-schedule-390.png) · [Confirmation](screenshots/step-08-confirmation-390.png)

The review corrected link accessible names, kept field labels stable when validation appears, and prevented the recommendation Edit controls from wrapping. Twenty screenshots are in `review/screenshots/`.

## Open items

The authentic headshot and client-approved logo files, hosting account and editor compatibility, and the live scheduling provider remain pending for production. See the [GoDaddy assessment](godaddy-assessment.md). The two Labs prompt files and Labs skills directory were absent at the supplied paths. The implementation used the available frontend design skill and current project sources. The parent repository ignores the client folder under its existing policy, so the implementation lives in the requested local folder.

## Client mockup refinement

The three client-sent desktop images are archived in design/client-sent-mockups. The follow-up brought the Home, Services, and About pages closer to those images through the hero split, palette placement, icon bands, founder layout, rounded gold actions, and service tile proportions. December 6 removals, current supplied copy, and the consultation flow remain in effect. The workspace photograph is the supplied standalone Higgsfield asset.

- [Home mockup, previous preview, and updated preview](home-client-before-after.jpg)
- [Services mockup, previous preview, and updated preview](services-client-before-after.jpg)
- [About mockup, previous preview, and updated preview](about-client-before-after.jpg)
- [Mobile refinement screenshots](mobile-refinement.jpg)

The comparison reflects a visual midpoint pass rather than a measured similarity score. The sheets show the client mockup, previous site, and updated site from left to right.
The final refinement build and all 12 Playwright tests passed. A browser check verified all six Home service links land on and focus their corresponding cards at 1280 and 390 px.

## Artwork refinement

The second visual pass adds a Higgsfield desk-level photo to the Home and Services heroes and uses Kie.ai ribbon artwork on selected navy surfaces. Adjusted the gold crop to follow the mockup curve, strengthened the gold icons and actions, and widened About’s founder placeholder to the mockup proportion. The artwork is stored locally in optimized WebP variants, with original generation files in design/source-photography. Twelve Chromium tests and the TypeScript production build passed.

Compare the client mockup, previous preview, and revised preview from left to right: [Home](home-artwork-comparison.jpg), [Services](services-artwork-comparison.jpg), and [About](about-artwork-comparison.jpg). The [mobile review](mobile-artwork.jpg) shows all three updated pages.

## Dedicated booking funnel pass

See the [booking funnel report](booking-funnel-report.md) for the verified Notion source, desktop and mobile comparisons, and all eight implementation states.
