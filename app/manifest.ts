import type { MetadataRoute } from "next";
import { NAME } from "@/lib/constants";
import { siteDescription, siteTitle } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteTitle,
    short_name: NAME,
    description: siteDescription,
    start_url: "/",
    display: "browser",
    background_color: "#09090b",
    theme_color: "#09090b",
    icons: [{ src: "/memoji-1.png", type: "image/png", sizes: "420x420" }],
  };
}
