# Developer handoff

**Project:** Used Engines Inc. — usedengines.us  
**Assembled:** 2 December 2026

The base website and the visual-fixes, warehouse-redesign, compact-layout, ratings, photo-USP and conversion updates are already merged. This is a full source handoff. Retain the existing live website until its replacement is ready.

## 1. Runtime and application structure

Use **Node.js 22+**. There are no third-party npm dependencies.

- `npm start` runs `server.mjs` at `http://127.0.0.1:3000`.
- `npm run start:env` loads `.env` before starting the same server.
- `npm test` launches a temporary test server and removes its temporary lead data on completion.
- `npm run build` regenerates `dist/` from the current renderer and public assets.

The Node server handles 76 canonical page routes, 12 redirects, static assets, the sitemap, robots file and two API endpoints. URLs ending in `.php` are compatibility routes rendered by Node; PHP is not required.

`src/render.mjs` composes the shared header, footer, forms and page bodies. Company and policy content is in `src/data.mjs`. Dedicated modules hold navigation state, image mappings, review data and the additional conversion sections. Browser interactions are in `public/assets/site.js`, `experience.js` and `conversion.js`. Several layered CSS files preserve the sequential design updates.

## 2. Configuration

Copy `.env.example` to `.env` for local configuration, then use `npm run start:env`.

| Variable | Behaviour |
| --- | --- |
| `HOST`, `PORT` | Listening interface and port; defaults are `127.0.0.1` and `3000`. A container host may require `HOST=0.0.0.0`. |
| `SITE_URL` | Canonical URL base and accepted quote-origin reference. |
| `DATA_DIR` | Private test-lead directory; defaults to `private-data/` beside the server. |
| `LIVE_MODE` | Currently an interlock: setting it to `true` causes startup to exit. |
| `CRM_ENDPOINT`, `CRM_TOKEN` | Configuration placeholders for the inactive CRM webhook adapter. |
| `EMAIL_WEBHOOK`, `EMAIL_TOKEN`, `EMAIL_TO` | Configuration placeholders for the inactive email webhook adapter. |
| `GTM_ID` | Tag Manager container; loading also requires live mode and visitor analytics consent. |
| `SANITY_PROJECT_ID`, `SANITY_DATASET` | Sanity blog source. Unset means only `src/blog-posts.json` is served. See section 9. |
| `SANITY_READ_TOKEN` | Optional Viewer token, needed only if the dataset is private. |
| `SANITY_SYNC_SECONDS` | How often published posts are re-fetched (default 60, minimum 15). |
| `SANITY_WEBHOOK_SECRET` | Secret for `POST /api/sanity-webhook`; the endpoint returns 404 when unset. |

The package contains example settings only. Production secrets belong in the hosting environment.

## 3. Quote forms and lead handling

The seven visible fields are **Part, Year, Make, Model, Name, Email and Phone**. A hidden `website` field is used as a honeypot.

`POST /api/quote` accepts JSON. The browser supplies the vehicle/contact fields, a UUID `idempotencyKey` and captured attribution. The server validates inputs, rejects a populated honeypot, limits requests, and prevents repeat submissions from creating duplicate lead records. Attribution includes supported UTM values and advertising click IDs.

Successful test requests are saved as private JSON files under `DATA_DIR` with `mode: "test"`. Both delivery channels remain `pending`. The directory is not exposed as a static route.

**Production delivery is deliberately inactive.** `server.mjs` hardcodes `live=false`, and `LIVE_MODE=true` exits at startup. Providing endpoint URLs or tokens does not activate delivery. The developer must implement and verify the actual CRM/email field mapping and production-mode control before enabling customer delivery. The existing HTTPS webhook adapter and channel retry logic are starting points, not a completed integration.

The current local file store and in-memory request limiter should also be adapted to the selected hosting and concurrency model. Persistent lead storage must remain private and outside the publicly served directory.

## 4. Fitment data

`GET /api/fitment` returns 25 manufacturer choices and example models. An optional `data/fitment.json` can supply verified records; `data/fitment.example.json` is currently an empty array.

Without verified records, model choices are suggestions and are not proof of year-specific compatibility. Quote specialists still need to confirm the exact part.

The form year options and server validation are fixed to **1961–2027**. Update both together when extending that range.

## 5. Call assistance and tracking

The call popup is included site-wide except on the thank-you page:

- Opens after **30 seconds of inactivity**, or desktop pointer exit near the top of the webpage.
- Shows once per browsing session.
- Avoids hidden tabs and an active quote submission.
- The inactivity trigger waits while the user has focus in a quote input.
- Links call **1-800-518-9776**; Escape, close and dismiss controls remain available.

A webpage cannot observe the browser tab's close button. The implemented top-edge exit-intent trigger is the supported approximation; it does not block closing the browser.

Browser scripts push interaction events to `dataLayer`. GTM loading is inactive in preview and subject to analytics consent in the existing code. Ads/analytics destinations and conversion measurement still need production configuration and testing.

## 6. Source content and remaining requests

The recovered implementation includes the black/white company logos, generated component imagery, warehouse hero, USP photography, reviews page, compact forms, rating presentation, benefit ticker, call sections and five footer payment-brand logos.

The remaining content and integration status is recorded below:

| Item | Current state / developer action |
| --- | --- |
| Manufacturer logo grid | Brand tiles still use initials. Replace with the intended supplied/approved manufacturer logos. |
| Full July 2026 privacy policy | The project contains a short privacy summary. Insert the complete owner-approved policy text. |
| Additional trust/payment badges | Authorize.net, PayTomorrow and DMCA badges are absent. Add the intended assets and destinations if still required. |
| Review freshness | Ratings are saved snapshots, not an API feed. The rating module records 28 November 2026 as its check date. Verify scores before launch; a live feed would be separate integration work if desired. |

Trustpilot is stored as 4.6/5. Google is stored as 4.5/5 from the company's quote page; no verified Google review count is displayed. Individual review summaries retain their own dates. Review source records are provided with the assets/content documentation.

Other policy pages also contain summaries; use final owner-approved copy before launch. Footer payment logos are presentation only; there is no payment checkout integration.

Generated product/warehouse/USP imagery is representative artwork, not a photograph of verified available inventory. Asset-source records are included for the developer; the visible illustrative-image disclaimer was removed in the saved redesign.

## 7. Build, hosting and validation

The regenerated `dist/` contains static pages and assets. It has no functioning `POST /api/quote` backend. A static deployment also needs host-specific routing for `.php` URLs and the provided redirects. GitHub Pages cannot run the included Node backend.

For a complete staging environment, run the Node application behind HTTPS, configure the host/port and canonical URL, and provide private persistent storage. Development pages remain marked noindex and robots-disallowed by the existing preview controls.

The assembled source passed `npm test` and `npm run build`:

- 76 canonical routes and 12 redirects.
- 7,365 internal link occurrences and 970 quote CTA occurrences.
- 25 manufacturer choices.
- Form schema, input validation, honeypot, idempotency, local persistence, attribution and private-lead access checks.

No browser binary was available for a new visual/interaction review of this assembled package. Check desktop/mobile layouts, navigation, popup triggers and real integration delivery in the chosen staging environment. Detailed automated-check results are in `QA-REPORT.md`.

## 8. Package provenance

The ZIP contains the combined source, local assets, regenerated `dist/`, sample configuration and documentation. It excludes real credentials, customer submissions, Git history, installer backups and obsolete patch installers. The old standalone `preview/` snapshot has been removed.

See `docs/SOURCE-PACKAGES.json` for the recovered archive provenance, `docs/PAGE-MANIFEST.csv` for the page list, and `docs/asset-sources/` for asset/source records.

This handoff was assembled from the saved archives; it does not include unshared edits on a local Mac. Compare those edits before replacing an existing development checkout.

## 9. Blog posts from Sanity

New blog posts are written and published in Sanity Studio (`studio/`). The site keeps serving the 172 posts in `src/blog-posts.json`. Sanity posts are listed ahead of them, newest first. A Sanity post with the same slug as a JSON post replaces it.

- **Fetching.** `src/sanity-posts.mjs` reads published posts from the GROQ HTTP API with plain `fetch` (no SDK). It converts the Portable Text body to escaped HTML and maps each post into the `blog-posts.json` shape.
- **When posts update.** `server.mjs` loads posts once at startup, then every `SANITY_SYNC_SECONDS`. A Sanity webhook to `/api/sanity-webhook` (HMAC-verified with `SANITY_WEBHOOK_SECRET`) triggers an immediate refresh.
- **If Sanity fails.** The site keeps the last good set and never waits on Sanity during a request.
- **What changes with posts.** `/blog`, the home page's latest-articles cards, `/blog/<slug>` routes and `sitemap.xml` all follow the current set. Posts with a future publish date stay hidden until that date.
- **Static build.** `npm run build` also pulls Sanity posts into `dist/` when `SANITY_PROJECT_ID` is set in the environment.
- **Images.** Images are served from `cdn.sanity.io`, which is allowed in the CSP `img-src`.

**Studio:** run `cd studio && npm install && npm run dev` (Node 22.21+), using `studio/.env` (see `studio/.env.example`). `npm run deploy` publishes it to `https://usedengines.sanity.studio`.

**Webhook setup:** in sanity.io/manage, go to API → Webhooks. Set the URL to `https://usedengines.us/api/sanity-webhook`, the dataset to `production`, and the trigger to create, update and delete. Use the filter `_type == "post"`, a POST method and a secret equal to `SANITY_WEBHOOK_SECRET`.

