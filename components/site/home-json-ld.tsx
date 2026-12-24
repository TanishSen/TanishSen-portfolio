"use client";

import { usePathname } from "next/navigation";
import { profileGraph } from "@/lib/seo";
import { JsonLd } from "./json-ld";

/** Tells search engines who the site is about. Only the home page is about the person. */
export function HomeJsonLd() {
  return usePathname() === "/" ? <JsonLd data={profileGraph()} /> : null;
}
