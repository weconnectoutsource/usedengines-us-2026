import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || "vm1v2w0z",
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  // Hosted at https://<studioHost>.sanity.studio after `npm run deploy`
  studioHost: "usedengines",
  deployment: {
    appId: "d0gx1ri7ztnp8hp4guwsuogf",
  },
});
