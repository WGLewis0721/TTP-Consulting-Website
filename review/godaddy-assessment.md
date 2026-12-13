# GoDaddy deployment and editing assessment

The build produces static HTML entry files for all five routes and a shared optimized asset bundle. cPanel Web Hosting can serve the `dist/` contents from the domain’s document root, with directory indexes serving each route and the host configured to return `404.html` for unknown URLs. This is a compatible static hosting path, subject to confirming the actual plan and testing direct links on staging. cPanel’s File Manager uploads files and edits text. It does not provide the client’s requested visual content workflow. [GoDaddy cPanel File Manager](https://www.godaddy.com/help/upload-files-using-my-web-hosting-cpanel-file-manager-3239) · [GoDaddy file editing](https://www.godaddy.com/help/edit-files-in-my-web-hosting-cpanel-account-16314)

Airo AI Builder documents visual selection edits and a Node.js hosting path with GitHub or ZIP import. Evaluate a private staging copy after verifying the client’s product and access. Verify that the owner can replace an image, edit a service, and preview changes without losing the pathway, route structure, or consultation logic. The documented Node.js import path would need a production server wrapper for this static output if the account requires a Node.js entry point. [Airo builder editing](https://www.godaddy.com/help/build-a-custom-app-or-site-with-airo-ai-builder-42824) · [GoDaddy Node.js import](https://www.godaddy.com/en-uk/help/deploy-a-nodejs-app-using-godaddy-hosting-43134)

If the client has Managed Hosting for WordPress or selects it, map the existing design to a custom block theme with locked layouts and editable fields. A second option is a content editor that publishes structured entries to the static site through a build workflow. Verify the product and owner editing workflow before choosing between these paths. Websites + Marketing does not provide the cPanel file manager and is a separate build path. [GoDaddy file manager availability](https://www.godaddy.com/help/edit-files-with-a-file-manager-41142)

| Editing need | Preview source | Future owner controls |
| --- | --- | --- |
| Homepage, service descriptions and process | `src/content/site.ts` | Structured page and service fields with preview |
| Brittany’s biography, headshot and other photography | `src/content/site.ts`, `public/images/` | Bio fields and media picker with alt text |
| Availability, timing and duration | `src/content/scheduling.ts` | Calendar provider availability and booking settings |
| Intake questions and recommendation mapping | `src/content/site.ts`, `src/content/scheduling.ts` | Constrained option editor with preview and validation |
| Page titles and descriptions | Route HTML entry files | Per-page SEO fields |

Live booking would replace the local adapter with server-side availability checks, an idempotent booking operation, a private lead record and confirmation and reminder messages. The live provider must validate the time zone, prevent duplicate bookings, and handle slot conflicts. Browser events can measure starts, completion and confirmed bookings without including form contents. The local build uses no external analytics.

Before a future release, use the confirmed domain for canonical URLs and the XML sitemap, revise demo privacy copy for the live flow, change indexing directives, and smoke test the hosting product. Owner editing, the real booking provider, the final logo and authentic headshot remain pending. No hosting or DNS changes were made.
