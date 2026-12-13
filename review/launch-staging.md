# TTP Consulting launch staging

## Booking confirmation graphic

The final screen creates a TTP-branded PNG with the booking status, date, appointment time, time zone and duration. The guest can download it directly. The PNG leaves out contact details and intake answers. The local demo and restricted live test carry distinct labels. The website generates the card in the browser from the confirmed flow, while Calendly sends the guest's calendar invitation. The current Resend integration sends the intake summary to the host.

Mirror Finish uses a browser canvas, same-site assets and a downloadable PNG. TTP applies the same rendering approach to a consulting appointment and uses TTP branding. [Mirror Finish order card source](https://github.com/WGLewis0721/WD-AutoDetailing/blob/main/site/src/lib/order-card.ts)

## Code-first GoDaddy deployment

From the TTP project, run `npm ci` once and then `npm run package:godaddy`. PowerShell 7 must be on PATH. The default output is `review/TTP-Consulting-GoDaddy-Code-First-Preview.zip`.

- **ZIP.** In GoDaddy Airo use **Host a Node.js App** and upload the ZIP. The archive includes the complete browser build and the Node.js server, with its deployment manifest at the archive root. Open the preview and check the booking flow. Website Builder is unnecessary for this workflow. [GoDaddy ZIP import](https://www.godaddy.com/help/deploy-a-nodejs-app-using-godaddy-hosting-43134)
- **GitHub.** Use a private repository with the deployable app at the repository root. Place the extracted ZIP contents there so GoDaddy can use the root launch manifest and prebuilt assets. The agency parent repository ignores the TTP client folder. Keep the source and deployment repository access scoped to the people working on TTP. In Airo, use **Host a Node.js App → Connect GitHub**, choose the repository and branch, and use **Pull from remote** for later updates. [GoDaddy GitHub sync](https://www.godaddy.com/help/sync-my-nodejs-app-with-github-using-godaddy-hosting-43132)
- **Terminal.** GoDaddy's authenticated CLI and Hosting API support uploading ZIPs, managing deployments and checking deployment status. Publishing requires an available Node.js hosting slot. [GoDaddy Hosting API and CLI guide](https://developer.godaddy.com/en/docs/api-users/hosting/workflows/deploy-nodejs-app)

## Package and public search

The ZIP in this folder is a review build. It uses simulated bookings by default and includes a blocked robots.txt plus page and server-level noindex controls. It can be tested locally with its bundled Node server. The build generates page content as HTML so the public pages can be read before JavaScript runs. The interactive booking funnel remains JavaScript-driven.

After the canonical domain is confirmed and a release is authorized, build in PowerShell using the client-owned HTTPS origin:

```powershell
$env:TTP_SITE_URL = 'https://approved-domain.example'
$env:TTP_ENABLE_INDEXING = 'true'
npm run package:godaddy
Remove-Item Env:TTP_SITE_URL,Env:TTP_ENABLE_INDEXING
```

This creates `review/TTP-Consulting-GoDaddy-Code-First-Production.zip`. Publish the result only to the approved domain. The indexable build generates canonical URLs, social metadata, Organization, WebSite, founder and service structured data, robots.txt and sitemap.xml. The Node package redirects alternate page URLs to the canonical path. Keep using the default build for local and Airo review. Verify the public URLs and privacy copy before submitting the public sitemap. [Google Search Console verification](https://support.google.com/webmasters/answer/9008080) · [Manage sitemaps](https://support.google.com/webmasters/answer/7451001)

## Client account setup

| Item | Staged handoff |
| --- | --- |
| Consulting Gmail | Confirm the exact account with Brittany. If she needs a new inbox, she completes signup, recovery and any verification in her own account. |
| Calendly and Google Calendar | Use Brittany's client-owned Calendly account, connect the consulting Google Calendar to check conflicts and add new events, then set the consultation availability, location, duration and timezone. The chosen plan must support the Scheduling API for embedded booking. Verify the guest invitation and reminder settings before claiming they work. Use [the private test settings](live-booking-setup.md) to guide the preview configuration. |
| Google Business Profile | Confirm how and where Brittany meets clients before claiming or creating a profile. Eligible businesses complete Google's verification through the owner account. Use the confirmed business name, service area or public address, and approved contact details. |
| Google Search Console | Create the client-owned property for the confirmed website and verify ownership. Submit the production sitemap after the public site is reachable, then inspect the primary URLs. |
| Resend | Verify a client-owned sending domain or subdomain with the required DNS records upon authorization. Configure its sender address as RESEND_FROM and the consulting Gmail as TTP_HOST_EMAIL. Store a sending-only key as RESEND_API_KEY in the host's protected environment. The guest receives the invitation through Calendly. |
| Headshot | Brittany's supplied photo is included on Home and About through the shared headshot setting in `src/content/site.ts`. |

[Calendly Scheduling API](https://developer.calendly.com/docs/api-guides/schedule-events-with-ai-agents) · [Google Business Profile eligibility](https://support.google.com/business/answer/13763036) · [Resend sender domains](https://resend.com/docs/dashboard/domains/introduction)

For the prelaunch smoke test, book exactly one authorized test appointment from the website. Check the guest invitation and reminder, host Calendar and Resend summary, and the downloaded PNG. Confirm that the card's date, time and timezone match the calendar event.
