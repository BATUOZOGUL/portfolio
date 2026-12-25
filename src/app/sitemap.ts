import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/profile";
import { projects } from "@/content/projects";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/projects",
    ...projects.map(({ slug }) => `/projects/${slug}`),
    "/contact",
  ];
  return paths.map((path) => ({ url: `${siteUrl}${path}` }));
}
