import { defineField, defineType } from "sanity";

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: "title",
      title: "Meta title",
      type: "string",
      description: "Overrides the post title in search results. Aim for 50-60 characters.",
      validation: (r) => r.max(70).warning("Search engines usually cut titles past ~60 characters."),
    }),
    defineField({
      name: "description",
      title: "Meta description",
      type: "text",
      rows: 3,
      description: "Overrides the excerpt in search results. Aim for 120-160 characters.",
      validation: (r) => r.max(170).warning("Search engines usually cut descriptions past ~160 characters."),
    }),
    defineField({
      name: "noIndex",
      title: "Hide from search engines",
      type: "boolean",
      initialValue: false,
    }),
  ],
});
