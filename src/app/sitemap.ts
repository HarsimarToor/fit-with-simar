import type { MetadataRoute } from "next";
import { site } from "@/config/site";

/** The list of public pages, for search engines. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/book`, changeFrequency: "daily", priority: 0.9 },
    { url: `${site.url}/policies`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
