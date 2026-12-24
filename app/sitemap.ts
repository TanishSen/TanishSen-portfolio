import type { MetadataRoute } from "next";
import { WEBSITE_URL } from "@/lib/constants";
import { HOME_UPDATED, STUDIO_UPDATED } from "@/lib/seo";
import { allProjects, findProject } from "@/lib/work/projects";

/** Dates are the day the content last changed, not the build time. Search engines stop trusting dates that always move. */
export default function sitemap(): MetadataRoute.Sitemap {
  const newest = allProjects.map((p) => p.updated).sort().at(-1);
  return [
    { url: `${WEBSITE_URL}/`, lastModified: HOME_UPDATED, images: [`${WEBSITE_URL}/photo.jpeg`] },
    { url: `${WEBSITE_URL}/work`, lastModified: newest },
    ...allProjects.map((p) => ({
      url: `${WEBSITE_URL}/work/${p.slug}`,
      lastModified: p.updated,
      ...(p.image && { images: [`${WEBSITE_URL}${p.image.src}`] }),
    })),
    { url: `${WEBSITE_URL}/studio`, lastModified: STUDIO_UPDATED },
    { url: `${WEBSITE_URL}/orrery`, lastModified: findProject("orrery")?.updated },
  ];
}
