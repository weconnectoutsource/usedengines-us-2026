# Asset and content provenance

This folder records the sources included in the assembled website. Dates refer to the saved source packages, not a new online verification on the handoff date.

| Asset group | Files and source record |
| --- | --- |
| Product and category artwork | `PRODUCT-IMAGE-MAP.json` lists the 20 assets in the original visual update: 18 generated engine/transmission images and two company logo variants. All 14 popular-product cards have distinct mapped images. |
| Warehouse hero | `public/assets/warehouse-powertrain.png` came from the saved warehouse redesign update. It is generated illustrative artwork. |
| Five benefit-card backgrounds | `public/assets/usp/*.webp`; generation prompts are retained in `USP-IMAGE-PROMPTS.json`. |
| Company branding | Black header and white footer PNG logos are derived from the supplied company artwork. The supplied PNG/ICO favicon renders are included; the intermediate favicon SVG was not present in the recovered archive. |
| Review platform logos and scores | `REVIEW-AND-LOGO-SOURCES.txt` records the saved source URLs. `src/review-ratings.mjs`, `src/google-reviews.mjs`, and the reviews-page content in `src/render.mjs` contain snapshot data; no live review API is connected. |
| Five payment-brand logos | `BRAND-ASSETS.txt`, `brand-assets.json`, and `PAYMENT-LOGOS-LICENSE.txt` record the supplied Payrexx artwork, original URLs, file hashes, and CC0 license text. Payment-brand trademarks remain with their owners. |

The generated engine/transmission images are representative visual assets. They do not verify current inventory, exact mechanical configuration, mileage, or fitment. The warehouse and staff images likewise do not establish a photographed business location or employee identity. Keep this distinction in mind when replacing assets with actual company photography. No visible image disclaimer has been reintroduced to the website.

The website's saved reviews contain November 25–28, 2026 snapshots and summaries. Verify the relevant platform and business records before updating claims. Payment logos are presentation assets; this source does not include a payment checkout or processor integration.

All paths in the asset records are relative to the project root unless they are external source URLs. For the full package history, see `../SOURCE-PACKAGES.json`. For exact delivered file hashes, see `../FILE-MANIFEST.sha256`.
