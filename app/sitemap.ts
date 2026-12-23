import type { MetadataRoute } from "next";
import { WEBSITE_URL } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: WEBSITE_URL, lastModified: new Date() },
    { url: `${WEBSITE_URL}/orrery`, lastModified: new Date() },
  ];
}
