import { describe, expect, it } from "vitest";
import nextConfig from "../next.config.mjs";
import sitemap from "@/app/sitemap";
import { EMAIL } from "./constants";
import { aboutPage, caseStudy, pageMetadata, profileGraph, projectTitle, storyArticle } from "./seo";
import { stories } from "./stories";
import { allProjects } from "./work/projects";

describe("page metadata", () => {
  it("gives every project its own title, description and address", () => {
    const pages = allProjects.map((p) => pageMetadata({ title: projectTitle(p), description: p.summary, path: `/work/${p.slug}` }));
    expect(new Set(pages.map((m) => JSON.stringify(m.title))).size).toBe(allProjects.length);
    expect(new Set(pages.map((m) => m.description)).size).toBe(allProjects.length);
    pages.forEach((m, i) => expect(m.alternates?.canonical).toBe(`/work/${allProjects[i].slug}`));
  });

  it("does not repeat the name in a title that has it", () => {
    expect(pageMetadata({ title: "Work by Tanish Sen", description: "", path: "/work" }).title).toEqual({ absolute: "Work by Tanish Sen" });
    expect(pageMetadata({ title: "Studio", description: "", path: "/studio" }).title).toEqual({ absolute: "Studio | Tanish Sen" });
  });

  it("leaves the image to the file next to the page when there is one", () => {
    const page = { title: "Work", description: "", path: "/work" } as const;
    expect(pageMetadata({ ...page, ownImage: true }).openGraph).not.toHaveProperty("images");
    expect(pageMetadata({ ...page, ownImage: true }).twitter).not.toHaveProperty("images");
    expect(pageMetadata(page).openGraph).toHaveProperty("images");
  });
});

it("keeps the email address out of the structured data", () => {
  expect(JSON.stringify([profileGraph(), aboutPage, ...allProjects.map(caseStudy), ...stories.map(storyArticle)])).not.toContain(EMAIL);
});

it("lists every address once in the sitemap, with a day and not the build time", () => {
  const pages = sitemap();
  expect(new Set(pages.map((p) => p.url)).size).toBe(pages.length);
  for (const p of allProjects) expect(pages.map((page) => page.url)).toContain(`https://www.tanishsen.com/work/${p.slug}`);
  for (const s of stories) expect(pages.map((page) => page.url)).toContain(`https://www.tanishsen.com/stories/${s.slug}`);
  for (const p of pages) expect(p.lastModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});

describe("project addresses", async () => {
  const [bySubdomain] = (await nextConfig.redirects?.()) ?? [];
  const rule = bySubdomain.has?.[0];
  const host = new RegExp(`^${rule && "value" in rule ? rule.value : ""}$`);

  it.each(allProjects.map((p) => p.slug))("sends %s.tanishsen.com to its page", (slug) => {
    expect(host.exec(`${slug}.tanishsen.com`)?.groups?.project).toBe(slug);
  });

  it.each(["www.tanishsen.com", "tanishsen.com", "localhost"])("leaves %s alone", (name) => {
    expect(host.test(name)).toBe(false);
  });
});
