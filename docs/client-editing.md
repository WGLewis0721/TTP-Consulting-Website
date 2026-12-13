# TTP Consulting — Website Manager

Once William has imported the website, connected the staging preview and tested your access, you can maintain your copy and photography in ChatGPT with Codex. You do not need to write code.

## Your first update

1. Open ChatGPT, select Codex and connect the authorized TTP Consulting repository. If you cannot see it, ask William to verify your GitHub access and Codex connection.
2. Start a request: “Update my Strategic Consulting service description to [your approved wording]. Keep the website design and booking system unchanged. Show me a preview before making it live.” For a photo, attach the image and say which website photo to replace. Use photos you have permission to publish.
3. Codex should create a draft change. Wait for the actual staging preview link and a successful check report; open the link and look at the change on your phone and computer. Preview appointments are demonstrations only. Never submit real customer details.
4. If the change is right, approve the draft and merge into staging using the provided pull request link when checks pass. This is approval of the website update, not authorization to publish production. William must approve the initial launch and any production release until a client publishing policy has been explicitly configured. After launch follow the agreed publishing process.
5. To undo, ask: “Restore the previous wording/photo on [page]. Show me the preview before approving.” Codex should restore the content in a new checked draft. It must not reset the entire website or modify booking settings.

Only website copy, photos, alt text and verified contact details are routine changes. Consultation availability lives in your scheduling provider, not the website copy. For design, new services, booking behavior, new pages or account/security changes, ask Gray Matter.

Do not share your passwords or API keys in ChatGPT or GitHub.

## Developer notes
The exact editable files are `src/content/home.json`, `about.json`, `services.json`, `business.json` and `images.json`. Use `descriptions.strategy` for Strategic Consulting. For a replacement headshot, add a new image to `public/images/client-editable/` and set `headshot.src`, `width`, `height` and `alt` in `images.json`. Approved originals stay untouched. Contact fields start blank because the original source did not publish verified contact information; populated fields appear in the footer.
