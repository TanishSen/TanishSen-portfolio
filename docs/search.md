# Being found in search

The code side is done: one address per page, a title and description per page, structured data, a sitemap with real
dates, share images and `llms.txt`. No one can promise a position in the results. The first goal is that the site
shows up for the exact name "Tanish Sen".

These steps need your own accounts:

1. **Google Search Console.** Add `tanishsen.com` as a Domain property and add the TXT record it shows at GoDaddy.
   Submit `https://www.tanishsen.com/sitemap.xml`. Then inspect the home page, `/work` and the three agent projects,
   and press Request indexing.
2. **Bing Webmaster Tools.** Import the site from Search Console.
3. **Your profiles.** Put `https://www.tanishsen.com` on LinkedIn, GitHub, Dribbble and ORCID, with the exact name
   "Tanish Sen" and the same job title everywhere.
4. **Your repositories.** Fill the website field with the project's page, for example
   `https://www.tanishsen.com/work/backpac`, and link it from the README.
5. **Writing.** Publish one honest article about an agent project on dev.to or Medium, with a link back to this site.
   Do not buy links.

To verify with a meta tag instead of DNS, set `GOOGLE_SITE_VERIFICATION` or `BING_SITE_VERIFICATION` in Vercel.

Look at the Performance report about four weeks later.

## When you change a page

| What | Where |
|---|---|
| Title and description of the home page | `lib/seo.ts` |
| Title and description of a project | its `search` in `lib/work`. Without a `search.title`, the title is made from `title` and `tagline` |
| Date in the sitemap | `updated` on the project, or `HOME_UPDATED` and `STUDIO_UPDATED` in `lib/seo.ts` |
| Share images | `lib/og.tsx`, drawn from the project's graph |

Change a date only when the words on the page changed. Search engines stop trusting dates that always move.
A new page needs `pageMetadata` from `lib/seo.ts`, or its share title is the one of the home page.
