# UsedEngines.us blog — Sanity Studio

Editors write and publish blog posts for usedengines.us here.

## Writing a post

1. Open the Studio and choose **Blog posts → Create**.
2. Fill in:
   - **Title** and **Slug** (click *Generate*). The slug becomes the URL `usedengines.us/blog/<slug>`, so don't change it after publishing.
   - **Excerpt** and a **Cover image** with alt text.
   - **Body**.
3. Under **Publishing**, set the publish date. A future date schedules the post.
4. *(Optional)* Under **SEO**, override the search title and description.
5. Click **Publish**. The post goes live within about a minute, or right away if the webhook is set up.

To update a post, edit it and click **Publish** again. To take a post down, use **Unpublish** or **Delete**.

## Developers

```bash
cp .env.example .env     # set SANITY_STUDIO_PROJECT_ID
npm install
npm run dev              # http://localhost:3333
npm run deploy           # hosts the Studio at https://usedengines.sanity.studio
```

Requires Node 22.21+. The website's side of the integration is described in `../DEVELOPER-HANDOFF.md` §9.
