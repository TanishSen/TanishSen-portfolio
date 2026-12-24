import type { Metadata } from "next";
import { DRIBBBLE_URL, GITHUB_URL, LINKEDIN_URL, NAME, ROLE, WEBSITE_URL } from "./constants";
import { shareImage } from "./stories";
import type { Story } from "./stories/types";
import type { Project } from "./work/types";

export const siteTitle = `${NAME} | ${ROLE}`;
export const siteDescription =
  "Tanish Sen is a full stack and AI engineer at Rezolve Ai who builds AI agents with LangGraph and LangChain, and the web and voice apps people use them through.";

/** The day a person last changed the words on the home page. */
export const HOME_UPDATED = "2026-12-24";
/** The day the page with everything about me last changed. */
export const STORIES_UPDATED = "2026-12-24";
/** The day the studio last changed for the people who use it. */
export const STUDIO_UPDATED = "2026-12-24";

interface PageInput {
  title: string;
  description: string;
  path: `/${string}`;
  type?: "website" | "article";
  /** True when an `opengraph-image` file sits next to the page. */
  ownImage?: boolean;
  /** A picture for sharing, 1200 by 630. */
  image?: { url: string; alt: string };
}

/** The share image for pages without one of their own. */
const homeImage = { url: "/opengraph-image", width: 1200, height: 630, alt: siteTitle };

/**
 * Metadata for one page. Next.js merges metadata one level deep, so a page that sets only part of
 * `openGraph` would lose the rest. Every page goes through here and gets its own full set.
 *
 * Next.js skips the `opengraph-image` file as soon as `images` is in the metadata, so a page with
 * its own file must not have that key at all.
 */
export function pageMetadata({ title, description, path, type = "website", ownImage = false, image }: PageInput): Metadata {
  const full = title.includes(NAME) ? title : `${title} | ${NAME}`;
  const images = ownImage ? {} : { images: [image ? { ...image, width: 1200, height: 630 } : homeImage] };
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: path },
    openGraph: { type, url: path, siteName: NAME, title: full, description, locale: "en_US", ...images },
    twitter: { card: "summary_large_image", title: full, description, ...images },
  };
}

export const projectTitle = (p: Project) => p.search.title ?? `${p.title} by ${NAME} | ${p.tagline}`;

/** The same id as the full Person on the home page, so search engines see one person. */
const author = { "@type": "Person", "@id": `${WEBSITE_URL}/#person`, name: NAME, url: `${WEBSITE_URL}/` } as const;

/** Home page only: who the site is about. */
export function profileGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${WEBSITE_URL}/#website`,
        name: NAME,
        alternateName: "tanishsen.com",
        url: `${WEBSITE_URL}/`,
        inLanguage: "en",
        publisher: { "@id": `${WEBSITE_URL}/#person` },
      },
      {
        "@type": "ProfilePage",
        "@id": `${WEBSITE_URL}/#profile`,
        url: `${WEBSITE_URL}/`,
        name: siteTitle,
        isPartOf: { "@id": `${WEBSITE_URL}/#website` },
        dateModified: `${HOME_UPDATED}T00:00:00+05:30`,
        mainEntity: {
          "@type": "Person",
          "@id": `${WEBSITE_URL}/#person`,
          name: NAME,
          alternateName: "TanishSen",
          url: `${WEBSITE_URL}/`,
          image: [`${WEBSITE_URL}/photo.jpeg`],
          description: "Builds AI agents, and the apps people use them through.",
          jobTitle: ROLE,
          worksFor: { "@type": "Organization", name: "Rezolve Ai" },
          alumniOf: { "@type": "CollegeOrUniversity", name: "Techno India University" },
          knowsAbout: ["AI agents", "LangGraph", "LangChain", "Voice agents", "React", "Next.js", "FastAPI"],
          sameAs: [GITHUB_URL, LINKEDIN_URL, DRIBBBLE_URL],
        },
      },
    ],
  };
}

export function breadcrumbs(trail: { name: string; path?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      ...(t.path && { item: new URL(t.path, WEBSITE_URL).href }),
    })),
  };
}

export function caseStudy(p: Project) {
  const url = `${WEBSITE_URL}/work/${p.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: `${p.title}: ${p.tagline}`,
    description: p.summary,
    url,
    mainEntityOfPage: url,
    image: [`${url}/opengraph-image`, ...(p.image ? [`${WEBSITE_URL}${p.image.src}`] : [])],
    author,
    dateModified: p.updated,
    about: {
      "@type": p.code ? "SoftwareSourceCode" : "CreativeWork",
      name: p.title,
      description: p.tagline,
      author,
      ...(p.code && { codeRepository: p.code }),
      keywords: p.stack.join(", "),
    },
  };
}

export function storyArticle(s: Story) {
  const url = `${WEBSITE_URL}/stories/${s.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: `${s.title}: ${s.tagline}`,
    description: s.search.description,
    url,
    mainEntityOfPage: url,
    image: [`${WEBSITE_URL}${shareImage(s)}`, `${WEBSITE_URL}${s.cover.src}`],
    author,
    dateModified: s.updated,
  };
}

/** The page that is about me as a whole. It points at the same person as the home page. */
export const aboutPage = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": `${WEBSITE_URL}/stories#about`,
  url: `${WEBSITE_URL}/stories`,
  name: `About ${NAME}`,
  mainEntity: author,
};
