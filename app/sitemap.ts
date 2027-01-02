import type { MetadataRoute } from "next";
import { WEBSITE_URL } from "@/lib/constants";
import { HOME_UPDATED, STORIES_UPDATED, STUDIO_UPDATED } from "@/lib/seo";
import { stories } from "@/lib/stories";
import { allProjects, findProject } from "@/lib/work/projects";

/** Dates are the day the content last changed, not the build time. Search engines stop trusting dates that always move. */
export default function sitemap(): MetadataRoute.Sitemap {
  const newest = allProjects
    .map((p) => p.updated)
    .sort()
    .at(-1);
  return [
    { url: `${WEBSITE_URL}/`, lastModified: HOME_UPDATED, images: [`${WEBSITE_URL}/photo.jpeg`] },
    { url: `${WEBSITE_URL}/work`, lastModified: newest },
    ...allProjects.map((p) => ({
      url: `${WEBSITE_URL}/work/${p.slug}`,
      lastModified: p.updated,
      ...(p.image && { images: [`${WEBSITE_URL}${p.image.src}`] }),
    })),
    { url: `${WEBSITE_URL}/stories`, lastModified: STORIES_UPDATED, images: [`${WEBSITE_URL}/portrait.webp`] },
    ...stories.map((s) => ({ url: `${WEBSITE_URL}/stories/${s.slug}`, lastModified: s.updated, images: [`${WEBSITE_URL}${s.cover.src}`] })),
    { url: `${WEBSITE_URL}/studio`, lastModified: STUDIO_UPDATED },
    { url: `${WEBSITE_URL}/orrery`, lastModified: findProject("orrery")?.updated },
    ...["privacy", "support", "delete"].map((page) => ({ url: `${WEBSITE_URL}/orrery/${page}`, lastModified: "2027-01-02" })),
  ];
}
