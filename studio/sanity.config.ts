import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { schemaTypes } from "./schemaTypes";

export default defineConfig({
  name: "default",
  title: "UsedEngines Blog",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || "vm1v2w0z",
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Content")
          .items([S.documentTypeListItem("post").title("Blog posts")]),
    }),
    visionTool(),
  ],
  schema: { types: schemaTypes },
});
